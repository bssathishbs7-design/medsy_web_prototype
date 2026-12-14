"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import PrevIcon from "../../public/assests/svg/prevMcqBtnIcon.svg";
import NextIcon from "../../public/assests/svg/nextMcqBtnIcon.svg";
import Image from "next/image";
import "../styles/scss/components/mcqPrevNext.scss";

import {
  getExamMcqResult,
  onTimeMcqCompletion,
  onTimeMcqSubmission,
  submitActiveRecallTest,
  submitAdaptiveLearningTest,
  submitExamMcqTest,
  submitExamTest,
} from "../helper/apicalls/common/mcqTest";

import { usePathname } from "next/navigation";
import Cookies from "js-cookie";
import dynamic from "next/dynamic";

const SaveSuccessPopUp = dynamic(() => import("./saveSuccessPopUp"), {
  ssr: false,
});

const Loader = dynamic(() => import("../loading"), {
  ssr: false,
});

const ConfirmExamSubmitPopup = dynamic(
  () => import("./confirmExamSubmitPopup"),
  { ssr: false }
);

const McqPrevNext = ({
  inlineActionsTarget = null,
  setonTimeMcqsClicked,
  onTimeMcqsClicked,
  setcolor,
  onTimeMcqsData,
  mcqSelectedOptions,
  validateMcq,
  onTimeMcqTotalMarks,
  settimeSpendForEachMcq,
  timeSpendForEachMcq,
  isMcqRetake,
  currentlayer,
  pageId,
  setonTimeMcqCompletionData,
  setisMcqRetake,
  getCompletionStatus,
  result,
  setResult,
  examMcqPercentage,
  setexamMcqPercentage,
  isExamMcqCompleted,
  setIsExamMcqCompleted,
  isExamDescriptive,
  setIsExamDescriptive,
  componentPageType,
  showAnswer,
  setIsAdaptiveSubmitted,
  pageContentId,
  setSaved,
  setIsMcqCompletionPopupOpen,
  setShowAnswer,
  // isAdaptiveLearningAvailable,
  setIsAdaptiveLearningAvailable,
  fullScreenRef,
}) => {
  const [isSubmitted, setisSubmitted] = useState(false);
  const [isExamDescriptiveSubmitted, setisExamDescriptiveSubmitted] =
    useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const path = usePathname();
  const pathnames = path.split("/").filter((val) => val != "");
  const token = Cookies.get("token");
  // const [isSaved, setSaved] = useState(false);
  const [showConfirmExamPopup, setShowConfirmExamPopup] = useState(false);
  const [showConfirmMcqPopup, setShowConfirmMcqPopup] = useState(false);

  // console.log(currentlayer);

  const layer_page =
    currentlayer == "layer3"
      ? "layer3_page"
      : currentlayer == "layer2"
      ? "layer2_page"
      : currentlayer == "layer1"
      ? "layer1_page"
      : "subject_page";

  // console.log(layer_page);

  const onTimeMcqSubmit = async () => {
    setisMcqRetake(false);

    const transformedData = result.map(({ q_id, user_answer, mark }) => ({
      q_id: q_id,
      user_answer: user_answer,
      score: mark,
    }));
    const submissionData = {
      // score: onTimeMcqTotalMarks,
      // total_questions: onTimeMcqsData?.length,
      // attempt_questions:
      //   mcqSelectedOptions && Object.values(mcqSelectedOptions).length,
      completed: true,
      [layer_page]: pageId,
      attempted_data: transformedData,
      types: componentPageType,
    };
    if (!isMcqRetake) {
      try {
        const data = await onTimeMcqSubmission(
          submissionData,
          currentlayer,
          pathnames[pathnames?.length - 1],
          token
        );
        if (componentPageType == "adaptive_learning_mcq") {
          setIsAdaptiveSubmitted(true);
        } else {
          setIsExamMcqCompleted(true);
        }
        const isAdaptive = await data.json();
        if (
          (componentPageType === "mcq" || componentPageType === "exam") &&
          !isMcqRetake &&
          isAdaptive?.is_adaptive
        ) {
          setIsMcqCompletionPopupOpen(true);
        } else {
          setSaved(true);
        }

        componentPageType === "mcq" && onTimeMcqCompletionStatus();
        getCompletionStatus();
      } catch (error) {
        console.log(error);
      }
    } else {
      if (componentPageType == "adaptive_learning_mcq") {
        setIsAdaptiveSubmitted(true);
      } else {
        setIsExamMcqCompleted(true);
      }
      componentPageType === "mcq" && onTimeMcqCompletionStatus();
    }
  };

  const calculatePercentage = (result) => {
    const totalQuestions = result.length;
    const totalMarks = result.reduce((acc, item) => acc + item.mark, 0);
    const percentage = (totalMarks / totalQuestions) * 100;
    return percentage.toFixed(2);
  };

  const submitExamMcq = async () => {
    setIsLoading(true);
    const percentage = calculatePercentage(result);
    setexamMcqPercentage(percentage);
    const submissionData = {
      page: pageId,
      layer: currentlayer,
      key: pathnames[pathnames?.length - 1],
      result: result,
      total_mark: parseInt(percentage),
    };

    try {
      await submitExamMcqTest(token, submissionData);
      const res = await getExamMcqResult(pageId, currentlayer, token);
      setIsExamMcqCompleted(true);
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  const submitExam = async () => {
    setIsLoading(true);
    setisMcqRetake(false);
    const segregatedResults = {
      mcq: result?.filter((item) => item?.question_type === "mcq"),
      textbasedevaluation: result?.filter(
        (item) => item?.question_type === "textbasedevaluation"
      ),
    };
    const submissionData = {
      page: pageId,
      layer: currentlayer,
      key: pathnames[pathnames?.length - 1],
      result_mcq: segregatedResults?.mcq,
      result_questions: segregatedResults?.textbasedevaluation,
      question_count: onTimeMcqsData?.length,
    };
    const transformedData = result.map(
      ({ question_no, user_answer, mark }) => ({
        question_no,
        answer: user_answer,
        mark,
      })
    );

    const transformedDataExam = result?.map(({ q_id, user_answer, mark }) => ({
      q_id: q_id,
      user_answer: user_answer,
      score: mark,
    }));
    const data = {
      result: transformedDataExam,
    };
    const submissionDataExam = {
      // score: onTimeMcqTotalMarks,
      // total_questions: onTimeMcqsData?.length,
      // attempt_questions:
      //   mcqSelectedOptions && Object.values(mcqSelectedOptions).length,
      completed: true,
      [layer_page]: pageId,
      attempted_data: transformedDataExam,
      types: componentPageType,
    };
    try {
      if (componentPageType === "exam") {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 5 * 60 * 1000);
        let newData;
        try {
          newData = await onTimeMcqSubmission(
            submissionDataExam,
            currentlayer,
            pathnames[pathnames?.length - 1],
            token,
            { signal: controller.signal }
          );
        } catch (error) {
          if (error.name === "AbortError") {
            console.log("Request timed out after 5 minutes");
            setIsLoading(false);
            setIsExamMcqCompleted(false);
            return;
          }
          throw error;
        } finally {
          clearTimeout(timeout);
        }
        const isAdaptive = await newData.json();
        if (
          (componentPageType === "mcq" || componentPageType === "exam") &&
          !isMcqRetake &&
          isAdaptive?.is_adaptive
        ) {
          setIsMcqCompletionPopupOpen(true);
        } else {
          setSaved(true);
        }

        const response = await getExamMcqResult(
          pageId,
          currentlayer,
          pathnames[pathnames?.length - 1],
          token
        );
        const result = await response.json();
        if (componentPageType === "exam" && !result) {
          setIsExamMcqCompleted(false);
        }
        if (result[0]?.percentage) {
          setIsExamMcqCompleted(true);
          setexamMcqPercentage(result[0]?.percentage);
          setResult(result);
        }
      } else if (componentPageType === "active_recall_mcq") {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 5 * 60 * 1000);
        let res;
        try {
          res = await submitActiveRecallTest(
            pageContentId,
            onTimeMcqsData?.length,
            token,
            data,
            { signal: controller.signal }
          );
        } catch (error) {
          if (error.name === "AbortError") {
            console.log("Request timed out after 5 minutes");
            setIsLoading(false);
            setIsExamMcqCompleted(false);
            return;
          }
          throw error;
        } finally {
          clearTimeout(timeout);
        }
        const mark = await res.json();
        setexamMcqPercentage(mark?.mark);
      } else if (componentPageType === "adaptive_learning_mcq") {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 5 * 60 * 1000);
        let res;
        try {
          res = await submitAdaptiveLearningTest(
            pageContentId,
            onTimeMcqsData?.length,
            token,
            data,
            { signal: controller.signal }
          );
        } catch (error) {
          if (error.name === "AbortError") {
            console.log("Request timed out after 5 minutes");
            setIsLoading(false);
            setIsExamMcqCompleted(false);
            return;
          }
          throw error;
        } finally {
          clearTimeout(timeout);
        }
        const mark = await res.json();
        setexamMcqPercentage(mark?.mark);
      }
      // if (
      //   (componentPageType === "mcq" || componentPageType === "exam") &&
      //   !isMcqRetake &&
      //   isAdaptiveLearningAvailable
      // ) {
      //   setIsMcqCompletionPopupOpen(true);
      // } else {
      //   setSaved(true);
      // }
      await getCompletionStatus();
      setIsExamMcqCompleted(true);
      setShowAnswer(false);
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
      setIsExamMcqCompleted(true);
    }
  };

  const submitAllExam = async () => {
    setIsLoading(true);
    const submissionData = {
      page: pageId,
      layer: currentlayer,
      key: pathnames[pathnames?.length - 1],
      completed: true,
    };

    try {
      const res = await submitExamTest(token, submissionData);
      const mark = await res.json();
      setexamMcqPercentage(mark?.mark);
      setIsExamMcqCompleted(true);
      const response = await getExamMcqResult(
        pageId,
        currentlayer,
        pathnames[pathnames?.length - 1],
        token
      );
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  const onTimeMcqCompletionStatus = async () => {
    if (pageId) {
      try {
        const res = await onTimeMcqCompletion(
          currentlayer,
          pathnames[pathnames?.length - 1],
          pageId,
          token
        );
        const data = await res.json();
        setonTimeMcqCompletionData(data);
        // setisOnTimeValidationCompleted(true);
      } catch (error) {
        console.log(error);
      }
    }
  };

  const navigationControls = (
        <div className="mcq-prev-next-container d-flex-jb">
          {/* {isSaved && (
            <SaveSuccessPopUp
              setopen={setSaved}
              open={isSaved}
              submitted={"Submitted"}
            />
          )} */}
          <div
            className={`mcq-prev-next-container-prev-btn d-flex-al gap-8 cursor-ptr ${
              onTimeMcqsClicked == 0 && "disabled"
            }`}
            onClick={() => {
              setonTimeMcqsClicked((prev) => prev - 1);
              setcolor((prev) => prev - 1);
            }}>
            <Image src={PrevIcon} alt="alt" width={16} height={16} />
            <button className="cursor-ptr">Previous</button>
          </div>
          <div className="d-flex gap-8">
            <div
              className={`mcq-prev-next-container-next-btn d-flex-al gap-8 cursor-ptr d-flex-al
  ${onTimeMcqsClicked === onTimeMcqsData?.length - 1 ? "disabled" : ""}
`}
              onClick={() => {
                setonTimeMcqsClicked((prev) => prev + 1);
                setcolor((prev) => prev + 1);
              }}>
              <Image src={NextIcon} alt="alt" width={16} height={16} />
              <button className="cursor-ptr">Next</button>
            </div>

            {!isExamDescriptive &&
              !showAnswer &&
              result.length > 0 &&
              componentPageType === "mcq" &&
              Object.values(mcqSelectedOptions).length > 0 && (
                <div
                  className={`mcq-prev-next-container-next-btn cursor-ptr d-flex-al
               ${isSubmitted && "disabled"}`}>
                  <button
                    onClick={() => {
                      setShowConfirmMcqPopup(true);
                    }}
                    className="cursor-ptr">
                    Submit
                  </button>
                </div>
              )}
            {/* {((result &&
            !examMcqPercentage &&
            !showAnswer &&
            Object.values(mcqSelectedOptions)?.length ===
              onTimeMcqsData?.length &&
            componentPageType === "exam") ||
            (isExamDescriptive &&
              result?.[onTimeMcqsClicked]?.answer?.length > 10)) && (
            <div
              className={`mcq-prev-next-container-next-btn cursor-ptr d-flex-al ${
                isSubmitted && "disabled"
              }`}
            >
              <button
                onClick={() => {
                  // if (isExamDescriptive) {
                  submitExam();
                  // } else {
                  //   submitExamMcq();
                  // }
                }}
                className="cursor-ptr"
              >
                Save
              </button>
            </div>
          )} */}

            {!showAnswer &&
              (isExamDescriptive
                ? isExamDescriptive
                : Object.values(mcqSelectedOptions)?.length > 0) &&
              !isExamMcqCompleted &&
              (componentPageType === "exam" ||
                componentPageType === "active_recall_mcq" ||
                componentPageType === "adaptive_learning_mcq") && (
                <div
                  className={`mcq-prev-next-container-next-btn cursor-ptr d-flex-al
       ${isSubmitted && "disabled"}`}>
                  <button
                    onClick={() => {
                      setShowConfirmExamPopup(true);
                    }}
                    className="cursor-ptr">
                    {componentPageType === "exam" ? "Submit Exam" : "Submit"}
                  </button>
                </div>
              )}
          </div>
        </div>
  );

  return (
    <>
      {(!isExamMcqCompleted || isMcqRetake) && (
        inlineActionsTarget ? createPortal(navigationControls, inlineActionsTarget) : navigationControls
      )}
      {isLoading && <Loader />}
      {showConfirmExamPopup && (
        <ConfirmExamSubmitPopup
          appearance={inlineActionsTarget ? "subject" : undefined}
          message={inlineActionsTarget ? "Submit your exam?" : undefined}
          cancelLabel={inlineActionsTarget ? "Keep reviewing" : undefined}
          confirmLabel={inlineActionsTarget ? "Submit exam" : undefined}
          open={showConfirmExamPopup}
          setOpen={setShowConfirmExamPopup}
          onConfirm={submitExam}
          fullScreenRef={fullScreenRef}
        />
      )}
      {showConfirmMcqPopup && (
        <ConfirmExamSubmitPopup
          open={showConfirmMcqPopup}
          setOpen={setShowConfirmMcqPopup}
          onConfirm={onTimeMcqSubmit}
          fullScreenRef={fullScreenRef}
        />
      )}
    </>
  );
};

export default McqPrevNext;
