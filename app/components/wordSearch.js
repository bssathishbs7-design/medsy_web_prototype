"use client";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import "../styles/scss/components/wordSearch.scss";
import Cookies from "js-cookie";
import FullscreenIcon from "@mui/icons-material/Fullscreen";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import StartIcon from "@mui/icons-material/Start";
import SaveIcon from "@mui/icons-material/Save";
import CloseIcon from "@mui/icons-material/Close";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import { submitPuzzleDraggerApi } from "../helper/apicalls/components/crossWordPuzzle";

const GRID_SIZE = 12;

// General medical terms for preview (never show the actual answers)
const PREVIEW_MEDICAL_TERMS = [
  "ANATOMY",
  "MEDICAL",
  "HEALTH",
  "BODY",
  "CELL",
  "TISSUE",
  "ORGAN",
  "SYSTEM",
  "MUSCLE",
  "BLOOD",
  "NERVE",
  "BONE",
  "SKELETON",
  "CRANIUM",
  "THORAX",
  "ABDOMEN",
  "PELVIS",
  "SPINE",
  "VERTEBRA",
  "RIBCAGE",
  "STERNUM",
  "SCAPULA",
  "CLAVICLE",
  "HUMERUS",
  "RADIUS",
  "ULNA",
  "FEMUR",
  "TIBIA",
  "FIBULA",
  "PATELLA",
];

const PREVIEW_TERM_CLUES = {
  ANATOMY: "Study of body structure",
  MEDICAL: "Relating to medicine",
  HEALTH: "State of being free from illness",
  BODY: "Physical structure of a person",
  CELL: "Basic unit of life",
  TISSUE: "Group of cells with similar function",
  ORGAN: "Structure with specific function",
  SYSTEM: "Group of organs working together",
  MUSCLE: "Tissue that contracts for movement",
  BLOOD: "Fluid that circulates in the body",
  NERVE: "Bundle of fibers transmitting impulses",
  BONE: "Hard tissue forming the skeleton",
  SKELETON: "Framework of bones supporting the body",
  CRANIUM: "Skull protecting the brain",
  THORAX: "Chest cavity containing heart and lungs",
  ABDOMEN: "Body cavity containing digestive organs",
  PELVIS: "Bony structure at base of spine",
  SPINE: "Column of vertebrae protecting spinal cord",
  VERTEBRA: "Individual bone of the spinal column",
  RIBCAGE: "Bony structure protecting chest organs",
  STERNUM: "Breastbone connecting ribs",
  SCAPULA: "Shoulder blade",
  CLAVICLE: "Collar bone",
  HUMERUS: "Upper arm bone",
  RADIUS: "Forearm bone on thumb side",
  ULNA: "Forearm bone on pinky side",
  FEMUR: "Thigh bone",
  TIBIA: "Shin bone",
  FIBULA: "Outer lower leg bone",
  PATELLA: "Kneecap",
};

const WORD_COLOR = "#156e3a";

const DIRECTIONS = [
  { dr: 1, dc: 0 }, // (Top → Bottom)
  { dr: 0, dc: 1 }, // (Left → Right)
  { dr: 1, dc: 1 }, // (Top-Left → Bottom-Right)
  { dr: -1, dc: 1 }, // (Bottom-Left → Top-Right)
];

const MAX_RETRIES = 200;

const buildGridDynamic = (words, wordClues) => {
  const sortedWords = [...words].sort((a, b) => b.length - a.length);
  const grid = Array.from({ length: GRID_SIZE }, () =>
    Array(GRID_SIZE).fill(null)
  );
  const placed = [];

  for (const word of sortedWords) {
    let success = false;
    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      const dir = DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)];
      const { dr, dc } = dir;

      const minRow = dr < 0 ? word.length - 1 : 0;
      const maxRow =
        dr > 0
          ? GRID_SIZE - word.length
          : dr < 0
          ? GRID_SIZE - 1
          : GRID_SIZE - 1;
      const minCol = dc < 0 ? word.length - 1 : 0;
      const maxCol =
        dc > 0
          ? GRID_SIZE - word.length
          : dc < 0
          ? GRID_SIZE - 1
          : GRID_SIZE - 1;

      if (minRow > maxRow || minCol > maxCol) continue;

      const row = minRow + Math.floor(Math.random() * (maxRow - minRow + 1));
      const col = minCol + Math.floor(Math.random() * (maxCol - minCol + 1));

      let canPlace = true;
      for (let i = 0; i < word.length; i++) {
        const r = row + dr * i;
        const c = col + dc * i;
        if (r < 0 || r >= GRID_SIZE || c < 0 || c >= GRID_SIZE) {
          canPlace = false;
          break;
        }
        if (grid[r][c] !== null && grid[r][c] !== word[i]) {
          canPlace = false;
          break;
        }
      }

      if (!canPlace) continue;

      for (let i = 0; i < word.length; i++) {
        const r = row + dr * i;
        const c = col + dc * i;
        grid[r][c] = word[i];
      }

      placed.push({
        word,
        dir: `${dr},${dc}`,
        row,
        col,
        color: WORD_COLOR,
        clue: wordClues[word] || word,
      });

      success = true;
      break;
    }

    if (!success) {
      console.warn(
        `[WordSearch] Could not place word: "${word}" after ${MAX_RETRIES} attempts.`
      );
    }
  }

  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (grid[r][c] === null) {
        grid[r][c] = alphabet[Math.floor(Math.random() * alphabet.length)];
      }
    }
  }

  return { grid, placedWords: placed };
};

// Separate function to build preview grid with dummy medical terms
const buildPreviewGrid = () => {
  // Take a random subset of preview terms (8-12 words)
  const shuffled = [...PREVIEW_MEDICAL_TERMS].sort(() => 0.5 - Math.random());
  const previewWords = shuffled.slice(0, Math.floor(Math.random() * 5) + 8); // 8-12 words

  return buildGridDynamic(previewWords, PREVIEW_TERM_CLUES);
};

const buildHighlights = (placedWords) => {
  const map = {};
  placedWords.forEach(({ word, dir, row, col, color }) => {
    const [dr, dc] = dir.split(",").map(Number);
    for (let i = 0; i < word.length; i++) {
      const r = row + dr * i;
      const c = col + dc * i;
      if (r >= 0 && r < GRID_SIZE && c >= 0 && c < GRID_SIZE) {
        map[`${r},${c}`] = color;
      }
    }
  });
  return map;
};

const buildGroupHighlights = (placedWords, activeWords) => {
  const map = {};
  placedWords.forEach(({ word, dir, row, col, color }) => {
    if (!activeWords.includes(word)) return;
    const [dr, dc] = dir.split(",").map(Number);
    for (let i = 0; i < word.length; i++) {
      const r = row + dr * i;
      const c = col + dc * i;
      if (r >= 0 && r < GRID_SIZE && c >= 0 && c < GRID_SIZE) {
        map[`${r},${c}`] = color;
      }
    }
  });
  return map;
};

const getWordCells = ({ word, dir, row, col }) => {
  const [dr, dc] = dir.split(",").map(Number);
  return Array.from({ length: word.length }, (_, i) => ({
    r: row + dr * i,
    c: col + dc * i,
  }));
};

const getCellsBetween = (r1, c1, r2, c2) => {
  const dr = Math.sign(r2 - r1);
  const dc = Math.sign(c2 - c1);
  const dist = Math.max(Math.abs(r2 - r1), Math.abs(c2 - c1));
  if (!dr && !dc) return [{ r: r1, c: c1 }];
  if (dr && dc && Math.abs(r2 - r1) !== Math.abs(c2 - c1)) return [];
  const cells = [];
  for (let i = 0; i <= dist; i++)
    cells.push({ r: r1 + dr * i, c: c1 + dc * i });
  return cells;
};

const checkMatch = (cells, foundWords, placedWords, revealedWords) => {
  const key = (c) => `${c.r},${c.c}`;
  const selSet = cells.map(key).join("|");
  for (const w of placedWords) {
    if (foundWords.includes(w.word) || revealedWords.includes(w.word)) continue;
    const wCells = getWordCells(w);
    const fwd = wCells.map(key).join("|");
    if (selSet === fwd) return w;
  }
  return null;
};

function LoadingState() {
  return (
    <div className="ws-loading-state">
      <div className="ws-loading-spinner">
        <div className="spinner"></div>
      </div>
      <p>Loading crossword dragger...</p>
    </div>
  );
}

function DemoGrid({ grid, placedWords, isPopup = false }) {
  const [currentGroupIndex, setCurrentGroupIndex] = useState(0);
  const [animatedHighlights, setAnimatedHighlights] = useState({});

  // Create word groups based on actual placed words
  const wordGroups = useCallback(() => {
    const groups = [];
    for (let i = 0; i < placedWords.length; i += 3) {
      groups.push(placedWords.slice(i, i + 3).map((w) => w.word));
    }
    return groups;
  }, [placedWords]);

  const groups = wordGroups();

  useEffect(() => {
    if (groups.length === 0) return;

    const interval = setInterval(() => {
      setCurrentGroupIndex((prev) => (prev + 1) % groups.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [groups.length]);

  useEffect(() => {
    if (groups.length === 0) return;

    const activeWords = groups[currentGroupIndex] || [];
    const highlights = buildGroupHighlights(placedWords, activeWords);
    setAnimatedHighlights(highlights);
  }, [currentGroupIndex, placedWords, groups]);

  if (groups.length === 0) {
    return <div className="demo-grid-container">No words to display</div>;
  }

  return (
    <div className={`demo-grid-container ${isPopup ? "popup-demo" : ""}`}>
      <div className="ws-grid demo-grid">
        {grid.map((row, ri) => (
          <div key={ri} className="ws-row">
            {row.map((cell, ci) => {
              const color = animatedHighlights[`${ri},${ci}`];
              return (
                <div
                  key={ci}
                  className={`ws-cell${color ? " lit animated-lit" : ""}`}
                  style={color ? { backgroundColor: color } : {}}
                >
                  {cell}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <div className="word-group-indicator">
        {groups.map((group, idx) => (
          <div
            key={idx}
            className={`group-dot ${idx === currentGroupIndex ? "active" : ""}`}
            title={`Group ${idx + 1}: ${group.join(", ")}`}
          />
        ))}
      </div>
    </div>
  );
}

function PlayGrid({
  grid,
  foundWords,
  foundCells,
  onFound,
  placedWords,
  isPopup = false,
  revealedWords = [],
  isGameLocked = false,
}) {
  const [dragging, setDragging] = useState(false);
  const [startCell, setStartCell] = useState(null);
  const [endCell, setEndCell] = useState(null);
  const [selected, setSelected] = useState([]);
  const [tapped, setTapped] = useState([]);
  const isTouchDevice = useRef(false);
  const gridRef = useRef(null);

  const allFound = foundWords.length === placedWords.length;
  const allRevealed =
    isGameLocked && revealedWords.length === placedWords.length;
  const isAllAnswersState = allFound || allRevealed;

  useEffect(() => {
    isTouchDevice.current = window.matchMedia("(hover: none)").matches;
  }, []);

  const selKey = (c) => `${c.r},${c.c}`;

  useEffect(() => {
    if (!startCell || !endCell) {
      setSelected([]);
      return;
    }
    const cells = getCellsBetween(
      startCell.r,
      startCell.c,
      endCell.r,
      endCell.c
    );
    setSelected(cells);
  }, [startCell, endCell]);

  const commitSelection = useCallback(
    (cells) => {
      if (!cells.length || isGameLocked) return;
      const match = checkMatch(cells, foundWords, placedWords, revealedWords);
      if (match) onFound(match, cells);
      setDragging(false);
      setStartCell(null);
      setEndCell(null);
      setSelected([]);
    },
    [foundWords, onFound, placedWords, isGameLocked, revealedWords]
  );

  const onMouseDown = (r, c) => {
    if (isTouchDevice.current || isGameLocked) return;
    setDragging(true);
    setStartCell({ r, c });
    setEndCell({ r, c });
  };

  const onMouseEnter = (r, c) => {
    if (!dragging || isTouchDevice.current || isGameLocked) return;
    setEndCell({ r, c });
  };

  const onMouseUp = () => {
    if (!dragging || isTouchDevice.current || isGameLocked) return;
    commitSelection(selected);
  };

  const onTap = (r, c) => {
    if (!isTouchDevice.current || isGameLocked) return;
    const already = tapped.findIndex((t) => t.r === r && t.c === c);
    let next;
    if (already >= 0) {
      next = tapped.filter((_, i) => i !== already);
    } else {
      next = [...tapped, { r, c }];
    }
    setTapped(next);
    const match = checkMatch(next, foundWords, placedWords, revealedWords);
    if (match) {
      onFound(match, next);
      setTapped([]);
    }
  };

  const selSet = new Set(selected.map(selKey));
  const tappedSet = new Set(tapped.map(selKey));

  const foundColorMap = {};
  foundCells.forEach(({ r, c }) => {
    foundColorMap[`${r},${c}`] = "#2ecc71";
  });

  // revealed cells
  const revealedColorMap = {};
  const revealedNumberMap = {};
  placedWords.forEach((wordObj, wordIndex) => {
    if (
      revealedWords.includes(wordObj.word) &&
      !foundWords.includes(wordObj.word)
    ) {
      const cells = getWordCells(wordObj);
      cells.forEach((cell, cellIndex) => {
        const key = `${cell.r},${cell.c}`;
        revealedColorMap[key] = "#ef4444";
        if (cellIndex === 0) {
          revealedNumberMap[key] = wordIndex + 1;
        }
      });
    }
  });

  const foundNumberMap = {};
  placedWords.forEach((wordObj, wordIndex) => {
    if (foundWords.includes(wordObj.word)) {
      const cells = getWordCells(wordObj);
      if (cells.length > 0) {
        const firstCell = cells[0];
        foundNumberMap[`${firstCell.r},${firstCell.c}`] = wordIndex + 1;
      }
    }
  });

  return (
    <div
      className={`ws-grid play-grid ${isPopup ? "popup-grid" : ""} ${
        isGameLocked ? "game-locked" : ""
      } ${isAllAnswersState ? "all-answers-state" : ""}`}
      ref={gridRef}
      onMouseLeave={() => {
        if (dragging && !isGameLocked) commitSelection(selected);
      }}
      onMouseUp={onMouseUp}
    >
      {grid.map((row, ri) => (
        <div key={ri} className="ws-row">
          {row.map((cell, ci) => {
            const key = `${ri},${ci}`;
            const isSel = selSet.has(key);
            const isTapped = tappedSet.has(key);
            const foundColor = foundColorMap[key];
            const revealedColor = revealedColorMap[key];
            const isFound = !!foundColor;
            const isRevealed = !!revealedColor;
            const wordNumber = foundNumberMap[key] || revealedNumberMap[key];

            let cellClass = "ws-cell play-cell";
            let style = {};

            if (isFound) {
              cellClass += " found-cell";
              style = { backgroundColor: "#2ecc71", color: "#fff" };
            } else if (isRevealed) {
              cellClass += " revealed-cell";
              style = { backgroundColor: "#ef4444", color: "#fff" };
            } else if (isSel || isTapped) {
              cellClass += " sel-cell";
            }

            if (isAllAnswersState) {
              cellClass += " all-answers-mode";
            }

            return (
              <div
                key={ci}
                className={cellClass}
                style={style}
                onMouseDown={() => onMouseDown(ri, ci)}
                onMouseEnter={() => onMouseEnter(ri, ci)}
                onClick={() => onTap(ri, ci)}
              >
                {wordNumber && (
                  <span className="word-number">{wordNumber}</span>
                )}
                {cell}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function CluesSection({
  foundWords,
  placedWords,
  onRevealWord,
  revealedWords,
  isGameLocked,
}) {
  return (
    <div className="clues-section">
      <h2>
        MedMaze ({foundWords.length}/{placedWords.length})
      </h2>
      <div className="instructions-box">
        <p>
          <strong>How to play:</strong> Find and select the words in the grid.
        </p>
        <p>Click and drag or tap letters to select words.</p>
        <p>
          <strong>Revealed answers</strong> are locked and cannot be selected
          again.
        </p>
      </div>
      <div className="clues-list">
        {placedWords.map((wordObj, index) => {
          const isFound = foundWords.includes(wordObj.word);
          const isRevealed = revealedWords.includes(wordObj.word);
          return (
            <div
              key={index}
              className={`clue-item ${isFound ? "found" : ""} ${
                isRevealed ? "revealed" : ""
              }`}
            >
              <div className="clue-number">{index + 1}.</div>
              <div className="clue-content">
                <div className="clue-text">{wordObj.clue}</div>
                <div className="clue-answer">
                  <span className="answer-placeholder">
                    {isFound
                      ? "✓ Found!"
                      : isRevealed
                      ? `${wordObj.word} (Revealed)`
                      : `______ (${wordObj.word.length} letters)`}
                  </span>
                </div>
              </div>
              {/* {!isFound && !isRevealed && !isGameLocked && (
                <button
                  className="eye-btn"
                  onClick={() => onRevealWord(wordObj.word)}
                  title="Reveal this answer"
                >
                  <VisibilityIcon />
                </button>
              )} */}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ResultsGrid({ grid, placedWords, submittedData, isPopup = false }) {
  const [hoveredClue, setHoveredClue] = useState(null);

  // Get user answer for a specific word
  const getUserAnswerForWord = (word) => {
    if (!submittedData?.attempts_data) return "";

    const attempt = submittedData.attempts_data.find(
      (attempt) => attempt.correct_answer === word
    );

    return attempt ? attempt.user_answer : "";
  };

  // Check if a word is completely correct
  const isWordCompletelyCorrect = (word) => {
    if (!submittedData?.attempts_data) return false;

    const attempt = submittedData.attempts_data.find(
      (attempt) => attempt.correct_answer === word
    );

    return attempt && attempt.user_answer === word;
  };

  // Check if cell belongs to a specific word
  const isCellInWord = (rowIdx, colIdx, wordObj) => {
    const cells = getWordCells(wordObj);
    return cells.some((cell) => cell.r === rowIdx && cell.c === colIdx);
  };

  // Get the word object for a cell
  const getWordForCell = (rowIdx, colIdx) => {
    return placedWords.find((wordObj) => isCellInWord(rowIdx, colIdx, wordObj));
  };

  // Get the letter to display in the cell
  const getCellLetter = (rowIdx, colIdx, wordObj) => {
    if (!wordObj) return grid[rowIdx][colIdx];

    const userAnswer = getUserAnswerForWord(wordObj.word);
    if (userAnswer) {
      // Find which position in the word this cell corresponds to
      const cells = getWordCells(wordObj);
      const cellIndex = cells.findIndex(
        (cell) => cell.r === rowIdx && cell.c === colIdx
      );
      if (cellIndex !== -1 && cellIndex < userAnswer.length) {
        return userAnswer[cellIndex];
      }
    }
    return grid[rowIdx][colIdx];
  };

  const highlightedCells = hoveredClue
    ? getWordCells(hoveredClue).map((cell) => `${cell.r},${cell.c}`)
    : [];

  return (
    <div className={`ws-grid results-grid ${isPopup ? "popup-grid" : ""}`}>
      {grid.map((row, ri) => (
        <div key={ri} className="ws-row">
          {row.map((cell, ci) => {
            const wordObj = getWordForCell(ri, ci);
            const isHighlighted =
              wordObj && highlightedCells.includes(`${ri},${ci}`);

            let cellClass = "ws-cell results-cell";
            let backgroundColor = "";

            if (wordObj) {
              const isCorrect = isWordCompletelyCorrect(wordObj.word);
              if (isCorrect) {
                cellClass += " correct-word";
                backgroundColor = "#2ecc71"; // Green for correct
              } else {
                cellClass += " incorrect-word";
                backgroundColor = "#ef4444"; // Red for incorrect/empty
              }
            }

            if (isHighlighted) cellClass += " highlighted";

            const displayLetter = wordObj
              ? getCellLetter(ri, ci, wordObj)
              : cell;

            // Find word number for the first cell of each word
            let wordNumber = null;
            if (wordObj) {
              const cells = getWordCells(wordObj);
              if (cells[0] && cells[0].r === ri && cells[0].c === ci) {
                wordNumber =
                  placedWords.findIndex((w) => w.word === wordObj.word) + 1;
              }
            }

            return (
              <div
                key={ci}
                className={cellClass}
                style={{ backgroundColor }}
                onMouseEnter={() => wordObj && setHoveredClue(wordObj)}
                onMouseLeave={() => setHoveredClue(null)}
              >
                {wordNumber && (
                  <span className="word-number">{wordNumber}</span>
                )}
                {displayLetter}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function ResultsCluesSection({ placedWords, submittedData }) {
  // Get user answer for a specific word
  const getUserAnswerForWord = (word) => {
    if (!submittedData?.attempts_data) return "";

    const attempt = submittedData.attempts_data.find(
      (attempt) => attempt.correct_answer === word
    );

    return attempt ? attempt.user_answer : "";
  };

  // Check if a word is completely correct
  const isWordCompletelyCorrect = (word) => {
    if (!submittedData?.attempts_data) return false;

    const attempt = submittedData.attempts_data.find(
      (attempt) => attempt.correct_answer === word
    );

    return attempt && attempt.user_answer === word;
  };

  return (
    <div className="clues-section results-clues-section">
      <h2>MedMaze Results ({placedWords.length} words)</h2>
      <div className="instructions-box">
        <p>
          <strong>Results Summary:</strong> Green indicates correct answers, red
          indicates incorrect or unanswered words.
        </p>
      </div>
      <div className="clues-list">
        {placedWords.map((wordObj, index) => {
          const userAnswer = getUserAnswerForWord(wordObj.word);
          const isCorrect = isWordCompletelyCorrect(wordObj.word);

          return (
            <div
              key={index}
              className={`clue-item results-clue-item ${
                isCorrect ? "correct" : "incorrect"
              }`}
            >
              <div className="clue-number">{index + 1}.</div>
              <div className="clue-content">
                <div className="clue-text">{wordObj.clue}</div>
                <div className="clue-answer">
                  <span className="answer-label">Your answer: </span>
                  <span
                    className={`answer-text ${
                      isCorrect ? "correct" : "incorrect"
                    }`}
                  >
                    {userAnswer || "(empty)"}
                  </span>
                  {!isCorrect && (
                    <span className="correct-answer-hint">
                      {" "}
                      (Correct: {wordObj.word})
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ConfirmDialog({
  isOpen,
  onClose,
  submitbtn,
  onConfirm,
  title,
  message,
}) {
  if (!isOpen) return null;

  return (
    <div className="confirm-overlay" onClick={onClose}>
      <div className="confirm-dialog" onClick={(e) => e.stopPropagation()}>
        <h3>{title}</h3>
        <p>{message}</p>
        <div className="confirm-actions">
          <button className="confirm-btn cancel" onClick={onClose}>
            Cancel
          </button>
          <button className="confirm-btn confirm" onClick={onConfirm}>
            {submitbtn}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CrosswordDragger({
  pageContent,
  submittedData,
  setPageContent,
  fetchFuncData,
  iscompLoading,
}) {
  const [isLoading, setIsLoading] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);

  // Refs to track initialization state
  const crosswordInitializedRef = useRef(false);
  const submittedDataLoadedRef = useRef(false);
  const initialLoadDoneRef = useRef(false);

  // Reset refs when pageContent id changes
  useEffect(() => {
    crosswordInitializedRef.current = false;
    submittedDataLoadedRef.current = false;
    initialLoadDoneRef.current = false;
    setIsInitialized(false);
    setIsLoading(true);
  }, [pageContent?.id]);

  // Extract words and clues from pageContent (handles both structures)
  const extractWordsAndClues = useCallback(() => {
    // If no pageContent at all
    if (!pageContent) {
      return {
        words: [],
        clues: {},
        isEmpty: true,
      };
    }

    // Handle different content structures
    let wordsArray = [];

    // Structure 1: content is an array with words property
    if (
      pageContent.content?.[0]?.words &&
      Array.isArray(pageContent.content[0].words)
    ) {
      wordsArray = pageContent.content[0].words;
    }
    // Structure 2: content is an array of direct word objects
    else if (pageContent.content && Array.isArray(pageContent.content)) {
      // Check if each item has word and clue properties
      const hasWordProps = pageContent.content.every(
        (item) => item.word && item.clue
      );
      if (hasWordProps) {
        wordsArray = pageContent.content;
      }
    }

    if (wordsArray.length === 0) {
      return {
        words: [],
        clues: {},
        isEmpty: true,
      };
    }

    const words = wordsArray.map((item) => item.word.toUpperCase());

    const clues = {};
    wordsArray.forEach((item) => {
      clues[item.word.toUpperCase()] = item.clue;
    });

    return { words, clues, isEmpty: false };
  }, [pageContent]);

  const {
    words: dynamicWords,
    clues: dynamicClues,
    isEmpty,
  } = useMemo(() => extractWordsAndClues(), [extractWordsAndClues]);

  const [step, setStep] = useState(2);
  const [hasPreviousSubmission, setHasPreviousSubmission] = useState(false);

  // Separate state for preview grid (always uses dummy medical terms)
  const [previewGameData, setPreviewGameData] = useState(() => {
    return buildPreviewGrid();
  });

  // State for actual game grid (uses the real answers)
  const [gameData, setGameData] = useState({
    grid: [],
    placedWords: [],
    highlights: {},
  });

  const { grid: previewGrid, placedWords: previewPlacedWords } =
    previewGameData;
  const { grid, placedWords } = gameData;

  const [cursorVisible, setCursorVisible] = useState(true);
  const [popupOpen, setPopupOpen] = useState(false);
  const [resultsPopupOpen, setResultsPopupOpen] = useState(false);
  const [foundWords, setFoundWords] = useState([]);
  const [foundCells, setFoundCells] = useState([]);
  const [revealedWords, setRevealedWords] = useState([]);
  const [isGameLocked, setIsGameLocked] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);

  // Generate crossword from content
  useEffect(() => {
    if (dynamicWords.length > 0 && !crosswordInitializedRef.current) {
      crosswordInitializedRef.current = true;
      const { grid: newGrid, placedWords: newPlacedWords } = buildGridDynamic(
        dynamicWords,
        dynamicClues
      );
      const newHighlights = buildHighlights(newPlacedWords);
      setGameData({
        grid: newGrid,
        placedWords: newPlacedWords,
        highlights: newHighlights,
      });
      setIsInitialized(true);
      setIsLoading(false);
    } else if (dynamicWords.length === 0) {
      setIsLoading(false);
    }
  }, [dynamicWords, dynamicClues]);

  // Check if there's previous submission
  useEffect(() => {
    if (
      submittedData &&
      submittedData.completed &&
      !submittedDataLoadedRef.current
    ) {
      submittedDataLoadedRef.current = true;
      setHasPreviousSubmission(true);
    }
  }, [submittedData]);

  // Regenerate preview grid every time step 2 is accessed or on refresh
  useEffect(() => {
    if (step === 2) {
      setPreviewGameData(buildPreviewGrid());
    }
  }, [step]);

  useEffect(() => {
    const id = setInterval(() => setCursorVisible((v) => !v), 530);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const fn = (e) => {
      if (e.key === "Escape") {
        setPopupOpen(false);
        setResultsPopupOpen(false);
        setShowConfirmDialog(false);
      }
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, []);

  useEffect(() => {
    document.body.style.overflow =
      popupOpen || resultsPopupOpen || showConfirmDialog ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [popupOpen, resultsPopupOpen, showConfirmDialog]);

  const handleFound = useCallback((wordObj, cells) => {
    setFoundWords((prev) => [...prev, wordObj.word]);
    setFoundCells((prev) => [...prev, ...cells.map(({ r, c }) => ({ r, c }))]);
  }, []);

  const handleRevealWord = useCallback((word) => {
    setRevealedWords((prev) => [...prev, word]);
  }, []);

  const handleRevealAll = useCallback(() => {
    setShowConfirmDialog(true);
  }, []);

  const confirmRevealAll = useCallback(() => {
    const unrevealedWords = placedWords
      .filter(
        (w) => !foundWords.includes(w.word) && !revealedWords.includes(w.word)
      )
      .map((w) => w.word);
    setRevealedWords((prev) => [...prev, ...unrevealedWords]);
    setIsGameLocked(true);
    setShowConfirmDialog(false);
    handleSubmit();
  }, [placedWords, foundWords, revealedWords]);

  const handleSubmit = async () => {
    try {
      const token = Cookies.get("token");

      const attemptedData = placedWords.map((wordObj, index) => {
        const isFound = foundWords.includes(wordObj.word);
        const isRevealed = revealedWords.includes(wordObj.word);

        let userAnswer = "";

        // If show all answers clicked → send all empty
        if (isGameLocked) {
          userAnswer = "";
        }
        // If individually revealed → empty
        else if (isRevealed) {
          userAnswer = "";
        }
        // If user dragged correctly
        else if (isFound) {
          userAnswer = wordObj.word;
        }
        // Not attempted
        else {
          userAnswer = "";
        }

        return {
          clue_id:
            pageContent?.content?.[0]?.words?.[index]?.number || index + 1,
          user_answer: userAnswer,
          correct_answer: wordObj.word,
          clue_text: wordObj.clue,
        };
      });

      const payload = {
        crossword_dragger: pageContent.id,
        attempted_data: attemptedData,
      };

      await submitPuzzleDraggerApi(payload, token);

      fetchFuncData();

      // reset game state after submit
      setFoundWords([]);
      setFoundCells([]);
      setRevealedWords([]);
      setIsGameLocked(false);
      setResultsPopupOpen(false);
      setShowSubmitDialog(false);
      setHasPreviousSubmission(true);
    } catch (err) {
      console.log(err);
    }
  };

  const handleViewResults = () => {
    setResultsPopupOpen(true);
  };

  const allFound = foundWords.length === placedWords.length;
  const hasRevealedWords = revealedWords.length > 0;
  const allRevealed = isGameLocked && hasRevealedWords;

  const showAnswersButton =
    !allFound &&
    !allRevealed &&
    !hasPreviousSubmission &&
    placedWords.length > 0;

  const getSubmitButtonContent = () => {
    if (allFound) {
      return {
        text: "Submit",
        icon: <CheckCircleIcon />,
      };
    } else if (allRevealed) {
      return {
        text: "Submit",
        icon: <CheckCircleIcon />,
      };
    } else {
      return {
        text: "Submit",
        icon: <SaveIcon />,
      };
    }
  };

  const submitButtonContent = getSubmitButtonContent();

  // Show loading state while initializing
  if (iscompLoading || (!isInitialized && dynamicWords.length > 0)) {
    return <LoadingState />;
  }

  // Show empty state if content is empty
  if (isEmpty && !iscompLoading) {
    return (
      <div className="ws-page">
        <h1 className="ws-title">
          MedMaze (Word Search)
          <span
            className="ws-cursor"
            style={{ opacity: cursorVisible ? 1 : 0 }}
          />
        </h1>
        <div className="ws-empty-state">
          <div className="ws-empty-card">
            <WarningAmberIcon className="ws-empty-icon" />
            <h2>Content Not Generated</h2>
            <p>
              The word search puzzle content is currently empty. Please generate
              content to start playing.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // For completed submissions, only show results view
  if (hasPreviousSubmission) {
    return (
      <>
        <div className="ws-page">
          <h1 className="ws-title">
            MedMaze Results
            <span
              className="ws-cursor"
              style={{ opacity: cursorVisible ? 1 : 0 }}
            />
          </h1>

          <div className="two-column-layout">
            <div className="grid-column">
              <div className="ws-score results-score">
                <span>Results Summary</span>
              </div>

              <div className="ws-card">
                <ResultsGrid
                  grid={grid}
                  placedWords={placedWords}
                  submittedData={submittedData}
                />
              </div>
            </div>

            <div className="clues-column">
              <ResultsCluesSection
                placedWords={placedWords}
                submittedData={submittedData}
              />
            </div>
          </div>

          <div className="ws-actions">
            <button
              className="ws-btn ws-btn-green ws-btn-with-text"
              onClick={handleViewResults}
            >
              <FullscreenIcon />
              <span>View Full Results</span>
            </button>
          </div>
        </div>

        {resultsPopupOpen && (
          <div
            className="ws-overlay"
            onClick={(e) => {
              if (e.target === e.currentTarget) setResultsPopupOpen(false);
            }}
          >
            <div className="ws-modal ws-modal-play">
              <button
                className="ws-modal-close"
                onClick={() => setResultsPopupOpen(false)}
              >
                <CloseIcon />
              </button>

              <div className="grid-sidebar">
                <ResultsGrid
                  grid={grid}
                  placedWords={placedWords}
                  submittedData={submittedData}
                  isPopup={true}
                />
              </div>

              <div className="clues-sidebar">
                <ResultsCluesSection
                  placedWords={placedWords}
                  submittedData={submittedData}
                />

                <div className="ws-popup-score">
                  <span>Results Summary</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  // For incomplete submissions, show preview and play views
  return (
    <>
      <div className="ws-page">
        <h1 className="ws-title">
          MedMaze (Word Search)
          <span
            className="ws-cursor"
            style={{ opacity: cursorVisible ? 1 : 0 }}
          />
        </h1>

        <div className="ws-steps">
          {["1. Verify", "2. Play"].map((label, i) => (
            <button
              key={label}
              className={`ws-step${step === i + 2 ? " active" : ""}`}
              onClick={() => setStep(i + 2)}
            >
              {label}
            </button>
          ))}
        </div>

        {step === 2 && (
          <>
            <p className="ws-hint">
              Preview how grouped highlights display the puzzle layout (showing
              dummy medical terms).
            </p>
            <div className="ws-card">
              <DemoGrid grid={previewGrid} placedWords={previewPlacedWords} />
            </div>
            <div className="ws-actions">
              <button
                className="ws-btn ws-btn-outline"
                onClick={() => setPopupOpen(true)}
              >
                <FullscreenIcon />
              </button>
              {placedWords.length > 0 && (
                <button
                  className="ws-btn ws-btn-primary"
                  onClick={() => setStep(3)}
                >
                  <span>Start Playing</span>
                  <StartIcon />
                </button>
              )}
            </div>
          </>
        )}

        {step === 3 && placedWords.length > 0 && (
          <>
            <div className="two-column-layout">
              <div className="grid-column">
                <div className="ws-score">
                  Found <span>{foundWords.length}</span> / {placedWords.length}{" "}
                  words
                  {hasRevealedWords && !allRevealed && (
                    <span className="revealed-count">
                      {" "}
                      ({revealedWords.length} revealed)
                    </span>
                  )}
                </div>

                {allFound && (
                  <div className="ws-banner">
                    <h2>All Words Found!</h2>
                    <p>
                      Congratulations! You found all {placedWords.length} words!
                    </p>
                  </div>
                )}

                {allRevealed && !allFound && (
                  <div className="ws-banner revealed-banner">
                    <h2>All Answers Revealed</h2>
                    <p>
                      Game is now locked. Highlighted words are the revealed
                      answers.
                    </p>
                  </div>
                )}

                {hasRevealedWords && !allRevealed && (
                  <div className="ws-banner partial-reveal-banner">
                    <h2>Partial Reveal</h2>
                    <p>You can still find the remaining words.</p>
                  </div>
                )}

                <div className="ws-card">
                  <PlayGrid
                    grid={grid}
                    foundWords={foundWords}
                    foundCells={foundCells}
                    onFound={handleFound}
                    placedWords={placedWords}
                    revealedWords={revealedWords}
                    isGameLocked={isGameLocked}
                  />
                </div>
              </div>

              <div className="clues-column">
                <CluesSection
                  foundWords={foundWords}
                  placedWords={placedWords}
                  onRevealWord={handleRevealWord}
                  revealedWords={revealedWords}
                  isGameLocked={isGameLocked}
                />
              </div>
            </div>

            <div className="ws-actions">
              <button
                className="ws-btn ws-btn-primary ws-btn-with-text"
                onClick={() => setShowSubmitDialog(true)}
              >
                {submitButtonContent.icon}
                <span>{submitButtonContent.text}</span>
              </button>
              <button
                className="ws-btn ws-btn-green ws-btn-with-text"
                onClick={() => setResultsPopupOpen(true)}
              >
                <FullscreenIcon />
                <span>Full Screen Mode</span>
              </button>

              {showAnswersButton && (
                <button
                  className="ws-btn ws-btn-orange ws-btn-with-text"
                  onClick={handleRevealAll}
                >
                  <VisibilityIcon />
                  <span>Show Answers</span>
                </button>
              )}
            </div>
          </>
        )}
      </div>

      {popupOpen && (
        <div
          className="ws-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPopupOpen(false);
          }}
        >
          <div className="ws-modal">
            <div className="ws-modal-top">
              <h3 className="ws-modal-title">
                Demo Grid - Live Word Animation Showcase (Dummy Medical Terms)
              </h3>
              <button
                className="ws-modal-close"
                onClick={() => setPopupOpen(false)}
              >
                <CloseIcon />
              </button>
            </div>
            <DemoGrid
              grid={previewGrid}
              placedWords={previewPlacedWords}
              isPopup={true}
            />
          </div>
        </div>
      )}

      {resultsPopupOpen && placedWords.length > 0 && (
        <div
          className="ws-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) setResultsPopupOpen(false);
          }}
        >
          <div className="ws-modal ws-modal-play">
            <button
              className="ws-modal-close"
              onClick={() => setResultsPopupOpen(false)}
            >
              <CloseIcon />
            </button>

            <div className="grid-sidebar">
              <PlayGrid
                grid={grid}
                foundWords={foundWords}
                foundCells={foundCells}
                onFound={handleFound}
                placedWords={placedWords}
                isPopup={true}
                revealedWords={revealedWords}
                isGameLocked={isGameLocked}
              />
            </div>

            <div className="clues-sidebar">
              <CluesSection
                foundWords={foundWords}
                placedWords={placedWords}
                onRevealWord={handleRevealWord}
                revealedWords={revealedWords}
                isGameLocked={isGameLocked}
              />

              <div className="ws-popup-score">
                Found <span>{foundWords.length}</span> / {placedWords.length}{" "}
                words
                {hasRevealedWords && !allRevealed && (
                  <span className="revealed-count">
                    {" "}
                    ({revealedWords.length} revealed)
                  </span>
                )}
              </div>

              <div className="ws-actions">
                <button
                  className="ws-btn ws-btn-primary"
                  onClick={handleSubmit}
                  title={submitButtonContent.text}
                >
                  {submitButtonContent.icon}
                </button>

                {showAnswersButton && (
                  <button
                    className="ws-btn ws-btn-orange"
                    onClick={handleRevealAll}
                    title="Show Answers"
                  >
                    <VisibilityIcon />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={showConfirmDialog}
        onClose={() => setShowConfirmDialog(false)}
        onConfirm={confirmRevealAll}
        submitbtn={"Yes, Show Answers"}
        title="Reveal All Answers?"
        message="This will show all remaining answers and lock the game. You won't be able to select answers manually after this. Do you want to continue?"
      />
      <ConfirmDialog
        isOpen={showSubmitDialog}
        onClose={() => setShowSubmitDialog(false)}
        onConfirm={handleSubmit}
        submitbtn={"Yes, Submit Answers"}
        title="Submit Answers?"
        message="Are you sure you want to submit? Any remaining unanswered words will be recorded as blank. You won’t be able to make further changes after submission."
      />
    </>
  );
}
