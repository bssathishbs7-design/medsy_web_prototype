"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import "../styles/scss/components/matchSwap.scss";
import Image from "next/image";
import { createPortal } from "react-dom";
import ImageSwapSubmitIcon from "../../public/assests/svg/sendIcon.svg";
import Cookies from "js-cookie";
import { usePathname } from "next/navigation";
import getMatchData from "../helper/apicalls/components/matchSwap";
import ChatLoader from "../../public/assests/gif/chatType.gif";
import BrainIcon from "../../public/assests/svg/brainIcon.svg";
import dynamic from "next/dynamic";
const Typewriter = dynamic(() => import("./typeWriter"), { ssr: false });
import { ctcCompletion } from "../helper/apicalls/common/ctcCompletion";

const MatchSwap = ({
  content,
  currentlayer,
  componentsPermissionData,
  setOpenCommon,
  setOpenType,
  pageId,
  index,
  comButClicked,
  pagesData,
  getCompletionStatus,
  ctcCompletionData,
}) => {
  const [initialData, setInitialData] = useState([]);
  const [items, setItems] = useState([]);
  const [columns, setColumns] = useState([]);
  const [pairs, setPairs] = useState([]);
  const [round, setRound] = useState(0);
  const hasLocalAttempt = useRef(false);
  const [isSubmit, setIsSubmit] = useState(false);
  const [isGetMoreClicked, setIsGetMoreClicked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [matchExplanation, setMatchExplanation] = useState("");
  const [submitStage, setSubmitStage] = useState("initial");
  const [isInitialCall, setIsInitialCall] = useState(true);
  const token = Cookies.get("token");
  const path = usePathname();
  const pathnames = path.split("/").filter((val) => val !== "");
  const isHavePermission = componentsPermissionData?.some(
    (val) => val?.name === "CTC"
  );

  function canInteract() {
    const reason = path.includes("/saved") ? "restriction" : !token ? "login" : !isHavePermission ? "subscription" : null;
    if (!reason) return true;
    setOpenCommon(true);
    setOpenType(reason);
    return false;
  }

  function updatePairs(nextPairs) {
    hasLocalAttempt.current = true;
    setPairs(nextPairs);
    setItems(pairAnswer(columns, nextPairs));
  }

  function calculateMatchScore(correct, answer) {
    return correct[0]?.values?.length > 0 &&
      correct[1].values.every((value, i) => value === answer[1]?.values[i]) ? 1 : 0;
  }

  const ctcCompletionFunc = async () => {
    try {
      let postData = {
        layer: currentlayer,
        key: pathnames[pathnames.length - 1],
        [`${currentlayer}_page`]: pageId,
        type: content?.type,
        sequence: index,
        completed: true,
        mark: calculateMatchScore(initialData, items),
        user_answer: items,
        id: content?.id || "",
      };

      if (
        pagesData &&
        comButClicked &&
        pagesData[comButClicked]?.child_pages?.length > 0
      ) {
        postData.child = true;
        postData.parent_page = pagesData[comButClicked]?.id;
      }

      await ctcCompletion(token, postData);
      getCompletionStatus();
    } catch (error) {
      console.log(error);
    }
  };

  const getdata = async () => {
    setIsLoading(true);
    try {
      setIsGetMoreClicked(true);
      const res = await getMatchData(
        "match",
        currentlayer,
        pathnames[pathnames.length - 1],
        token
      );
      const data = await res.json();

      if (!Array.isArray(data)) return;

      const hasExplanation =
        data.length > 2 ||
        typeof data[data.length - 1]?.explanation === "string";

      const matchData = hasExplanation ? data.slice(0, data.length - 1) : data;

      if (!matchData[0]?.values?.length || matchData[0].values.length !== matchData[1]?.values?.length) return;
      hasLocalAttempt.current = true;
      shuffle(matchData);
      setIsSubmit(false);

      setMatchExplanation(
        hasExplanation ? data[data.length - 1]?.explanation : ""
      );

      setIsGetMoreClicked(false);
      setSubmitStage("initial");
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
      setIsGetMoreClicked(false);
    }
  };

  function shuffle(data) {
    if (!Array.isArray(data) || data.length < 2) return;

    setInitialData(JSON.parse(JSON.stringify(data)));

    const leftCol = data[0];
    const rightCol = data[1];

    let shuffledArray = [...rightCol.values];
    for (let i = shuffledArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledArray[i], shuffledArray[j]] = [
        shuffledArray[j],
        shuffledArray[i],
      ];
    }

    const nextColumns = [leftCol, { key: rightCol.key, values: shuffledArray }];
    const emptyPairs = leftCol.values.map((_, index) => index);
    setColumns(nextColumns);
    setPairs(emptyPairs);
    setItems(pairAnswer(nextColumns, emptyPairs));
    setRound((value) => value + 1);
  }

  useEffect(() => {
    shuffle(
      Array.isArray(content?.content ? content?.content : content)
        ? (content?.content || content)
        : []
    );
    setMatchExplanation(content?.explanation);
  }, []);

  useEffect(() => {
    // A completion refresh must not reorder an in-progress or submitted board.
    if (hasLocalAttempt.current) return;
    if (ctcCompletionData?.length > 0) {
      const matched = ctcCompletionData.find((d) => d.sequence === index);
      if (matched?.completed && Array.isArray(matched.user_answer)) {
        setColumns(matched.user_answer);
        setPairs(matched.user_answer[0]?.values.map((_, i) => i) || []);
        setRound((value) => value + 1);
        setItems(matched.user_answer);
        setIsSubmit(true);
        setSubmitStage("submitted");
      }
    }
  }, [ctcCompletionData]);

  return (
    <div
      className="matchswap-main-container d-flex-col gap-8">
      <div className="matchswap-main-title w-100 d-flex-al gap-8">
        <Image src={BrainIcon} alt="" width={24} height={24} />
        Match
      </div>

      <MatchPairGame
        key={round}
        columns={columns}
        pairs={pairs}
        answers={initialData[1]?.values || []}
        locked={isSubmit || isLoading}
        showing={submitStage === "showing"}
        canInteract={canInteract}
        onReorder={updatePairs}
        onReset={() => updatePairs(columns[0].values.map((_, index) => index))}
      />

      <div className="matchswap-btns-container d-flex-jb gap-8">
        {submitStage !== "showing" && (
          <button
            type="button"
            disabled={isLoading || (submitStage === "initial" && (!pairs.length || pairs.some((pair) => pair === null)))}
            className="matchswap-button cursor-ptr"
            onClick={() => {
              if (!canInteract()) return;
              if (submitStage === "initial") {
                setIsSubmit(true);
                setSubmitStage("submitted");
                setIsInitialCall(false);
                if (isInitialCall) {
                  ctcCompletionFunc();
                }
              } else if (submitStage === "submitted") {
                hasLocalAttempt.current = true;
                setSubmitStage("showing");
              }
            }}>
            <Image src={ImageSwapSubmitIcon} alt="alt" width={16} height={16} />
            <span className="matchswap-button-text">
              {submitStage === "initial" ? "Submit" : "Show Answer"}
            </span>
          </button>
        )}

        {isSubmit && (
          <button
            className={`matchswap-get-more-btn cursor-ptr ${
              isGetMoreClicked && "disabled"
            }`}
            type="button"
            disabled={isGetMoreClicked}
            onClick={() => { if (canInteract()) getdata(); }}>
            Unlock More Pairs
          </button>
        )}
      </div>

      {submitStage === "showing" && matchExplanation?.length > 0 && (
        <span className="match-swap-crt-answer d-flex-col gap-8">
          <span className="title-exp">Explanation:</span>
          <span className="match-swap-crt-answer-text d-flex-col gap-8">
            <Typewriter text={matchExplanation} />
          </span>
        </span>
      )}

      {isLoading && <Image src={ChatLoader} width={36} height={36} alt="" />}
    </div>
  );
};

export default MatchSwap;



/**
 * Arrange answers beside fixed questions. The API columns remain immutable.
 * @param {object} props
 * @param {{key:string,values:string[]}[]} props.columns Questions and shuffled answers.
 * @param {number[]} props.pairs Answer indices in current displayed row order.
 * @param {string[]} props.answers Correct answers in question order.
 * @param {boolean} props.locked Prevent edits after submission or while loading.
 * @param {boolean} props.showing Show corrections without rearranging the attempt.
 * @param {()=>boolean} props.canInteract Check existing access permissions.
 * @param {(order:number[])=>void} props.onReorder Save a new answer order.
 * @param {()=>void} props.onReset Restore the initial shuffled order.
 */
function MatchPairGame({ columns, pairs, answers, locked, showing, canInteract, onReorder, onReset }) {
  const boardRef = useRef(null);
  const gestureRef = useRef(null);
  const answerPositions = useRef(new Map());
  const [preview, setPreview] = useState(null);
  const [heldAnswer, setHeldAnswer] = useState(null);
  const [movedAnswers, setMovedAnswers] = useState(() => new Set());
  const [dropRow, setDropRow] = useState(null);
  const [announcement, setAnnouncement] = useState("");
  const total = pairs.length;
  const correct = pairs.filter((right, left) => columns[1]?.values[right] === answers[left]).length;
  const mistakes = showing ? pairs.map((right, left) => ({ left, right }))
    .filter(({ left, right }) => columns[1]?.values[right] !== answers[left]) : [];
  const dragging = Boolean(preview);
  // Preview only: scoring and persistence change once the learner releases the card.
  const displayedPairs = preview && dropRow !== null ? reorderAnswers(pairs, preview.index, dropRow) : pairs;
  const displayedOrder = displayedPairs.join(',');

  useLayoutEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    const top = board.getBoundingClientRect().top;
    const next = new Map();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    board.querySelectorAll('[data-arrange-answer]').forEach((card) => {
      card.getAnimations?.().forEach((animation) => animation.cancel());
      const key = Number(card.dataset.arrangeAnswer);
      const position = card.getBoundingClientRect().top - top;
      const previous = answerPositions.current.get(key);
      next.set(key, position);
      if (!reducedMotion && previous !== undefined && Math.abs(previous - position) > 1) {
        card.animate?.([
          { transform: `translateY(${previous - position}px)` },
          { transform: 'translateY(0)' },
        ], { duration: 180, easing: 'cubic-bezier(.2,.8,.2,1)' });
      }
    });
    answerPositions.current = next;
  }, [displayedOrder, dragging]);

  function rowAt(x, y) {
    const board = boardRef.current;
    if (!board) return null;
    const bounds = board.getBoundingClientRect();
    if (x < bounds.left || x > bounds.right) return null;
    // Hit-test stable row positions, not the animated answer under the pointer.
    const rows = gestureRef.current?.rows || [];
    const index = rows.findIndex((row) => y >= bounds.top + row.top && y <= bounds.top + row.bottom);
    return index < 0 ? null : index;
  }

  // Scroll the lesson while a held answer approaches the reading area's edge.
  useEffect(() => {
    if (!dragging) return;
    let frame;
    const scroll = () => {
      const gesture = gestureRef.current;
      if (!gesture) return;
      let node = document.elementFromPoint(gesture.clientX, gesture.clientY);
      while (node && node !== document.body) {
        if (node.scrollHeight > node.clientHeight && /auto|scroll/.test(getComputedStyle(node).overflowY)) {
          const bounds = node.getBoundingClientRect();
          const delta = gesture.clientY < bounds.top + 48 ? -8 : gesture.clientY > bounds.bottom - 48 ? 8 : 0;
          if (delta) node.scrollTop += delta;
          break;
        }
        node = node.parentElement;
      }
      setDropRow(rowAt(gesture.clientX, gesture.clientY));
      frame = requestAnimationFrame(scroll);
    };
    frame = requestAnimationFrame(scroll);
    return () => cancelAnimationFrame(frame);
  }, [dragging]);

  function cancelDrag() {
    const gesture = gestureRef.current;
    gestureRef.current = null;
    if (gesture?.target.hasPointerCapture(gesture.id)) gesture.target.releasePointerCapture(gesture.id);
    setPreview(null);
    setHeldAnswer(null);
    setDropRow(null);
  }

  function reorder(from, to, focus = false) {
    if (locked || from === to || to < 0 || to >= total) return;
    setMovedAnswers((previous) => new Set([...previous, pairs[from]]));
    onReorder(reorderAnswers(pairs, from, to));
    setAnnouncement('Answer moved to question ' + (to + 1) + '.');
    if (focus) requestAnimationFrame(() => boardRef.current?.querySelector('[data-answer-id="' + pairs[from] + '"]')?.focus());
  }

  function startDrag(event, index) {
    if (locked || !event.isPrimary || event.button !== 0 || gestureRef.current || !canInteract()) return;
    setHeldAnswer(pairs[index]);
    const board = boardRef.current;
    const top = board.getBoundingClientRect().top;
    const rect = event.currentTarget.getBoundingClientRect();
    const rows = [...board.querySelectorAll('[data-match-row]')].map((row) => {
      const bounds = row.getBoundingClientRect();
      return { top: bounds.top - top - 5, bottom: bounds.bottom - top + 5 };
    });
    gestureRef.current = { index, id: event.pointerId, target: board, rows,
      width: rect.width, offsetX: event.clientX - rect.left, offsetY: event.clientY - rect.top,
      x: event.clientX, y: event.clientY, clientX: event.clientX, clientY: event.clientY, moved: false };
    // Capture on the stable board: answer buttons change rows during the preview.
    board.setPointerCapture(event.pointerId);
  }

  function moveDrag(event) {
    const gesture = gestureRef.current;
    if (!gesture || gesture.id !== event.pointerId || locked) return;
    if (!gesture.moved && Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) < 6) return;
    gesture.moved = true;
    gesture.clientX = event.clientX;
    gesture.clientY = event.clientY;
    setPreview({ index: gesture.index, x: event.clientX - gesture.offsetX,
      y: event.clientY - gesture.offsetY, width: gesture.width });
    setDropRow(rowAt(event.clientX, event.clientY));
  }

  function finishDrag(event, cancelled = false) {
    const gesture = gestureRef.current;
    if (!gesture || gesture.id !== event.pointerId) return;
    const destination = cancelled ? null : rowAt(event.clientX, event.clientY);
    cancelDrag();
    if (gesture.moved && destination !== null) reorder(gesture.index, destination);
  }

  return (
    <div className="match-pair-game">
      <div className="match-pair-toolbar">
        <p>{showing ? "Compare your answers" : locked ? "Your results" : "Drag answers up or down to line them up with the correct question."}</p>
        <span className="match-pair-progress">{locked ? correct + ' / ' + total + ' correct' : total + ' answers to arrange'}</span>
      </div>
      <span className="match-pair-sr-only" aria-live="polite">{announcement}</span>
      <div className="match-arrange-board" ref={boardRef}
        onPointerMove={moveDrag} onPointerUp={finishDrag}
        onPointerCancel={(event) => finishDrag(event, true)} onLostPointerCapture={(event) => finishDrag(event, true)}
        onKeyDown={(event) => {
        if (event.key === "Escape") { cancelDrag(); setAnnouncement("Move cancelled."); }
      }}>
        <div className="match-arrange-head" aria-hidden="true"><span>{columns[0]?.key}</span><span>{columns[1]?.key}</span></div>
        {displayedPairs.map((right, index) => {
          const value = columns[1]?.values[right];
          const isCorrect = value === answers[index];
          const result = locked ? isCorrect ? "Correct" : "Incorrect" : "";
          const active = preview && right === pairs[preview.index];
          return <div className="match-arrange-row" data-match-row={index} key={index}
            style={{ '--match-row-tint': matchRowTint(index, total) }}>
            <div className="match-pair-tile match-arrange-question">
              <span className="match-pair-badge">{index + 1}</span>
              <span className="match-pair-copy">{columns[0]?.values[index]}</span>
            </div>
            <div className={'match-arrange-answer' + (dropRow === index ? ' is-drop-target' : '')}
              data-drop-direction={preview && dropRow > preview.index ? 'after' : 'before'}>
              <div className={'match-arrange-answer-card' + (active ? ' is-dragging' : !locked && (heldAnswer === right || movedAnswers.has(right)) ? ' is-held' : '') + (result ? isCorrect ? ' is-correct' : ' is-incorrect' : '')}
                data-arrange-answer={right}>
                <button type="button" className="match-pair-tile" data-answer-id={right} aria-disabled={locked}
                  aria-label={value + '. Beside question ' + (index + 1) + '. ' + (result || 'Use Up and Down arrow keys to move.')}
                  onPointerDown={(event) => startDrag(event, index)}
                  onDragStart={(event) => event.preventDefault()}
                  onKeyDown={(event) => {
                    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
                    event.preventDefault();
                    if (!locked && canInteract()) reorder(index, index + (event.key === 'ArrowUp' ? -1 : 1), true);
                  }}>
                  <span className="match-pair-grip" aria-hidden="true">&#x283f;</span>
                  <span className="match-pair-copy">{value}{result && <small>{result}</small>}</span>
                </button>
                {!locked && <div className="match-arrange-movers">
                  <button type="button" disabled={index === 0} aria-label={'Move answer for question ' + (index + 1) + ' up'} onClick={() => { if (canInteract()) reorder(index, index - 1, true); }}>&#8593;</button>
                  <button type="button" disabled={index === total - 1} aria-label={'Move answer for question ' + (index + 1) + ' down'} onClick={() => { if (canInteract()) reorder(index, index + 1, true); }}>&#8595;</button>
                </div>}
              </div>
            </div>
          </div>;
        })}
      </div>
      {preview && createPortal(<div className="match-pair-drag-preview" style={{ left: preview.x, top: preview.y, width: preview.width,
        '--match-row-tint': matchRowTint(dropRow ?? preview.index, total) }} aria-hidden="true">
        {columns[1]?.values[pairs[preview.index]]}
      </div>, document.body)}
      {showing && <div className="match-pair-review">
        <h4>{mistakes.length ? "Review your corrections" : "All your matches are correct"}</h4>
        {mistakes.map(({ left, right }) => <div className="match-pair-correction" key={left}>
          <strong>{left + 1}. {columns[0].values[left]}</strong>
          <div><span className="match-pair-review-wrong">Your answer</span><p>{columns[1].values[right]}</p></div>
          <div><span className="match-pair-review-correct">Correct answer</span><p>{answers[left]}</p></div>
        </div>)}
      </div>}
      <div className="match-pair-help">
        {!locked && <button type="button" disabled={pairs.every((right, index) => right === index)} onClick={() => {
          if (!canInteract()) return;
          cancelDrag(); setMovedAnswers(new Set()); onReset(); setAnnouncement("Original shuffled order restored.");
        }}>Reset order</button>}
      </div>
    </div>
  );
}

/** Move an answer to a row, shifting intervening answers without duplicates.
 * @param {number[]} order Answer indices, one per question.
 * @param {number} from Source row.
 * @param {number} to Destination row.
 * @returns {number[]} New order; invalid moves preserve the existing order.
 */
function reorderAnswers(order, from, to) {
  if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to < 0 || from >= order.length || to >= order.length) return order;
  const next = [...order];
  next.splice(to, 0, next.splice(from, 1)[0]);
  return next;
}

/** Green tint strength by zero-based row, bounded for readable text at any row count. */
function matchRowTint(index, total) {
  return `${8 + Math.round(20 * Math.min(Math.max(index, 0) / Math.max(total - 1, 1), 1))}%`;
}

/** Convert a UI mapping to the existing API's two aligned {key, values} columns. */
function pairAnswer(columns, pairs) {
  return [columns[0], {
    ...columns[1],
    values: pairs.map((right) => right === null ? null : columns[1].values[right]),
  }];
}

