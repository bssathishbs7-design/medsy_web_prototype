import React, { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import "../styles/scss/components/crossWordPuzzle.scss";
import Cookies from "js-cookie";
import { submitPuzzleApi } from "../helper/apicalls/components/crossWordPuzzle";

const ConfirmExamSubmitPopup = dynamic(() => import("./confirmExamSubmitPopup"), {
  ssr: false,
});

const CONFIRM_TEXT = {
  submit: {
    message: "Submit your answers? You get only one attempt and cannot change them afterwards.",
    confirmLabel: "Submit",
  },
  clear: {
    message: "Clear all the letters you have entered?",
    confirmLabel: "Clear",
  },
};

const CrossWordPuzzle = ({
  pageContent,
  submittedData,
  setPageContent,
  fetchFuncData,
}) => {
  const token = Cookies.get("token");

  const [crosswordGrid, setCrosswordGrid] = useState([]);
  const [cluesList, setCluesList] = useState({ across: [], down: [] });
  const [hoveredClue, setHoveredClue] = useState(null);
  const [gameGrid, setGameGrid] = useState([]);
  const [selectedCell, setSelectedCell] = useState(null);
  const [selectedClue, setSelectedClue] = useState(null);
  const [revealedAnswers, setRevealedAnswers] = useState(false);
  const [hasPreviousSubmission, setHasPreviousSubmission] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [showUserAnswers, setShowUserAnswers] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null); // "submit" | "clear"
  const [submitError, setSubmitError] = useState("");
  const [popupMode, setPopupMode] = useState("");
  const [previewGameGrid, setPreviewGameGrid] = useState([]);

  const crosswordInitializedRef = useRef(false);
  const submittedDataLoadedRef = useRef(false);
  const initialLoadDoneRef = useRef(false);

  useEffect(() => {
    crosswordInitializedRef.current = false;
    submittedDataLoadedRef.current = false;
    initialLoadDoneRef.current = false;
    setIsInitialized(false);
    setHasPreviousSubmission(false);
    setShowUserAnswers(false);
    setShowPopup(false);
    setPopupMode("");
  }, [pageContent?.id]);

  useEffect(() => {
    if (pageContent?.layout?.entries?.length && !crosswordInitializedRef.current) {
      crosswordInitializedRef.current = true;
      buildGridFromLayout(pageContent.layout);
    }
  }, [pageContent]);

  useEffect(() => {
    if (
      submittedData &&
      submittedData.completed &&
      !submittedDataLoadedRef.current
    ) {
      submittedDataLoadedRef.current = true;
      setHasPreviousSubmission(true);

      if (
        crosswordInitializedRef.current &&
        crosswordGrid.length > 0 &&
        !initialLoadDoneRef.current
      ) {
        loadUserAnswers();
        initialLoadDoneRef.current = true;
      }
    }
  }, [submittedData, crosswordGrid]);

  useEffect(() => {
    if (
      crosswordInitializedRef.current &&
      submittedDataLoadedRef.current &&
      crosswordGrid.length > 0 &&
      !initialLoadDoneRef.current
    ) {
      loadUserAnswers();
      initialLoadDoneRef.current = true;
      setIsInitialized(true);
    }
  }, [crosswordGrid, submittedData]);

  // The server builds the layout and keeps the answers until the attempt is submitted.
  const buildGridFromLayout = (layout) => {
    const grid = Array.from({ length: layout.rows }, () =>
      Array(layout.cols).fill(null)
    );
    const clues = layout.entries.map((e) => ({
      number: e.number,
      direction: e.direction,
      displayRow: e.row,
      displayCol: e.col,
      length: e.length,
      clue: e.clue,
    }));

    clues.forEach((clue) => {
      for (let i = 0; i < clue.length; i++) {
        const r = clue.direction === "down" ? clue.displayRow + i : clue.displayRow;
        const c = clue.direction === "across" ? clue.displayCol + i : clue.displayCol;
        const cell = grid[r][c] || { number: null, across: null, down: null };
        cell[clue.direction] = clue;
        if (i === 0) cell.number = clue.number;
        grid[r][c] = cell;
      }
    });

    setCrosswordGrid(grid);
    setCluesList({
      across: clues.filter((c) => c.direction === "across").sort((a, b) => a.number - b.number),
      down: clues.filter((c) => c.direction === "down").sort((a, b) => a.number - b.number),
    });
    const emptyGrid = grid.map((row) => row.map((cell) => (cell !== null ? "" : null)));
    setGameGrid(emptyGrid);
    setPreviewGameGrid(emptyGrid);
    setIsInitialized(true);
  };

  const cleanAnswer = (value) =>
    String(value || "").toUpperCase().replace(/[^A-Z0-9]/g, "");

  // Saved row for a clue. Older results were numbered by the old in-browser layout,
  // so the clue text is matched first.
  const getAttemptForClue = (clue) =>
    submittedData?.attempts_data?.find((a) => a.clue_text === clue.clue) ||
    submittedData?.attempts_data?.find(
      (a) => a.clue_id === clue.number && a.direction === clue.direction
    );

  const cellsOfClue = (clue) =>
    Array.from({ length: clue.length }, (_, i) =>
      clue.direction === "across"
        ? [clue.displayRow, clue.displayCol + i]
        : [clue.displayRow + i, clue.displayCol]
    );

  const loadUserAnswers = () => {
    if (!submittedData || !submittedData.attempts_data || !crosswordGrid.length)
      return;

    const userGrid = crosswordGrid.map((row) =>
      row.map((cell) => (cell !== null ? "" : null))
    );

    [...cluesList.across, ...cluesList.down].forEach((clue) => {
      const userAnswer = getAttemptForClue(clue)?.user_answer || "";
      cellsOfClue(clue).forEach(([row, col], i) => {
        if (userAnswer[i] && userAnswer[i] !== " ") {
          userGrid[row][col] = userAnswer[i].toUpperCase();
        }
      });
    });

    setGameGrid(userGrid);
    setPreviewGameGrid(userGrid);
  };

  const getHighlightedCells = (clue) => {
    if (!clue) return [];
    const cells = [];
    const startRow = clue.displayRow;
    const startCol = clue.displayCol;

    if (clue.direction === "across") {
      for (let i = 0; i < clue.length; i++) {
        cells.push(`${startRow}-${startCol + i}`);
      }
    } else {
      for (let i = 0; i < clue.length; i++) {
        cells.push(`${startRow + i}-${startCol}`);
      }
    }

    return cells;
  };

  const handleCellClick = (rowIdx, colIdx) => {
    if (crosswordGrid[rowIdx][colIdx] === null || hasPreviousSubmission) return;

    const { across, down } = crosswordGrid[rowIdx][colIdx];
    const sameCell =
      selectedCell && selectedCell.row === rowIdx && selectedCell.col === colIdx;
    let foundClue;
    if (across && down) {
      const current = selectedClue?.direction === "down" ? "down" : "across";
      const next = sameCell ? (current === "across" ? "down" : "across") : current;
      foundClue = next === "across" ? across : down;
    } else {
      foundClue = across || down;
    }

    setSelectedCell({ row: rowIdx, col: colIdx });
    setSelectedClue(foundClue);
    setHoveredClue(foundClue);
  };

  const handleClueHover = (clue) => {
    setHoveredClue(clue);
  };

  const handleCellInput = (rowIdx, colIdx, value) => {
    if (revealedAnswers || hasPreviousSubmission) return;

    const newGrid = gameGrid.map((row) => [...row]);
    const newValue = cleanAnswer(value).slice(-1);
    newGrid[rowIdx][colIdx] = newValue;
    setGameGrid(newGrid);

    if (newValue && selectedClue) {
      let nextRow = rowIdx;
      let nextCol = colIdx;

      if (selectedClue.direction === "across") {
        nextCol = colIdx + 1;
        if (nextCol >= selectedClue.displayCol + selectedClue.length) {
          nextCol = selectedClue.displayCol;
          nextRow = rowIdx + 1;
        }
      } else {
        nextRow = rowIdx + 1;
        if (nextRow >= selectedClue.displayRow + selectedClue.length) {
          nextRow = selectedClue.displayRow;
          nextCol = colIdx + 1;
        }
      }

      let attempts = 0;
      const maxAttempts = selectedClue.length;

      while (attempts < maxAttempts) {
        if (
          nextRow < crosswordGrid.length &&
          nextCol < crosswordGrid[0].length &&
          crosswordGrid[nextRow][nextCol] !== null
        ) {
          if (!gameGrid[nextRow] || !gameGrid[nextRow][nextCol]) {
            setSelectedCell({ row: nextRow, col: nextCol });
            setTimeout(() => {
              const input = document.querySelector(
                `input[data-row="${nextRow}"][data-col="${nextCol}"]`
              );
              if (input) input.focus();
            }, 0);
            break;
          } else {
            if (selectedClue.direction === "across") {
              nextCol++;
              if (nextCol >= selectedClue.displayCol + selectedClue.length) {
                nextCol = selectedClue.displayCol;
                nextRow = rowIdx + 1;
              }
            } else {
              nextRow++;
              if (nextRow >= selectedClue.displayRow + selectedClue.length) {
                nextRow = selectedClue.displayRow;
                nextCol = colIdx + 1;
              }
            }
            attempts++;
          }
        } else {
          break;
        }
      }
    }
  };

  const handleKeyDown = (e, rowIdx, colIdx) => {
    if (revealedAnswers || hasPreviousSubmission) {
      e.preventDefault();
      return;
    }

    if (/^[a-zA-Z0-9]$/.test(e.key) && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      handleCellInput(rowIdx, colIdx, e.key);
      return;
    }

    if (e.key === "Backspace") {
      e.preventDefault();

      if (gameGrid[rowIdx][colIdx]) {
        const newGrid = gameGrid.map((row) => [...row]);
        newGrid[rowIdx][colIdx] = "";
        setGameGrid(newGrid);
        return;
      }

      if (selectedClue) {
        let prevRow = rowIdx;
        let prevCol = colIdx;

        if (selectedClue.direction === "across") {
          prevCol = colIdx - 1;
          if (prevCol < selectedClue.displayCol) {
            prevCol = selectedClue.displayCol + selectedClue.length - 1;
            prevRow = rowIdx - 1;
          }
        } else {
          prevRow = rowIdx - 1;
          if (prevRow < selectedClue.displayRow) {
            prevRow = selectedClue.displayRow + selectedClue.length - 1;
            prevCol = colIdx - 1;
          }
        }

        if (
          prevRow >= 0 &&
          prevCol >= 0 &&
          crosswordGrid[prevRow] &&
          crosswordGrid[prevRow][prevCol] !== null
        ) {
          setSelectedCell({ row: prevRow, col: prevCol });
          setTimeout(() => {
            const input = document.querySelector(
              `input[data-row="${prevRow}"][data-col="${prevCol}"]`
            );
            if (input) input.focus();
          }, 0);
        }
      }
    }

    if (e.key.startsWith("Arrow")) {
      e.preventDefault();
      let newRow = rowIdx;
      let newCol = colIdx;

      switch (e.key) {
        case "ArrowRight":
          newCol++;
          break;
        case "ArrowLeft":
          newCol--;
          break;
        case "ArrowDown":
          newRow++;
          break;
        case "ArrowUp":
          newRow--;
          break;
      }

      while (
        newRow >= 0 &&
        newRow < crosswordGrid.length &&
        newCol >= 0 &&
        newCol < crosswordGrid[0].length &&
        crosswordGrid[newRow][newCol] === null
      ) {
        if (e.key === "ArrowRight") newCol++;
        else if (e.key === "ArrowLeft") newCol--;
        else if (e.key === "ArrowDown") newRow++;
        else if (e.key === "ArrowUp") newRow--;
      }

      if (
        newRow >= 0 &&
        newRow < crosswordGrid.length &&
        newCol >= 0 &&
        newCol < crosswordGrid[0].length &&
        crosswordGrid[newRow][newCol] !== null
      ) {
        setSelectedCell({ row: newRow, col: newCol });
        handleCellClick(newRow, newCol);
        setTimeout(() => {
          const input = document.querySelector(
            `input[data-row="${newRow}"][data-col="${newCol}"]`
          );
          if (input) input.focus();
        }, 0);
      }
    }
  };

  const submitPuzzle = async () => {
    if (hasPreviousSubmission || isSubmitting) return;

    const answers = [...cluesList.across, ...cluesList.down].map((clue) => ({
      number: clue.number,
      direction: clue.direction,
      answer: cellsOfClue(clue)
        .map(([r, c]) => gameGrid[r]?.[c] || " ")
        .join(""),
    }));

    setIsSubmitting(true);
    setSubmitError("");
    try {
      const res = await submitPuzzleApi(
        { crossword_puzzle: pageContent.id, answers },
        token
      );
      if (!res.ok && res.status !== 409) {
        setSubmitError("Could not submit your answers. Please try again.");
        return;
      }
      // 409 = already submitted elsewhere; either way show the saved result.
      setPopupMode("result");
      fetchFuncData();
    } catch (err) {
      console.log(err);
      setSubmitError("Could not submit your answers. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const revealCorrectAnswers = () => {
    const revealedGrid = crosswordGrid.map((row) =>
      row.map((cell) => (cell !== null ? "" : null))
    );
    [...cluesList.across, ...cluesList.down].forEach((clue) => {
      const answer = cleanAnswer(getAttemptForClue(clue)?.correct_answer);
      cellsOfClue(clue).forEach(([r, c], i) => {
        if (answer[i]) revealedGrid[r][c] = answer[i];
      });
    });
    setGameGrid(revealedGrid);
    setRevealedAnswers(true);
    setShowUserAnswers(false);
  };

  const showUserFilledAnswers = () => {
    loadUserAnswers();
    setRevealedAnswers(false);
    setShowUserAnswers(true);
  };

  const clearGameGrid = () => {
    if (hasPreviousSubmission) return;

    const emptyGrid = crosswordGrid.map((row) =>
      row.map((cell) => (cell !== null ? "" : null))
    );
    setGameGrid(emptyGrid);
    setRevealedAnswers(false);
    setSelectedCell(null);
    setSelectedClue(null);
    setShowUserAnswers(false);
  };

  const getUserAnswerForClue = (clue) => getAttemptForClue(clue)?.user_answer || "";

  const getCorrectAnswerForClue = (clue) =>
    cleanAnswer(getAttemptForClue(clue)?.correct_answer);

  const isClueCompletelyCorrect = (clue) => {
    if (!hasPreviousSubmission) return false;
    const attempt = getAttemptForClue(clue);
    if (!attempt) return false;
    if (typeof attempt.is_correct === "boolean") return attempt.is_correct;
    return cleanAnswer(attempt.user_answer) === cleanAnswer(attempt.correct_answer);
  };

  const getCellStatus = (rowIdx, colIdx) => {
    if (!hasPreviousSubmission) return "";

    const cellClues = [];

    cluesList.across.forEach((clue) => {
      if (
        clue.direction === "across" &&
        rowIdx === clue.displayRow &&
        colIdx >= clue.displayCol &&
        colIdx < clue.displayCol + clue.length
      ) {
        cellClues.push(clue);
      }
    });

    cluesList.down.forEach((clue) => {
      if (
        clue.direction === "down" &&
        colIdx === clue.displayCol &&
        rowIdx >= clue.displayRow &&
        rowIdx < clue.displayRow + clue.length
      ) {
        cellClues.push(clue);
      }
    });

    if (cellClues.length > 0) {
      const anyClueCorrect = cellClues.some((clue) =>
        isClueCompletelyCorrect(clue)
      );
      return anyClueCorrect ? "correct-word" : "incorrect-word";
    }

    return "";
  };

  const handleStartPlaying = () => {
    setPopupMode("play");
    setShowPopup(true);
  };

  const handleViewResult = () => {
    setPopupMode("result");
    setShowPopup(true);
  };

  const handleClosePopup = () => {
    setShowPopup(false);
    setPopupMode("");
    setRevealedAnswers(false);
    setShowUserAnswers(false);
    setSelectedCell(null);
    setSelectedClue(null);
  };

  const highlightedCells = hoveredClue ? getHighlightedCells(hoveredClue) : [];
  const isCellHighlighted = (rowIdx, colIdx) =>
    highlightedCells.includes(`${rowIdx}-${colIdx}`);
  const isCellSelectedClue = (rowIdx, colIdx) => {
    if (!selectedClue) return false;

    if (selectedClue.direction === "across") {
      return (
        rowIdx === selectedClue.displayRow &&
        colIdx >= selectedClue.displayCol &&
        colIdx < selectedClue.displayCol + selectedClue.length
      );
    } else {
      return (
        colIdx === selectedClue.displayCol &&
        rowIdx >= selectedClue.displayRow &&
        rowIdx < selectedClue.displayRow + selectedClue.length
      );
    }
  };

  const renderPreviewGrid = () => {
    const currentGrid = previewGameGrid;

    return (
      <div className="preview-grid-container">
        <div className="crossword-grid preview-grid">
          {crosswordGrid.map((row, rowIdx) => (
            <div key={rowIdx} className="grid-row">
              {row.map((cell, colIdx) => {
                const isFilled =
                  crosswordGrid[rowIdx][colIdx] !== null;

                const cellStatus = getCellStatus(rowIdx, colIdx);

                return (
                  <div
                    key={colIdx}
                    className={`grid-cell preview-cell ${
                      isFilled ? "filled" : "empty"
                    } ${cellStatus} ${
                      hasPreviousSubmission ? "submitted" : ""
                    }`}
                  >
                    {crosswordGrid[rowIdx][colIdx] &&
                      crosswordGrid[rowIdx][colIdx].number && (
                        <span className="cell-number">
                          {crosswordGrid[rowIdx][colIdx].number}
                        </span>
                      )}
                    {isFilled && currentGrid[rowIdx][colIdx] && (
                      <div className="preview-cell-letter">
                        {currentGrid[rowIdx][colIdx]}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (!isInitialized || crosswordGrid.length === 0) {
    return <div className="crossword-user">Loading crossword puzzle...</div>;
  }

  const renderPopupContent = () => (
    <div className="play-page">
      <div className="preview-container">
        <div className="grid-section">
          <div className="crossword-grid play-grid">
            {gameGrid.map((row, rowIdx) => (
              <div key={rowIdx} className="grid-row">
                {row.map((cell, colIdx) => {
                  const isHighlighted = isCellHighlighted(rowIdx, colIdx);
                  const isSelectedClue = isCellSelectedClue(rowIdx, colIdx);
                  const isSelected =
                    selectedCell &&
                    selectedCell.row === rowIdx &&
                    selectedCell.col === colIdx;

                  const isFilled =
                    crosswordGrid[rowIdx][colIdx] !== null;

                  const cellStatus = revealedAnswers
                    ? ""
                    : getCellStatus(rowIdx, colIdx);

                  return (
                    <div
                      key={colIdx}
                      className={`grid-cell ${isFilled ? "filled" : "empty"} ${
                        isHighlighted ? "highlighted" : ""
                      } ${isSelectedClue ? "selected-clue" : ""} ${
                        isSelected ? "selected" : ""
                      } ${cellStatus} ${
                        hasPreviousSubmission ? "submitted" : ""
                      } ${revealedAnswers ? "revealed" : ""}`}
                      onClick={() => handleCellClick(rowIdx, colIdx)}
                    >
                      {crosswordGrid[rowIdx][colIdx] &&
                        crosswordGrid[rowIdx][colIdx].number && (
                          <span className="cell-number">
                            {crosswordGrid[rowIdx][colIdx].number}
                          </span>
                        )}
                      {isFilled && (
                        <>
                          <input
                            type="text"
                            inputMode="text"
                            value={cell || ""}
                            onChange={(e) =>
                              handleCellInput(rowIdx, colIdx, e.target.value)
                            }
                            onKeyDown={(e) => handleKeyDown(e, rowIdx, colIdx)}
                            className="cell-input"
                            data-row={rowIdx}
                            data-col={colIdx}
                            disabled={revealedAnswers || hasPreviousSubmission}
                            autoComplete="off"
                          />
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        <div className="clues-section">
          <div className="clues-column">
            <h3 className="clues-title">Across</h3>
            {cluesList.across.map((clue, index) => {
              const userAnswer = getUserAnswerForClue(clue);
              const isCorrect = isClueCompletelyCorrect(clue);
              const correctAnswer = getCorrectAnswerForClue(clue);

              return (
                <div
                  key={index}
                  className={`clue-item ${
                    selectedClue && selectedClue.number === clue.number
                      ? "active-clue"
                      : ""
                  } ${hasPreviousSubmission ? "submitted-clue" : ""}`}
                  onMouseEnter={() => handleClueHover(clue)}
                  onMouseLeave={() => setHoveredClue(null)}
                >
                  <div className="clue-content">
                    <div className="clue-text">
                      <strong>{clue.number}.</strong> {clue.clue}{" "}
                      <span className="letter-count">
                        ({clue.length} letters)
                      </span>
                    </div>
                    {hasPreviousSubmission && (
                      <div className="user-answer">
                        <span className="answer-label">Your answer: </span>
                        <span
                          className={`answer-text ${
                            isCorrect ? "correct" : "incorrect"
                          }`}
                        >
                          {userAnswer.replace(/\s/g, "") || "(empty)"}
                          {!isCorrect && correctAnswer && (
                            <span className="correct-answer-hint">
                              {" "}
                              (Correct: {correctAnswer})
                            </span>
                          )}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="clues-column">
            <h3 className="clues-title">Down</h3>
            {cluesList.down.map((clue, index) => {
              const userAnswer = getUserAnswerForClue(clue);
              const isCorrect = isClueCompletelyCorrect(clue);
              const correctAnswer = getCorrectAnswerForClue(clue);

              return (
                <div
                  key={index}
                  className={`clue-item ${
                    selectedClue && selectedClue.number === clue.number
                      ? "active-clue"
                      : ""
                  } ${hasPreviousSubmission ? "submitted-clue" : ""}`}
                  onMouseEnter={() => handleClueHover(clue)}
                  onMouseLeave={() => setHoveredClue(null)}
                >
                  <div className="clue-content">
                    <div className="clue-text">
                      <strong>{clue.number}.</strong> {clue.clue}{" "}
                      <span className="letter-count">
                        ({clue.length} letters)
                      </span>
                    </div>
                    {hasPreviousSubmission && (
                      <div className="user-answer">
                        <span className="answer-label">Your answer: </span>
                        <span
                          className={`answer-text ${
                            isCorrect ? "correct" : "incorrect"
                          }`}
                        >
                          {userAnswer.replace(/\s/g, "") || "(empty)"}
                          {!isCorrect && correctAnswer && (
                            <span className="correct-answer-hint">
                              {" "}
                              (Correct: {correctAnswer})
                            </span>
                          )}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {hasPreviousSubmission && typeof submittedData?.score === "number" && (
        <div className="crossword-score">
          Score: {submittedData.score} / {submittedData.total}
        </div>
      )}

      {submitError && <div className="crossword-error">{submitError}</div>}

      <div className="play-actions">
        {!hasPreviousSubmission ? (
          <>
            <button
              className="btn-secondary"
              onClick={() => setConfirmAction("clear")}
              disabled={revealedAnswers}
            >
              Clear
            </button>

            <button
              className="btn-primary"
              onClick={() => setConfirmAction("submit")}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Submitting..." : "Submit"}
            </button>
          </>
        ) : (
          <>
            {!revealedAnswers ? (
              <button
                className="btn-reveal"
                onClick={revealCorrectAnswers}
                disabled={revealedAnswers}
              >
                Reveal Answers
              </button>
            ) : (
              <button className="btn-secondary" onClick={showUserFilledAnswers}>
                Your Answers
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );

  return (
    <div className="crossword-creator">
      <div className="puzzle-preview">{renderPreviewGrid()}</div>

      {hasPreviousSubmission && typeof submittedData?.score === "number" && (
        <div className="crossword-score">
          Score: {submittedData.score} / {submittedData.total}
        </div>
      )}

      <div className="puzzle-controls">
        {!hasPreviousSubmission ? (
          <button className="btn-primary" onClick={handleStartPlaying}>
            Start Playing
          </button>
        ) : (
          <button className="btn-primary" onClick={handleViewResult}>
            View Result
          </button>
        )}
      </div>

      {showPopup && (
        <div className="crossword-popup-overlay">
          <div className="crossword-popup">
            <div className="popup-header">
              <h2>
                {popupMode === "play" ? "Crossword Puzzle" : "Your Results"}
              </h2>
              <button className="close-popup" onClick={handleClosePopup}>
                ×
              </button>
            </div>
            <div className="popup-content">{renderPopupContent()}</div>
          </div>
        </div>
      )}

      <ConfirmExamSubmitPopup
        open={Boolean(confirmAction)}
        setOpen={() => setConfirmAction(null)}
        message={CONFIRM_TEXT[confirmAction]?.message || ""}
        cancelLabel="Cancel"
        confirmLabel={CONFIRM_TEXT[confirmAction]?.confirmLabel || ""}
        onConfirm={confirmAction === "clear" ? clearGameGrid : submitPuzzle}
      />
    </div>
  );
};

export default CrossWordPuzzle;
