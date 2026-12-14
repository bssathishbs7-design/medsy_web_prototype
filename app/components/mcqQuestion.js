"use client";

import dynamic from "next/dynamic";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";

const Typewriter = dynamic(() => import("./typeWriter"), { ssr: false });

const FormControl = dynamic(() => import("@mui/material/FormControl"), {
  ssr: false,
});
const FormControlLabel = dynamic(
  () => import("@mui/material/FormControlLabel"),
  { ssr: false }
);
const Radio = dynamic(() => import("@mui/material/Radio"), { ssr: false });
const RadioGroup = dynamic(() => import("@mui/material/RadioGroup"), {
  ssr: false,
});

import "../styles/scss/components/mcqQuestion.scss";
import "../UpdateUI/learn-and-practice/css/start-practice-player.css";
import BackArrow from "../../public/assests/svg/backIcon.svg";
import { onTimeMcqTimeSpend } from "../helper/apicalls/common/mcqTest";
import Cookies from "js-cookie";
import Image from "next/image";

/** Split existing Markdown feedback into display sections without changing its text.
 * @param {string} text Evaluation Markdown returned by the API.
 * @returns {{title: string, text: string}[]} Ordered feedback sections.
 */
const getFeedbackSections = (text) => {
  const sections = [];
  let current = { title: "Feedback", text: "" };
  for (const line of String(text || "").split(/\r?\n/)) {
    const heading = line.trim().replace(/^#{1,6}\s+/, "").replace(/\*\*/g, "").replace(/:$/, "").trim();
    if (["Status", "Assessment Rationale", "Your Strengths", "Areas for Improvement", "Guidance for a Perfect Answer"].includes(heading)) {
      if (current.text.trim()) sections.push({ ...current, text: current.text.trim() });
      current = { title: heading, text: "" };
    } else {
      current.text += `${line}\n`;
    }
  }
  if (current.text.trim()) sections.push({ ...current, text: current.text.trim() });
  return sections;
};

const McqQuestion = ({
  examActionsRef,
  data,
  clicked,
  pageId,
  setmcqSelectedOptions,
  settotalMarks,
  timeSpendForEachMcq,
  settimeSpendForEachMcq,
  mcqSelectedOptions,
  currentlayer,
  layerKey,
  result,
  setResult,
  examMcqPercentage,
  isExamMcqCompleted,
  setIsExamMcqCompleted,
  examMcqState,
  setExamMcqState,
  pageType,
  showAnswer,
  showBackbtn,
  setShowBackbtn,
  setShowAnswer,
  onTimeMcqCompletionData,
}) => {
  const token = Cookies.get("token");
  const isPracticeLayout = pageType === "mcq" || pageType === "active_recall_mcq";
  const [choosedoption, setchoosedoption] = useState({});
  const [clickedIndex, setclickedIndex] = useState({});
  const [isAnswered, setIsAnswered] = useState({});
  const [totalmarks, settotalmarks] = useState(0);
  const [forceUpdate, setForceUpdate] = useState(0);
  const messagesEndRef = useRef(null);
  const descriptiveAnswerRef = useRef(null);

  // Size the existing controlled answer field without changing its saved value.
  useLayoutEffect(() => {
    const textarea = descriptiveAnswerRef.current;
    if (!textarea) return;
    const resizeAnswer = () => {
      textarea.style.height = "auto";
      const borders = textarea.offsetHeight - textarea.clientHeight;
      textarea.style.height = `${textarea.scrollHeight + borders}px`;
    };
    resizeAnswer();
    window.addEventListener("resize", resizeAnswer);
    return () => window.removeEventListener("resize", resizeAnswer);
  }, [clicked, data, result, showAnswer, pageType, currentlayer]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const layer_page =
    currentlayer == "layer3"
      ? "layer3_page"
      : currentlayer == "layer2"
      ? "layer2_page"
      : currentlayer == "layer1"
      ? "layer1_page"
      : "subject_page";

  useEffect(() => {
    if (pageType === "mcq") {
      scrollToBottom();
    }
  }, [clickedIndex]);

  const addTimeSpend = () => {
    if (pageType === "mcq") {
      const interval = setInterval(() => {
        settimeSpendForEachMcq((prevItems) =>
          prevItems.map((item) =>
            item?.id === clicked && !item?.completed
              ? { ...item, timespend: item?.timespend + 1 }
              : item
          )
        );
      }, 1000);

      return () => clearInterval(interval);
    }
  };

  // useEffect(() => {
  //   pageType === "mcq" && addTimeSpend();
  // }, [clicked]);

  const updateTimeSpend = async (timespend, key, isCorrect, e) => {
    e.stopPropagation();
    e.preventDefault();
    const useroption =
      key === 0 ? "A" : key === 1 ? "B" : key === 2 ? "C" : "D";
    settimeSpendForEachMcq((prevItems) =>
      prevItems.map((item) =>
        item?.id === clicked && !item?.completed
          ? { ...item, completed: true }
          : item
      )
    );

    const payloaddata = {
      [layer_page]: pageId,
      attempt_data: {
        time_taken_seconds: timespend,
        question_data: {
          answer: data[clicked]?.answer,
          explanation: data[clicked]?.explanation,
          user_answer: useroption,
          options: data[clicked]?.options,
          question: data[clicked]?.question,
        },
      },
    };

    try {
      // await onTimeMcqTimeSpend(payloaddata, currentlayer, layerKey, token);
      if (isCorrect) {
        settotalMarks((prev) => prev + 1);
        settotalmarks((prev) => prev + 1);
      }
    } catch (err) {
      console.log(err);
    }
  };

  const handleAnswerSelection = (
    question,
    selectedAnswer,
    isCorrect,
    type,
    category,
    id,
    meta
  ) => {
    const answerIndex =
      selectedAnswer === 0
        ? "A"
        : selectedAnswer === 1
        ? "B"
        : selectedAnswer === 2
        ? "C"
        : selectedAnswer === 3
        ? "D"
        : "";

    const mark = isCorrect ? 1 : 0;
    const questionNo = clicked + 1;

    setResult((prevResults = []) => {
      const existingResultIndex = prevResults?.findIndex(
        (result) => result.question_no === questionNo
      );

      if (existingResultIndex >= 0) {
        prevResults[existingResultIndex] = {
          question_no: questionNo,
          user_answer: answerIndex,
          mark: mark,
          question_type: type,
          category: category,
          q_id: id,
          meta_tags: meta,
        };
        return [...prevResults];
      } else {
        return [
          ...prevResults,
          {
            question_no: questionNo,
            user_answer: answerIndex,
            mark: mark,
            question_type: type,
            category: category,
            q_id: id,
            meta_tags: meta,
          },
        ];
      }
    });
  };

  const getDescriptiveAnswer = () => {
    const qid = data[clicked]?.id;
    if (Array.isArray(result) && result[0]?.questions) {
      const found = result[0].questions.find((r) => r.q_id === qid);
      return found?.user_answer || "";
    } else {
      const arr = Array.isArray(result?.result) ? result.result : result;
      const found = arr?.find((r) => r.q_id === qid);
      return found?.user_answer || "";
    }
  };

  const categoryImageFunc = (val) => {
    if (val) {
      return val === "reasoning"
        ? "/assests/svg/reasoningImg.svg"
        : val === "direct"
        ? "/assests/svg/directImg.svg"
        : val === "application"
        ? "/assests/svg/applicationImg.svg"
        : "/assests/svg/criticalThinkingImg.svg";
    }
  };

  const getCategoryDisplayName = (category) => {
    if (typeof category === "string" && category.length > 0) {
      switch (category.toLowerCase()) {
        case "direct":
          return "Direct Comprehension";
        case "reasoning":
          return "Reasoning Skills";
        case "application":
          return "Clinical Understanding";
        case "critical_thinking":
          return "Critical Thinking";
        default:
          return category.charAt(0).toUpperCase() + category.slice(1);
      }
    } else {
      return "";
    }
  };

  useEffect(() => {
    if (
      showAnswer &&
      pageType === "mcq" &&
      Array.isArray(data) &&
      Array.isArray(result) &&
      onTimeMcqCompletionData?.length > 0
    ) {
      const newChoosedoption = {};
      const newClickedIndex = {};
      const newIsAnswered = {};
      data.forEach((q, idx) => {
        const found = result.find((r) => r.q_id === q.id);
        if (found && found.user_answer) {
          newChoosedoption[idx] = q.options[found.user_answer] || "";
          newClickedIndex[idx] = ["A", "B", "C", "D"].indexOf(
            found.user_answer
          );
          newIsAnswered[idx] = true;
        }
      });
      setchoosedoption(newChoosedoption);
      setclickedIndex(newClickedIndex);
      setIsAnswered(newIsAnswered);
    }
  }, [showAnswer, pageType, data, result]);

  function findQuestion(data, qid, result) {
    for (const obj of data) {
      if (obj.question_type === "textbasedevaluation" && result?.length > 0) {
        const matched = result.find((res) => res.q_id === qid);
        if (matched) return matched;
        return {};
      } else if (obj.id === qid) {
        return obj;
      }
    }
    return {};
  }

  const getResultByQid = (qid) => {
    if (!Array.isArray(result)) return {};
    if (result.length > 0 && Array.isArray(result[0]?.questions)) {
      const found = result[0].questions.find((r) => r.q_id === qid);
      return found || {};
    }
    // return data.find((r) => r.id === qid) || {};
    return findQuestion(data, qid, result);
  };

  return data?.length > 0 ? (
    data?.map((val, indx) => {
      const isValidOptions =
        val?.options &&
        typeof val.options === "object" &&
        !Array.isArray(val.options);

      const isDescriptiveQuestion = !["layer1", "layer2", "layer3"].includes(currentlayer) && pageType === "exam" && (!val?.answer || val.question_type === "textbasedevaluation");
      const isSubjectMcq = !["layer1", "layer2", "layer3"].includes(currentlayer) && pageType === "exam" && Boolean(val?.answer) && val.question_type !== "textbasedevaluation";
      const answerWordCount = isDescriptiveQuestion ? String(getDescriptiveAnswer() || "").trim().split(/\s+/).filter(Boolean).length : 0;

      const options = isValidOptions ? Object.values(val.options) : [];
      const optKeys = isValidOptions ? Object.keys(val.options) : [];

      const answerIndex =
        val?.answer === "A"
          ? 0
          : val?.answer === "B"
          ? 1
          : val?.answer === "C"
          ? 2
          : 3;

      return clicked === indx ? (
        <div className={`mcq-question-container ${isPracticeLayout ? "mcq-practice" : ""} ${isDescriptiveQuestion ? "subject-descriptive-question" : ""} ${isSubjectMcq ? "subject-mcq-question" : ""}`} key={indx}>
          <div className="mcq-header-container d-flex-al">
            {(isDescriptiveQuestion || isSubjectMcq) && <span className="subject-descriptive-eyebrow">Question {clicked + 1} <span>of {data.length}</span></span>}
            {isPracticeLayout && <span className="mcq-practice-progress">{pageType === "active_recall_mcq" ? "Active Recall · " : ""}Question {clicked + 1} of {data.length}</span>}
            {showBackbtn && (
              <button type="button" className="back-button d-flex-al gap-8 cursor-ptr" onClick={() => {
                setShowBackbtn(false);
                setShowAnswer(false);
                setIsExamMcqCompleted(true);
              }}>
                <Image src={BackArrow} width={16} height={16} alt="" />
                <span>{isDescriptiveQuestion || isSubjectMcq ? "Back to results" : "Back"}</span>
              </button>
            )}
            <div className="category-container">
              <div
                className={`category-wrapper ${val.category}-category-wrapper`}>
                <Image
                  className="category-image"
                  alt="category-image"
                  src={categoryImageFunc(val?.category)}
                  width={24}
                  height={24}
                />
                <div className={`question-category ${val.category}`}>
                  {getCategoryDisplayName(val?.category)}
                </div>
              </div>
            </div>
          </div>
          <div className="question-container">
            {val?.question?.length > 0 && (
              <p className="question" id={`mcq-question-${indx}`}>
                {!isPracticeLayout && !isDescriptiveQuestion && !isSubjectMcq && `${clicked + 1}. `}{val?.question}
              </p>
            )}
          </div>
          {pageType === "mcq" ? (
            <div
              className={`answer-container
                 ${isAnswered[clicked] && "disabled"}
              `}>
              <FormControl className="answer-options">
                <RadioGroup
                  aria-labelledby={`mcq-question-${indx}`}
                  name="radio-buttons-group"
                  value={choosedoption[clicked] || ""}>
                  {typeof options == "object" &&
                    options?.length > 0 &&
                    options?.map((val, key) => {
                      const isCorrect = key === answerIndex;
                      const isSelected = key === clickedIndex[clicked];

                      return (
                        <div
                          className="answer"
                          data-feedback={isAnswered[clicked] || showAnswer ? isCorrect ? "correct" : isSelected ? "incorrect" : undefined : undefined}
                          key={key}
                          onClick={(e) => {
                            if (isAnswered[clicked] || showAnswer) return;
                            setmcqSelectedOptions((prev) => ({
                              ...prev,
                              [indx]: val,
                            }));
                            setchoosedoption((prev) => ({
                              ...prev,
                              [clicked]: val,
                            }));
                            setclickedIndex((prev) => ({
                              ...prev,
                              [clicked]: key,
                            }));
                            setIsAnswered((prev) => ({
                              ...prev,
                              [clicked]: true,
                            }));
                            updateTimeSpend(
                              timeSpendForEachMcq[clicked]?.timespend,
                              key,
                              isCorrect,
                              e
                            );
                            handleAnswerSelection(
                              val,
                              key,
                              isCorrect,
                              data[clicked]?.question_type || "mcq",
                              data[clicked]?.category || "",
                              data[clicked]?.id || "",
                              data[clicked]?.meta_tags || {}
                            );
                          }}
                          style={{
                            border: isAnswered[clicked]
                              ? isSelected
                                ? isCorrect
                                  ? "1px solid #00A575"
                                  : "1px solid red"
                                : isCorrect
                                ? "1px solid #00A575"
                                : "1px solid var(--primaryBorderColor)"
                              : showAnswer && isCorrect
                              ? "1px solid #00A575"
                              : "1px solid var(--primaryBorderColor)",
                          }}

                          // style={{
                          //   border: (() => {
                          //     if (isSelected || showAnswer) {
                          //       return isCorrect
                          //         ? "1px solid #00A575"
                          //         : "1px solid red";
                          //     }

                          //     return isCorrect
                          //       ? "1px solid #00A575"
                          //       : "1px solid transparent";
                          //   })(),
                          // }}
                        >
                          <FormControlLabel
                            value={val || ""}
                            control={
                              <Radio
                                disabled={Boolean(isAnswered[clicked] || showAnswer)}
                                icon={<span className="mcq-practice-letter">{optKeys[key] || String.fromCharCode(65 + key)}</span>}
                                checkedIcon={<span className="mcq-practice-letter is-selected">{optKeys[key] || String.fromCharCode(65 + key)}</span>}
                                sx={{
                                  "&.Mui-checked": { color: "#00A575" },
                                  color: "var(--mcqAnswerRadioButtonColor)",
                                }}
                              />
                            }
                            label={<span>{val || ""}{(isAnswered[clicked] || showAnswer) && (isCorrect || isSelected) && <small className="mcq-practice-feedback">{isCorrect ? "Correct answer" : "Your answer · Incorrect"}</small>}</span>}
                            className="radio-button"
                          />
                        </div>
                      );
                    })}
                </RadioGroup>
              </FormControl>
            </div>
          ) : val?.answer && val.question_type !== "textbasedevaluation" ? (
            <div
              className={`answer-container ${
                (examMcqPercentage !== 0 &&
                  examMcqPercentage == "undefined" &&
                  "disabled") ||
                (examMcqPercentage >= 0 && isExamMcqCompleted && "disabled") ||
                (showAnswer && "disabled")
              }`}>
              <FormControl className="answer-options">
                {isSubjectMcq && <div className="subject-mcq-answer-heading"><strong>{showAnswer ? "Answer review" : "Choose your answer"}</strong><span>{showAnswer ? "Review your selection below" : "Select one option"}</span></div>}
                <RadioGroup
                  className={isSubjectMcq ? "subject-mcq-options-grid" : undefined}
                  aria-labelledby={`mcq-question-${indx}`}
                  name="radio-buttons-group"
                  // value={examMcqState?.[clicked]?.clickedIndex || ""}
                  value={options[examMcqState?.[clicked]?.clickedIndex] || ""}>
                  {typeof options === "object" &&
                    options?.length > 0 &&
                    options?.map((val, key) => {
                      const isCorrect = key === answerIndex;
                      const isSelected =
                        key === examMcqState?.[clicked]?.clickedIndex;

                      return (
                        <div
                          key={key}
                          className={`answer ${isSubjectMcq && isSelected ? "subject-mcq-selected" : ""}`}
                          onClick={() => {
                            setmcqSelectedOptions((prev) => ({
                              ...prev,
                              [indx]: val,
                            }));
                            setExamMcqState((prevState) => ({
                              ...prevState,
                              [clicked]: {
                                choosedoption: val,
                                clickedIndex: key,
                                isAnswered: true,
                              },
                            }));
                            handleAnswerSelection(
                              val,
                              key,
                              isCorrect,
                              data[clicked]?.question_type || "mcq",
                              data[clicked]?.category || "",
                              data[clicked]?.id || "",
                              data[clicked]?.meta_tags || {}
                            );
                          }}
                          style={{
                            border: !showBackbtn
                              ? examMcqState?.[clicked]?.isAnswered
                                ? isSelected
                                  ? "1px solid #00A575"
                                  : ((isPracticeLayout || isSubjectMcq) ? "1px solid var(--primaryBorderColor)" : "1px solid transparent")
                                : ((isPracticeLayout || isSubjectMcq) ? "1px solid var(--primaryBorderColor)" : "1px solid transparent")
                              : examMcqState?.[clicked]?.isAnswered
                              ? isSelected
                                ? isCorrect
                                  ? "1px solid #00A575"
                                  : "1px solid red"
                                : isCorrect
                                ? "1px solid #00A575"
                                : ((isPracticeLayout || isSubjectMcq) ? "1px solid var(--primaryBorderColor)" : "1px solid transparent")
                              : isCorrect
                              ? "1px solid #00A575"
                              : ((isPracticeLayout || isSubjectMcq) ? "1px solid var(--primaryBorderColor)" : "1px solid transparent"),
                          }}

                          // style={{
                          //   border: (() => {

                          //     if (examMcqPercentage) {
                          //       if (examMcqState?.[clicked]?.isAnswered) {
                          //         if (isSelected) return "1px solid #00A575";
                          //         return ((isPracticeLayout || isSubjectMcq) ? "1px solid var(--primaryBorderColor)" : "1px solid transparent");
                          //       }
                          //       return ((isPracticeLayout || isSubjectMcq) ? "1px solid var(--primaryBorderColor)" : "1px solid transparent");
                          //     }

                          //     if (examMcqState?.[clicked]?.isAnswered) {
                          //       if (isSelected) {
                          //         if (isCorrect) return "1px solid #00A575";
                          //         return "1px solid red";
                          //       } else {
                          //         if (isCorrect) return "1px solid #00A575";
                          //         return ((isPracticeLayout || isSubjectMcq) ? "1px solid var(--primaryBorderColor)" : "1px solid transparent");
                          //       }
                          //     }

                          //     if (showAnswer && isCorrect) {
                          //       return "1px solid #00A575";
                          //     }

                          //     return ((isPracticeLayout || isSubjectMcq) ? "1px solid var(--primaryBorderColor)" : "1px solid transparent");
                          //   })(),
                          // }}
                        >
                          <FormControlLabel
                            value={val || ""}
                            control={
                              <Radio
                                  {...((isPracticeLayout || isSubjectMcq) ? {
                                    icon: <span className="mcq-practice-letter">{optKeys[key] || String.fromCharCode(65 + key)}</span>,
                                    checkedIcon: <span className="mcq-practice-letter is-selected">{optKeys[key] || String.fromCharCode(65 + key)}</span>,
                                  } : {})}
                                sx={{
                                  "&.Mui-checked": { color: "#00A575" },
                                  color: "var(--mcqAnswerRadioButtonColor)",
                                }}
                              />
                            }
                            label={val || ""}
                            className="radio-button"
                          />
                        </div>
                      );
                    })}
                </RadioGroup>
              </FormControl>
            </div>
          ) : (
            clicked === indx && (
              <div
                className={
                  showAnswer
                    ? "descriptive-container disabled"
                    : "descriptive-container"
                }>
                {isDescriptiveQuestion && <div className="subject-descriptive-editor-label"><label htmlFor={`descriptive-answer-${indx}`}>Your answer</label><span>{showAnswer ? "Review mode" : "Explain in your own words"}</span></div>}
                <textarea
                  ref={isDescriptiveQuestion ? descriptiveAnswerRef : undefined}
                  id={`descriptive-answer-${indx}`}
                  aria-labelledby={isDescriptiveQuestion ? `mcq-question-${indx}` : undefined}
                  disabled={showAnswer}
                  placeholder="Type your answer here..."
                  className="descriptive-textarea"
                  rows={isDescriptiveQuestion ? 3 : 6}
                  value={getDescriptiveAnswer()}
                  onChange={(e) => {
                    const qid = data[clicked]?.id;
                    setResult((prevResults) => {
                      const arr = Array.isArray(prevResults?.result)
                        ? prevResults.result
                        : prevResults;
                      const updated = [...arr];
                      const index = updated.findIndex((r) => r.q_id === qid);
                      const entry = {
                        question_no: clicked + 1,
                        question: data[clicked]?.question || "",
                        user_answer: e.target.value,
                        question_type:
                          data[clicked]?.question_type || "textbasedevaluation",
                        category: data[clicked]?.category || "",
                        q_id: qid,
                      };
                      if (index !== -1) {
                        updated[index] = entry;
                      } else {
                        updated.push(entry);
                      }
                      if (Array.isArray(prevResults?.result)) {
                        return { ...prevResults, result: updated };
                      } else {
                        return updated;
                      }
                    });
                    setForceUpdate((prev) => prev + 1);
                  }}></textarea>
                {isDescriptiveQuestion && <div className="subject-descriptive-editor-meta"><span>{answerWordCount} {answerWordCount === 1 ? "word" : "words"}</span><span>{showAnswer ? "Submitted answer" : "Review your answer before submitting"}</span></div>}
                {isDescriptiveQuestion && <div ref={examActionsRef} className="subject-exam-inline-actions" />}
              </div>
            )
          )}
          {isSubjectMcq && <div ref={examActionsRef} className="subject-exam-inline-actions" />}
          {(pageType === "mcq" ||
            ((pageType === "active_recall_mcq" ||
              pageType === "adaptive_learning_mcq") &&
              showAnswer)) &&
            (isAnswered[clicked] || showAnswer) && (
              <div className="mcq-explanation-container d-flex-col">
                <p className="mcq-explanation-title">Explanation </p>
                <span className="mcq-explanation-content">
                  <Typewriter text={val?.explanation} durationMs={3000} />
                </span>
              </div>
            )}

          {pageType === "exam" &&
            (() => {
              const currentQid = data[clicked]?.id;
              const matchedResult = getResultByQid(currentQid);
              const feedbackSections = getFeedbackSections(matchedResult.evaluation);
              const feedbackStatus = feedbackSections.find((section) => section.title === "Status");
              const statusText = (feedbackStatus?.text || "").replace(/[*_]/g, "").trim().toLowerCase();
              const statusTone = /^(wrong|incorrect)\b/.test(statusText) ? "needs-work" : /^partial\w*\b/.test(statusText) ? "partial" : /^correct\b/.test(statusText) ? "correct" : "neutral";

              return (
                <>
                  {matchedResult?.correct_answer &&
                    matchedResult?.score === 0 && (
                      <div className="mcq-correct-answer-container d-flex-col">
                        <p className="mcq-explanation-title">Correct Answer </p>
                        <span className="mcq-explanation-content">
                          <Typewriter
                            text={matchedResult.correct_answer}
                            enableTypewriter={false}
                          />
                        </span>
                      </div>
                    )}
                  {matchedResult.evaluation &&
                  showAnswer &&
                  matchedResult?.user_answer?.trim() ? (
                    isDescriptiveQuestion ? (
                      <section className="subject-feedback" aria-label="Answer evaluation">
                        <header className="subject-feedback-header">
                          <div><span className="subject-feedback-eyebrow">ANSWER REVIEW</span><h3>Evaluation &amp; feedback</h3></div>
                          {feedbackStatus && <div className={`subject-feedback-status is-${statusTone}`}><Typewriter text={feedbackStatus.text} enableTypewriter={false} /></div>}
                        </header>
                        <div className="subject-feedback-grid">
                          {feedbackSections.filter((section) => section.title !== "Status").map((section, index) => (
                            <section key={`${section.title}-${index}`} className={`subject-feedback-card ${{ "Assessment Rationale": "is-rationale", "Your Strengths": "is-strengths", "Areas for Improvement": "is-improvements", "Guidance for a Perfect Answer": "is-guidance" }[section.title] || ""}`}>
                              <h4><span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>{section.title}</h4>
                              <div className="subject-feedback-copy"><Typewriter text={section.text} enableTypewriter={false} /></div>
                            </section>
                          ))}
                        </div>
                      </section>
                    ) : (
                      <div className="mcq-explanation-box d-flex-col">
                        <p className="mcq-explanation-title">Evaluation</p>
                        <div className="mcq-explanation-content"><Typewriter text={matchedResult.evaluation} enableTypewriter={false} /></div>
                      </div>
                    )
                  ) : (
                    <>
                      {showAnswer &&
                        val.question_type === "textbasedevaluation" && (
                          <div className="mcq-explanation-box d-flex-col">
                            <p className="mcq-explanation-title yutyu">
                              Evaluation
                            </p>
                            <div className="not-attempted-text">
                              {String(getDescriptiveAnswer() || "").trim() ? "Evaluation is not available for this answer yet." : "No answer was submitted for this question."}
                            </div>
                          </div>
                        )}
                    </>
                  )}
                </>
              );
            })()}
          <div
            ref={messagesEndRef}
            className="mcq-explanation-bottom-scroll-container"
          />
        </div>
      ) : (
        ""
      );
    })
  ) : (
    <div className="no-mcq-body-text-wrapper">
      <div className="no-mcq-body-text"></div>
    </div>
  );
};

export default McqQuestion;
