"use client";

import dynamic from "next/dynamic";
import React, { useEffect, useState } from "react";
import QuestionProgressHeader from "../UpdateUI/learn-and-practice/jsx/QuestionProgressHeader";

const McqQuestion = dynamic(() => import("./mcqQuestion"), { ssr: false });
const McqHeader = dynamic(() => import("./mcqHeader"), { ssr: false });
const Loader = dynamic(() => import("../loading"), { ssr: false });
const SubscriptionPopup = dynamic(() => import("./subscriptionPopup"), {
  ssr: false,
});

const Doughnut = dynamic(
  () => import("react-chartjs-2").then((mod) => mod.Doughnut),
  {
    ssr: false,
  }
);

import {
  Chart as chartjs,
  ArcElement,
  LinearScale,
  CategoryScale,
  Legend,
  Title,
  Tooltip,
} from "chart.js";

import "../styles/scss/components/mcqTest.scss";
import "../UpdateUI/learn-and-practice/css/start-practice-player.css";
import getOnTimeMcqData, {
  getActiveRecallResult,
  getAdaptiveLearningResult,
  getExamMcqResult,
  getMcqAnswer,
  getOnTimeMcqGenerateData,
  onTimeMcqCompletion,
} from "../helper/apicalls/common/mcqTest";
import { usePathname } from "next/navigation";
import TimeSpendApi from "../helper/apicalls/common/timeSpend";
import StudyTimeApi from "../helper/apicalls/common/studyTime";
import Cookies from "js-cookie";
import { isTokenValid } from "../commonFunction/commonFunction";

const McqTest = ({
  examActionsRef,
  currentlayer,
  mcqId,
  setonTimeMcqsData,
  onTimeMcqsClicked,
  setmcqSelectedOptions,
  onTimeMcqTotalMarks,
  setonTimeMcqTotalMarks,
  isOnTimeValidationCompleted,
  setisOnTimeValidationCompleted,
  pageType,
  pageId,
  settimeSpendForEachMcq,
  timeSpendForEachMcq,
  mcqSelectedOptions,
  onTimeMcqCompletionData,
  setonTimeMcqCompletionData,
  setisMcqRetake,
  isMcqRetake,
  componentsPermissionData,
  componentCompletionStatus,
  pageName,
  result,
  setResult,
  examMcqPercentage,
  isExamMcqCompleted,
  setIsExamMcqCompleted,
  setonTimeMcqsClicked,
  setcolor,
  isExamDescriptive,
  setIsExamDescriptive,
  setexamMcqPercentage,
  setShowAnswer,
  showAnswer,
  isAdaptiveSubmitted,
  setExamDataLength,
  setPageContentId,
  fullScreenRef,
}) => {
  chartjs.register(
    ArcElement,
    LinearScale,
    CategoryScale,
    Legend,
    Title,
    Tooltip
  );
  const pathname = usePathname();

  const currpath = pathname.split("/").filter((v) => v != "");
  const [newdata, setnewdata] = useState([]);
  const [isLoading, setisLoading] = useState(false);
  const [totalMarks, settotalMarks] = useState(0);
  const [isReattemptCompleted, setIsReattemptCompleted] = useState(false);
  const [examMcqState, setExamMcqState] = useState({
    choosedoptionExam: {},
    clickedIndexExam: {},
    isAnsweredExam: {},
  });
  const token = Cookies.get("token");
  const course = Cookies.get("course");
  const [subscriptionOpen, setsubscriptionOpen] = useState(false);
  const [showBackbtn, setShowBackbtn] = useState(false);
  const [attendedMcqs, setAttendedMcqs] = useState([]);
  const pathnames = pathname?.split("/").filter((val) => val != "");

  useEffect(() => {
    onTimeMcqCompletionData?.length > 0 &&
      settotalMarks(
        Math.round(
          (onTimeMcqCompletionData[0]?.scored /
            onTimeMcqCompletionData[0]?.totalscore) *
            100
        )
      );
  }, [newdata, onTimeMcqCompletionData]);

  let percentage = 0;

  if (examMcqPercentage !== undefined) {
    percentage = parseInt(examMcqPercentage);
  } else {
    percentage = totalMarks;
  }

  const data = {
    datasets: [
      {
        data: [percentage, 100 - percentage],
        backgroundColor: ["#00A575", "#DBE4E6"],
        borderWidth: 0,
        circumference: 230,
        rotation: 245,
      },
    ],
  };

  const config = {
    type: "doughnut",
    data: data,
    options: {
      cutout: "95%",
      responsive: true,
      maintainAspectRatio: false,
      AspectRatio: 0.3,
      radius: "80%",
    },
  };

  const getOnTimeGenerateMcq = async () => {
    setisLoading(true);

    if (pageType == "mcq") {
      try {
        const res = await getOnTimeMcqGenerateData(
          currentlayer,
          currpath[currpath?.length - 1],
          "ontimeMCQ",
          token
        );
        const data = await res.json();
        setonTimeMcqsData(data && data);
        setnewdata(data && data);
        setonTimeMcqsClicked(0);
        setonTimeMcqTotalMarks(0);
        setmcqSelectedOptions({});
        setcolor(0);
        setisMcqRetake(true);
        setIsReattemptCompleted(true);
        setmcqSelectedOptions([]);
      } catch (error) {
        console.log(error);
      }
    }

    setisLoading(false);
  };

  const getdata = async (course, currentlayer, id, pageId, pageType, token) => {
    setisLoading(true);
    setIsExamDescriptive(false);
    setIsExamMcqCompleted(false);
    setShowBackbtn(false);
    setShowAnswer(false);
    setResult([]);
    setnewdata([]);
    setonTimeMcqsData([]);
    setExamMcqState({
      choosedoptionExam: {},
      clickedIndexExam: {},
      isAnsweredExam: {},
    });
    if (
      pageType === "exam" ||
      pageType === "active_recall_mcq" ||
      pageType == "adaptive_learning_mcq" ||
      pageType === "mcq"
    ) {
      try {
        const res = await getOnTimeMcqData(
          course,
          currentlayer,
          id,
          pageId,
          pageType,
          token
        );
        const data = await res.json();

        if (Array.isArray(data) && data.length > 0) {
          if (pageType === "mcq") {
            const answer = await getMcqAnswer(
              currentlayer,
              currpath[currpath?.length - 1],
              pageId,
              token
            );
            const answerData = await answer.json();
            setResult(answerData);
            if (answerData?.length > 0) {
              setIsExamMcqCompleted(true);
            }
          }
          if (pageType === "exam") {
            setonTimeMcqsData(data[0]?.questions);
            setnewdata(data[0]?.questions);
            const hasTextBasedEvaluation = data[0]?.questions?.some(
              (question) => question.question_type === "textbasedevaluation"
            );
            setIsExamDescriptive(hasTextBasedEvaluation);
            const response = await getExamMcqResult(
              pageId,
              currentlayer,
              pathnames[pathnames?.length - 1],
              token
            );
            const result = await response.json();
            if (pageType === "exam" && !result) {
              setIsExamMcqCompleted(false);
            }
            if (result[0]?.percentage >= 0) {
              setIsExamMcqCompleted(true);
              setexamMcqPercentage(result[0]?.percentage || 0);
              setResult(result[0]?.questions);
            }
          } else if (pageType == "adaptive_learning_mcq") {
            const response = await getAdaptiveLearningResult(
              data[0]?.id,
              token
            );
            const result = await response.json();
            if (result?.mark === 0 || result?.mark) {
              setIsExamMcqCompleted(true);
              setexamMcqPercentage(result?.mark || 0);
              setResult(result?.result);
            } else {
              setIsExamMcqCompleted(false);
            }
            setonTimeMcqsData(data[0]?.mcq);
            setnewdata(data[0]?.mcq);
            setPageContentId(data[0]?.id);
          } else if (pageType == "active_recall_mcq") {
            const response = await getActiveRecallResult(data[0]?.id, token);
            const result = await response.json();
            if (
              result?.total_mark === 0 ||
              result?.total_mark ||
              result?.mark === 0 ||
              result?.mark
            ) {
              setIsExamMcqCompleted(true);
              setexamMcqPercentage(result?.mark || 0);
              setResult(result?.result);
            }
            setonTimeMcqsData(data[0]?.mcq);
            setnewdata(data[0]?.mcq);
            setPageContentId(data[0]?.id);
          } else {
            setonTimeMcqsData(data[0]?.questions);
            setnewdata(data[0]?.questions);
          }
          timeSpendDataGeneration(data[0]?.questions);
        }
      } catch (error) {
        console.log(error);
      } finally {
        setisLoading(false);
      }
    }

    setisLoading(false);
  };

  const timeSpendDataGeneration = (data) => {
    data?.map((val, key) =>
      settimeSpendForEachMcq((prev) => [
        ...prev,
        {
          id: key,
          timespend: 0,
          completed: false,
        },
      ])
    );
  };

  // useEffect(() => {
  //   // currentlayer &&
  //   //   currpath[currpath?.length - 1] &&
  //   //   pageId &&

  //   const isHavePermission = componentsPermissionData?.some(
  //     (val) => val?.name == "Practice_Mcq"
  //   );

  //   // if (!isHavePermission) {
  //   //   setsubscriptionOpen(true);
  //   //   return;
  //   // }

  //   onTimeMcqCompletionData &&
  //     (pageType == "mcq" ||
  //       pageType == "adaptive_learning_mcq" ||
  //       pageType == "active_recall_mcq") &&
  //     setResult([]);
  //   getdata(
  //     course,
  //     currentlayer,
  //     currpath[currpath?.length - 1],
  //     pageId,
  //     pageType,
  //     token
  //   );
  // }, [onTimeMcqCompletionData]);

  useEffect(() => {
    const interval = setInterval(() => {
      TimeSpendApi(
        currpath[currpath?.length - 1],
        currentlayer,
        // mcqId && mcqId[0]?.id,
        token
      );
    }, 120000);

    return () => {
      clearInterval(interval);
    };
  }, []);
  useEffect(() => {
    const studytimefunc = setInterval(() => {
      try {
        isTokenValid(token) && token && StudyTimeApi(token);
      } catch (err) {
        console.log(err);
      }
    }, 120000);
    return () => {
      clearInterval(studytimefunc);
    };
  }, []);

  const onTimeMcqCompletionStatus = async () => {
    try {
      const res = await onTimeMcqCompletion(
        currentlayer,
        currpath[currpath?.length - 1],
        pageId,
        token
      );
      const data = await res.json();
      setonTimeMcqCompletionData(data);
      // setisOnTimeValidationCompleted(true);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    pageType == "mcq" && onTimeMcqCompletionStatus();
    pageType == "exam" && setonTimeMcqCompletionData([]);
    setexamMcqPercentage(0);
  }, [pageId]);

  useEffect(() => {
    if (pageType === "mcq") {
      setResult([]);
      getdata(
        course,
        currentlayer,
        currpath[currpath?.length - 1],
        pageId,
        pageType,
        token
      );
    } else if (
      pageType === "exam" ||
      pageType === "adaptive_learning_mcq" ||
      pageType === "active_recall_mcq"
    ) {
      getdata(
        course,
        currentlayer,
        currpath[currpath?.length - 1],
        pageId,
        pageType,
        token
      );
    }
  }, [pageId, pageType]);

  const populateExamMcqStateFromResult = (resultData, newdata) => {
    let questions = [];
    if (Array.isArray(resultData)) {
      if (resultData.length > 0 && Array.isArray(resultData[0]?.questions)) {
        questions = resultData[0].questions;
      } else {
        questions = resultData;
      }
    }
    if (!questions || !Array.isArray(questions)) return;
    const newState = {};
    questions?.forEach((item) => {
      const questionIndex = newdata.findIndex((q) => q.id === item?.q_id);
      if (questionIndex === -1) return;

      const questionData = newdata[questionIndex];
      const options = questionData.options;
      const clickedOptionKey = item?.user_answer;
      let clickedIndex = 0;
      if (
        typeof clickedOptionKey === "string" &&
        clickedOptionKey.length === 1 &&
        /[A-Z]/.test(clickedOptionKey)
      ) {
        clickedIndex = clickedOptionKey.charCodeAt(0) - 65;
      }
      const correctKey = Object.keys(options).find(
        (key) =>
          options[key] === questionData.answer || key === questionData.answer
      );
      const isCorrect =
        options &&
        item.user_answer &&
        options[item.user_answer] ===
          (correctKey ? options[correctKey] : questionData.answer);

      newState[questionIndex] = {
        choosedoption: clickedOptionKey,
        clickedIndex: clickedIndex,
        isAnswered: true,
        isCorrect: isCorrect,
      };
    });
    setExamMcqState(newState);
  };

  const populateAdaptiveMcqStateFromResult = (result, newdata) => {
    const newState = {
      choosedoptionExam: {},
      clickedIndexExam: {},
      isAnsweredExam: {},
    };

    result.result.forEach((item) => {
      const zeroBasedIndex = item.question_no - 1;
      const questionData = newdata[zeroBasedIndex];
      const options = questionData.options;

      const clickedOptionKey = Object.keys(options).find(
        (key) => options[key] === item.user_answer
      );

      const clickedIndex = clickedOptionKey
        ? clickedOptionKey.charCodeAt(0) - 65
        : 0;

      newState[zeroBasedIndex] = {
        choosedoption: item.user_answer,
        clickedIndex: clickedIndex,
        isAnswered: true,
      };
    });

    setExamMcqState(newState);
  };

  const handleReattentClick = () => {
    setIsExamMcqCompleted(false);
    setonTimeMcqsClicked(0);
    setonTimeMcqTotalMarks(0);
    setmcqSelectedOptions({});
    setcolor(0);
    setisMcqRetake(true);
    setIsReattemptCompleted(true);
    setmcqSelectedOptions([]);
    setResult([]);
  };

  useEffect(() => {
    if (pageType === "mcq" && mcqSelectedOptions) {
      const attended = newdata.map((q, idx) => {
        if (q.options && typeof q.options === "object") {
          return !!mcqSelectedOptions[idx];
        } else {
          const arr = Array.isArray(result?.result) ? result.result : result;
          const found = arr?.find((r) => r.q_id === q.id);
          return found && found.user_answer && found.user_answer.trim() !== "";
        }
      });
      setAttendedMcqs(attended);
    } else if (
      (pageType === "exam" ||
        pageType === "adaptive_learning_mcq" ||
        pageType === "active_recall_mcq") &&
      result
    ) {
      const attended = newdata.map((q, idx) => {
        if (q.options && typeof q.options === "object") {
          if (Array.isArray(result)) {
            const arr = result[0]?.questions || [];
            return arr.some(
              (qq) => qq.question_no === idx + 1 && qq.user_answer
            );
          } else if (result.result) {
            return result.result.some(
              (qq) => qq.question_no === idx + 1 && qq.user_answer
            );
          }
          return false;
        } else {
          const arr = Array.isArray(result?.result) ? result.result : result;
          const found = arr?.find((r) => r.q_id === q.id);
          return found && found.user_answer && found.user_answer.trim() !== "";
        }
      });
      setAttendedMcqs(attended);
    }
  }, [mcqSelectedOptions, result, newdata, pageType]);

  useEffect(() => {
    setShowAnswer(false);
    setShowBackbtn(false);
    setIsExamMcqCompleted(false);
    setonTimeMcqsClicked(0);
    setcolor(0);
    setResult([]);
    setnewdata([]);
  }, [pageId]);

  const isSubjectExam = pageType === "exam" && !["layer1", "layer2", "layer3"].includes(currentlayer);
  const isDescriptiveWorkspace = !["layer1", "layer2", "layer3"].includes(currentlayer) && pageType === "exam" && isExamDescriptive && !isExamMcqCompleted && !isAdaptiveSubmitted && newdata.length > 0;
  const answerRows = Array.isArray(result?.[0]?.questions) ? result[0].questions : Array.isArray(result?.result) ? result.result : Array.isArray(result) ? result : [];
  const answeredQuestionIds = new Set(answerRows.filter((row) => String(row?.user_answer ?? "").trim()).map((row) => String(row.q_id)));
  const answeredCount = newdata.filter((question) => answeredQuestionIds.has(String(question.id))).length;
  const isLearnMcqWorkspace = currpath[1] === "learn"
    && (pageType === "mcq" || (isSubjectExam && !isExamDescriptive))
    && !isAdaptiveSubmitted && newdata.length > 0
    && (pageType === "mcq"
      ? (isMcqRetake || onTimeMcqCompletionData?.length === 0 || !isExamMcqCompleted)
      : !isExamMcqCompleted);

  return (
    <McqTextSize enabled={pageType === "mcq" || pageType === "active_recall_mcq"}>
    <div className={`d-flex-col gap-8 ${isDescriptiveWorkspace ? "subject-descriptive-workspace" : ""}`}>
      {(isDescriptiveWorkspace || isLearnMcqWorkspace) && (
        <QuestionProgressHeader
          eyebrow={isDescriptiveWorkspace ? "WRITE & REFLECT" : "READ & RECALL"}
          title={isDescriptiveWorkspace ? "Descriptive exam" : "MCQ"}
          description={isDescriptiveWorkspace ? "Read the question, organise your ideas, and explain your reasoning." : "Read each question and select the best answer."}
          answeredCount={answeredCount}
          totalCount={newdata.length}
          progressLabel={isDescriptiveWorkspace ? "answers started" : "questions answered"}
        />
      )}
      {isLoading && <Loader fullScreenRef={fullScreenRef} />}

      {subscriptionOpen && (
        <SubscriptionPopup
          subscriptionOpen={subscriptionOpen}
          setsubscriptionOpen={setsubscriptionOpen}
        />
      )}
      {/* <McqHeader pageType={pageType} pageName={pageName} /> */}
      <div className={`mcq-body-container ${isSubjectExam && isExamMcqCompleted ? "subject-exam-result" : ""}`}>
        {pageType === "mcq" ? (
          (isMcqRetake
            ? true
            : onTimeMcqCompletionData?.length === 0 || !isExamMcqCompleted) &&
          !isAdaptiveSubmitted && (
            <div className="mcq-body-left-container">
              <McqQuestion
                data={newdata}
                pageId={pageId}
                clicked={onTimeMcqsClicked}
                setnewdata={setnewdata}
                setmcqSelectedOptions={setmcqSelectedOptions}
                settotalMarks={setonTimeMcqTotalMarks}
                timeSpendForEachMcq={timeSpendForEachMcq}
                mcqSelectedOptions={mcqSelectedOptions}
                settimeSpendForEachMcq={settimeSpendForEachMcq}
                onTimeMcqCompletionStatus={onTimeMcqCompletionStatus}
                currentlayer={currentlayer}
                layerKey={currpath[currpath?.length - 1]}
                result={result}
                setResult={setResult}
                pageType={pageType}
                showAnswer={showAnswer}
                isExamMcqCompleted={isExamMcqCompleted}
                showBackbtn={showBackbtn}
                setShowBackbtn={setShowBackbtn}
                attendedMcqs={attendedMcqs}
                setShowAnswer={setShowAnswer}
                setIsExamMcqCompleted={setIsExamMcqCompleted}
                onTimeMcqCompletionData={onTimeMcqCompletionData}
              />
            </div>
          )
        ) : pageType !== "mcq" &&
          !isExamMcqCompleted &&
          !isAdaptiveSubmitted ? (
          <div className="mcq-body-left-container">
            <McqQuestion
              examActionsRef={examActionsRef}
              data={newdata}
              pageId={pageId}
              clicked={onTimeMcqsClicked}
              setnewdata={setnewdata}
              setmcqSelectedOptions={setmcqSelectedOptions}
              settotalMarks={setonTimeMcqTotalMarks}
              timeSpendForEachMcq={timeSpendForEachMcq}
              mcqSelectedOptions={mcqSelectedOptions}
              settimeSpendForEachMcq={settimeSpendForEachMcq}
              onTimeMcqCompletionStatus={onTimeMcqCompletionStatus}
              currentlayer={currentlayer}
              layerKey={currpath[currpath?.length - 1]}
              result={result}
              setResult={setResult}
              examMcqPercentage={examMcqPercentage}
              isExamMcqCompleted={isExamMcqCompleted}
              setIsExamMcqCompleted={setIsExamMcqCompleted}
              examMcqState={examMcqState}
              setExamMcqState={setExamMcqState}
              pageType={pageType}
              showAnswer={showAnswer}
              showBackbtn={showBackbtn}
              setShowBackbtn={setShowBackbtn}
              attendedMcqs={attendedMcqs}
              setShowAnswer={setShowAnswer}
              onTimeMcqCompletionData={onTimeMcqCompletionData}
            />
          </div>
        ) : (
          <>
            {!isSubjectExam && <Doughnut
              className="mcq-donet-chart"
              data={config.data}
              options={config.options}
            />}
            <div className="mcq-score-container d-flex-col">
              {isSubjectExam && <><span className="subject-result-eyebrow">EXAM RESULT</span><h2>Review your performance</h2><p>Explore your answers and feedback to plan your next steps.</p></>}
              {isSubjectExam ? (
                <div className="subject-result-gauge" role="img" aria-label={`Your score: ${parseInt(examMcqPercentage)} percent`}>
                  <Doughnut
                    data={{ ...config.data, datasets: config.data.datasets.map((dataset) => ({ ...dataset, circumference: 240, rotation: 240, borderRadius: 8 })) }}
                    options={{ ...config.options, cutout: "88%", radius: "94%", plugins: { legend: { display: false }, tooltip: { enabled: false } }, events: [] }}
                    aria-hidden="true"
                  />
                  <div className="subject-result-gauge-value">
                    <span className="mcq-your-score-text">Your score</span>
                    <span className="mcq-your-mark-text">{parseInt(examMcqPercentage)}<small>%</small></span>
                    <span className="subject-result-gauge-caption">out of 100%</span>
                  </div>
                </div>
              ) : (
                <><span className="mcq-your-score-text">Your Score</span><span className="mcq-your-mark-text">{parseInt(examMcqPercentage)} %</span></>
              )}
              <button
                className="mcq-retake-btn cursor-ptr"
                onClick={() => {
                  setShowAnswer(true);
                  setShowBackbtn(true);
                  setIsExamMcqCompleted(false);
                  setonTimeMcqsClicked(0);
                  setcolor(0);
                  if (
                    pageType === "exam" ||
                    pageType === "adaptive_learning_mcq" ||
                    pageType === "active_recall_mcq"
                  ) {
                    populateExamMcqStateFromResult(result, newdata);
                  } else {
                    populateAdaptiveMcqStateFromResult(result, newdata);
                  }
                  // setisMcqRetake(true);
                }}>
                {isSubjectExam ? "Review answers" : "Show Answer"}
              </button>
            </div>
          </>
        )}

        {/* <div className='mcq-body-right-container'>
          <McqQuestionList data={newdata} setonTimeMcqsClicked={setclicked} />
        </div> */}
        {pageType === "mcq" && (isMcqRetake ? false : isExamMcqCompleted) && (
          <>
            <Doughnut
              className="mcq-donet-chart"
              data={config.data}
              options={config.options}
            />
            <div className="mcq-score-container d-flex-col">
              <span className="mcq-your-score-text ">Your Score</span>
              <span className="mcq-your-mark-text ">{totalMarks} % </span>
              {/* <button
                className="mcq-retake-btn cursor-ptr"
                onClick={() => {
                  setIsExamMcqCompleted(false);
                  getOnTimeGenerateMcq();
                }}>
                New Set
              </button> */}

              <button
                className="mcq-retake-btn cursor-ptr"
                onClick={handleReattentClick}>
                Reattempt
              </button>

              <button
                className="mcq-retake-btn cursor-ptr"
                onClick={() => {
                  setShowAnswer(true);
                  setShowBackbtn(true);
                  setonTimeMcqsClicked(0);
                  setcolor(0);
                  setIsExamMcqCompleted(false);
                }}>
                Show Answer
              </button>
            </div>
          </>
        )}
        {/* {isExamMcqCompleted && (
          <>
            <Doughnut
              className='mcq-donet-chart'
              data={config.data}
              options={config.options}
            />
            <div className='mcq-score-container d-flex-col'>
              <span className='mcq-your-score-text '>Your Score</span>
              <span className='mcq-your-mark-text '>
                {examMcqPercentage} %{" "}
              </span>
              <button
                className='mcq-retake-btn cursor-ptr'
                onClick={() => {
                  getOnTimeGenerateMcq();
                }}
              >
                Show Answer
              </button>
            </div>
          </>
        )} */}
      </div>
    </div>
    </McqTextSize>
  );
};

export default McqTest;



/** Apply the lesson's saved text-size preference to practice MCQs.
 * @param {{enabled: boolean, children: React.ReactNode}} props
 */
function McqTextSize({ enabled, children }) {
  const [size, setSize] = useState(0);
  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem("medsy-lesson-text-size"));
      if (Number.isInteger(saved) && saved >= -1 && saved <= 3) setSize(Math.min(saved, 2));
    } catch { /* Storage is optional. */ }
  }, []);

  function changeSize(next) {
    setSize(next);
    try { localStorage.setItem("medsy-lesson-text-size", String(next)); } catch { /* Session-only preference. */ }
  }

  if (!enabled) return children;
  return (
    <div className="mcq-text-size" data-text-size={size}>
      <div className="mcq-text-size-controls" role="group" aria-label="MCQ text size">
        <button type="button" disabled={size === -1} onClick={() => changeSize(size - 1)} aria-label="Decrease MCQ text size">A−</button>
        <span aria-live="polite">{["Small", "Standard", "Large", "Larger"][size + 1]}</span>
        <button type="button" disabled={size === 2} onClick={() => changeSize(size + 1)} aria-label="Increase MCQ text size">A+</button>
      </div>
      {children}
    </div>
  );
}
