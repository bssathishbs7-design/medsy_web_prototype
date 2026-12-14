"use client";

import React, { useEffect, useState, useRef } from "react";
import dynamic from "next/dynamic";
import Cookies from "js-cookie";
import { usePathname } from "next/navigation";
import { chatHistory } from "../helper/apicalls/common/lessonNotes";

import CommonMarkDownRenderer from "./commonMarkDownRenderer";
import McqTest from "./mcqTest";
import VerticalCards from "./verticalCards";
import TestSeriesMainPage from "./testSeriesMainPage";
import RelatedVideos from "./relatedVideos";
import { isTokenValid } from "../commonFunction/commonFunction";
import CrossWordPuzzle from "./crossWordPuzzle";
import getPagesMarkDownData from "../helper/apicalls/components/commonMarkDownRenderer";
import {
  getdPuzzleResultApi,
  getDraggerResultApi,
} from "../helper/apicalls/components/crossWordPuzzle";
import WordSearch from "./wordSearch";
import CrosswordDragger from "./wordSearch";

const Loader = dynamic(() => import("../loading"), { ssr: false });
const Chat = dynamic(() => import("./chat"), { ssr: false });

const MainPageRender = ({
  examActionsRef,
  pagesData,
  comselectval,
  comButClicked,
  shortNotesValue,
  currentlayer,
  onTimeMcqsClicked,
  setmcqSelectedOptions,
  setonTimeMcqsData,
  isOnTimeValidationCompleted,
  data,
  isCollapse,
  isGrid,
  componentSel,
  isLessonNotespage,
  onTimeMcqTotalMarks,
  setonTimeMcqTotalMarks,
  settimeSpendForEachMcq,
  timeSpendForEachMcq,
  chatData,
  isChatLoading,
  mcqSelectedOptions,
  setisOnTimeValidationCompleted,
  studymode,
  onTimeMcqCompletionData,
  setonTimeMcqCompletionData,
  isMcqRetake,
  isLoading,
  setisMcqRetake,
  testSeriesData,
  settestSeriesData,
  settestSeriesClicked,
  testSeriesClicked,
  testSeriesTotalMarks,
  settestSeriesTotalMarks,
  testSeriesListColor,
  settestSeriesListColor,
  testSeriesCompletionData,
  settestSeriesCompletionData,
  componentsPermissionData,
  componentCompletionCount,
  componentCompletionStatus,
  setchatData,
  setdeepDiveSummarizeData,
  deepDiveSummarizeType,
  setisDeepDiveHasAccess,
  setisSummarizeHasAccess,
  getCompletionStatus,
  setchatValue,
  chatWithMedsy,
  chatValue,
  setdeepDiveSummarizeType,
  deepDiveSummarizeData,
  isDeepDiveHasAccess,
  isSummarizeHasAccess,
  pageType,
  setisTestCardClicked,
  isTestCardClicked,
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
  fullScreenRef,
  isAdaptiveSubmitted,
  relatedVideosData,
  setExamDataLength,
  setPageContentId,
  setisShowAnswersClicked,
  isShowAnswersClicked,
  setComButClicked,
}) => {
  const path = usePathname();
  const pathnames = path.split("/").filter((val) => val != "");
  const course = Cookies.get("course");
  const token = Cookies.get("token");
  const [puzzleData, setPuzzleData] = useState();
  const [submittedData, setSubmittedData] = useState();
  const [DraggerData, setDragerData] = useState();
  const [submittedDragerdata, setSubmittedDraggerdata] = useState();
  const [isDraggerloadings, setIsdraggerloading] = useState(false);
  console.log(isDraggerloadings, "are");
  const pageId =
    pagesData[comButClicked]?.child_pages?.length > 0
      ? pagesData[comButClicked]?.child_pages[shortNotesValue]?.id
      : pagesData[comButClicked]?.id;

  const getChatHistory = async () => {
    if (isTokenValid(token) && pageId) {
      try {
        const res = await chatHistory(
          pathnames[pathnames?.length - 1],
          pageId,
          currentlayer,
          token
        );
        const data = await res.json();

        const historyData =
          [data]?.length > 0
            ? data?.flatMap((val) => {
                return Object.entries(val).map(([key, value]) => ({
                  [key]: value,
                }));
              })
            : [];

        setchatData(data);
      } catch (error) {
        console.log(error);
      }
    }
  };

  const getPuzzleResult = () => {
    let courseKey = course ? course : pathnames[2];
    getdPuzzleResultApi(
      token,
      pathnames[pathnames?.length - 1],
      currentlayer,
      puzzleData?.id
    )
      .then((res) => {
        console.log("puxzzleFetchData", res);
        setSubmittedData(res);
      })
      .catch((err) => console.log(err));
  };

  const getDraggerResult = () => {
    let courseKey = course ? course : pathnames[2];
    getDraggerResultApi(
      token,
      pathnames[pathnames?.length - 1],
      currentlayer,
      DraggerData?.id
    )
      .then((res) => {
        console.log("puxzzleFetchData", res);
        setSubmittedDraggerdata(res);
      })
      .catch((err) => console.log(err));
  };
  const getPuzzleData = () => {
    let courseKey = course ? course : pathnames[2];
    getPagesMarkDownData(
      courseKey,
      currentlayer,
      pathnames[pathnames?.length - 1],
      pageId,
      token,
      pageType
    )
      .then((res) => {
        setPuzzleData(res[0]);
      })
      .catch((err) => console.log(err));
  };

  const getDraggerData = () => {
    let courseKey = course ? course : pathnames[2];
    setIsdraggerloading(true);

    getPagesMarkDownData(
      courseKey,
      currentlayer,
      pathnames[pathnames?.length - 1],
      pageId,
      token,
      pageType
    )
      .then((res) => {
        setDragerData(res[0]);
        setIsdraggerloading(false);
      })
      .catch((err) => console.log(err));
  };

  useEffect(() => {
    pageType == "content" && getChatHistory();
    if (pageType == "crossword_puzzle") {
      getPuzzleData();
    }
  }, [pageId]);

  useEffect(() => {
    pageType == "content" && getChatHistory();
    if (pageType == "crossword_dragger") {
      getDraggerData();
    }
  }, [pageId]);

  useEffect(() => {
    console.log("puzzleData", puzzleData?.id);
    if (puzzleData?.id) {
      getPuzzleResult();
    }
  }, [puzzleData?.id]);

  useEffect(() => {
    console.log("puzzleData", DraggerData?.id);
    if (DraggerData?.id) {
      getDraggerResult();
    }
  }, [DraggerData?.id]);

  const parentRef = useRef(null);
  const childRef = useRef(null);
  const [resizeObserver, setResizeObserver] = useState(null);

  useEffect(() => {
    const updateChildStyle = () => {
      if (parentRef.current && childRef.current) {
        const parentRect = parentRef.current.getBoundingClientRect();
        childRef.current.style.width = `${parentRect.width - 36}px`;
        childRef.current.style.left = `${parentRect.left + 15}px`;
      }
    };

    const raf = requestAnimationFrame(updateChildStyle);

    window.addEventListener("resize", updateChildStyle);

    const resizeObs = new ResizeObserver(updateChildStyle);
    if (parentRef.current) resizeObs.observe(parentRef.current);

    const mutationObs = new MutationObserver(() => {
      if (childRef.current) {
        updateChildStyle();
      }
    });
    if (parentRef.current) {
      mutationObs.observe(parentRef.current, {
        childList: true,
        subtree: true,
      });
    }

    setResizeObserver(resizeObs);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", updateChildStyle);
      resizeObs.disconnect();
      mutationObs.disconnect();
    };
  }, []);

  const currentPageType =
    pagesData[comButClicked]?.child_pages?.length > 0
      ? pagesData[comButClicked]?.child_pages[shortNotesValue]?.types
      : pagesData[comButClicked]?.types;

  return (
    <div className="lesson-notes-main-contioner " ref={parentRef}>
      {isLoading && <Loader />}
      <div className="">
        {pagesData?.length > 0 && comButClicked == 0 && !isLessonNotespage ? (
          <VerticalCards
            data={data}
            isCollapse={isCollapse}
            isGrid={isGrid}
            componentSel={componentSel}
            componentCompletionCount={componentCompletionCount}
          />
        ) : pagesData[comButClicked]?.types == "test_series" ? (
          <TestSeriesMainPage
            pageId={pageId}
            pageType={pagesData[comButClicked]?.types}
            currentlayer={currentlayer}
            testSeriesClicked={testSeriesClicked}
            setmcqSelectedOptions={setmcqSelectedOptions}
            setonTimeMcqsData={setonTimeMcqsData}
            isOnTimeValidationCompleted={isOnTimeValidationCompleted}
            onTimeMcqTotalMarks={onTimeMcqTotalMarks}
            setonTimeMcqTotalMarks={setonTimeMcqTotalMarks}
            settimeSpendForEachMcq={settimeSpendForEachMcq}
            timeSpendForEachMcq={timeSpendForEachMcq}
            mcqSelectedOptions={mcqSelectedOptions}
            setisOnTimeValidationCompleted={setisOnTimeValidationCompleted}
            onTimeMcqCompletionData={onTimeMcqCompletionData}
            setonTimeMcqCompletionData={setonTimeMcqCompletionData}
            setisMcqRetake={setisMcqRetake}
            isMcqRetake={isMcqRetake}
            testSeriesData={testSeriesData}
            settestSeriesData={settestSeriesData}
            settestSeriesClicked={settestSeriesClicked}
            testSeriesTotalMarks={testSeriesTotalMarks}
            settestSeriesTotalMarks={settestSeriesTotalMarks}
            testSeriesListColor={testSeriesListColor}
            settestSeriesListColor={settestSeriesListColor}
            testSeriesCompletionData={testSeriesCompletionData}
            settestSeriesCompletionData={settestSeriesCompletionData}
            componentsPermissionData={componentsPermissionData}
            getCompletionStatus={getCompletionStatus}
            setisTestCardClicked={setisTestCardClicked}
            isTestCardClicked={isTestCardClicked}
            comButClicked={comButClicked}
            pagesData={pagesData}
            shortNotesValue={shortNotesValue}
            result={result}
            setResult={setResult}
            setShowAnswer={setShowAnswer}
            fullScreenRef={fullScreenRef}
            setisShowAnswersClicked={setisShowAnswersClicked}
            isShowAnswersClicked={isShowAnswersClicked}
          />
        ) : pagesData[comButClicked]?.types == "content" ? (
          <>
            <CommonMarkDownRenderer
              course={course}
              currentlayer={currentlayer}
              currentId={pathnames[pathnames?.length - 1]}
              pageId={pageId}
              pageType={
                pagesData[comButClicked]?.child_pages?.length > 0
                  ? pagesData[comButClicked]?.child_pages[shortNotesValue]
                      ?.types
                  : pagesData[comButClicked]?.types
              }
              token={token}
              comselectval={comselectval}
              chatData={chatData}
              isChatLoading={isChatLoading}
              studymode={studymode}
              componentsPermissionData={componentsPermissionData}
              setdeepDiveSummarizeData={setdeepDiveSummarizeData}
              deepDiveSummarizeType={deepDiveSummarizeType}
              setisDeepDiveHasAccess={setisDeepDiveHasAccess}
              setisSummarizeHasAccess={setisSummarizeHasAccess}
              comButClicked={comButClicked}
              fullScreenRef={fullScreenRef}
              pagesData={pagesData}
              getCompletionStatus={getCompletionStatus}
              setComButClicked={setComButClicked}
            />
          </>
        ) : pagesData?.length > 0 &&
          currentPageType == "adaptive_learning_content" ? (
          <>
            <CommonMarkDownRenderer
              course={course}
              currentlayer={currentlayer}
              currentId={pathnames[pathnames?.length - 1]}
              pageId={pageId}
              pageType={
                pagesData[comButClicked]?.child_pages?.length > 0
                  ? pagesData[comButClicked]?.child_pages[shortNotesValue]
                      ?.types
                  : pagesData[comButClicked]?.types
              }
              token={token}
              comselectval={comselectval}
              chatData={chatData}
              isChatLoading={isChatLoading}
              studymode={studymode}
              componentsPermissionData={componentsPermissionData}
              setdeepDiveSummarizeData={setdeepDiveSummarizeData}
              deepDiveSummarizeType={deepDiveSummarizeType}
              setisDeepDiveHasAccess={setisDeepDiveHasAccess}
              setisSummarizeHasAccess={setisSummarizeHasAccess}
              comButClicked={comButClicked}
              fullScreenRef={fullScreenRef}
              pagesData={pagesData}
              getCompletionStatus={getCompletionStatus}
              setComButClicked={setComButClicked}
            />
          </>
        ) : pagesData?.length > 0 &&
          pagesData[comButClicked]?.types == "exam" ? (
          <McqTest
            examActionsRef={examActionsRef}
            pageId={pageId}
            pageName={pagesData[comButClicked]?.name}
            pageType={pagesData[comButClicked]?.types}
            currentlayer={currentlayer}
            onTimeMcqsClicked={onTimeMcqsClicked}
            setmcqSelectedOptions={setmcqSelectedOptions}
            setonTimeMcqsData={setonTimeMcqsData}
            isOnTimeValidationCompleted={isOnTimeValidationCompleted}
            onTimeMcqTotalMarks={onTimeMcqTotalMarks}
            setonTimeMcqTotalMarks={setonTimeMcqTotalMarks}
            settimeSpendForEachMcq={settimeSpendForEachMcq}
            timeSpendForEachMcq={timeSpendForEachMcq}
            mcqSelectedOptions={mcqSelectedOptions}
            setisOnTimeValidationCompleted={setisOnTimeValidationCompleted}
            onTimeMcqCompletionData={onTimeMcqCompletionData}
            setonTimeMcqCompletionData={setonTimeMcqCompletionData}
            setisMcqRetake={setisMcqRetake}
            isMcqRetake={isMcqRetake}
            componentsPermissionData={componentsPermissionData}
            componentCompletionStatus={componentCompletionStatus}
            result={result}
            setResult={setResult}
            examMcqPercentage={examMcqPercentage}
            isExamMcqCompleted={isExamMcqCompleted}
            setIsExamMcqCompleted={setIsExamMcqCompleted}
            setonTimeMcqsClicked={setonTimeMcqsClicked}
            setcolor={setcolor}
            isExamDescriptive={isExamDescriptive}
            setIsExamDescriptive={setIsExamDescriptive}
            setexamMcqPercentage={setexamMcqPercentage}
            setShowAnswer={setShowAnswer}
            showAnswer={showAnswer}
            setExamDataLength={setExamDataLength}
            fullScreenRef={fullScreenRef}
          />
        ) : pagesData?.length > 0 &&
          pagesData[comButClicked]?.types == "mcq" ? (
          <McqTest
            pageId={pageId}
            pageType={pagesData[comButClicked]?.types}
            currentlayer={currentlayer}
            onTimeMcqsClicked={onTimeMcqsClicked}
            setmcqSelectedOptions={setmcqSelectedOptions}
            setonTimeMcqsData={setonTimeMcqsData}
            isOnTimeValidationCompleted={isOnTimeValidationCompleted}
            onTimeMcqTotalMarks={onTimeMcqTotalMarks}
            setonTimeMcqTotalMarks={setonTimeMcqTotalMarks}
            settimeSpendForEachMcq={settimeSpendForEachMcq}
            timeSpendForEachMcq={timeSpendForEachMcq}
            mcqSelectedOptions={mcqSelectedOptions}
            setisOnTimeValidationCompleted={setisOnTimeValidationCompleted}
            onTimeMcqCompletionData={onTimeMcqCompletionData}
            setonTimeMcqCompletionData={setonTimeMcqCompletionData}
            setisMcqRetake={setisMcqRetake}
            isMcqRetake={isMcqRetake}
            componentsPermissionData={componentsPermissionData}
            componentCompletionStatus={componentCompletionStatus}
            isExamDescriptive={isExamDescriptive}
            setIsExamDescriptive={setIsExamDescriptive}
            setexamMcqPercentage={setexamMcqPercentage}
            setonTimeMcqsClicked={setonTimeMcqsClicked}
            setcolor={setcolor}
            setShowAnswer={setShowAnswer}
            showAnswer={showAnswer}
            setExamDataLength={setExamDataLength}
            setIsExamMcqCompleted={setIsExamMcqCompleted}
            result={result}
            setResult={setResult}
            isExamMcqCompleted={isExamMcqCompleted}
            fullScreenRef={fullScreenRef}
          />
        ) : pagesData?.length > 0 &&
          currentPageType == "adaptive_learning_mcq" ? (
          <McqTest
            pageId={pageId}
            pageType={
              pagesData[comButClicked]?.child_pages?.length > 0
                ? pagesData[comButClicked]?.child_pages[shortNotesValue]?.types
                : pagesData[comButClicked]?.types
            }
            currentlayer={currentlayer}
            onTimeMcqsClicked={onTimeMcqsClicked}
            setmcqSelectedOptions={setmcqSelectedOptions}
            setonTimeMcqsData={setonTimeMcqsData}
            isOnTimeValidationCompleted={isOnTimeValidationCompleted}
            onTimeMcqTotalMarks={onTimeMcqTotalMarks}
            setonTimeMcqTotalMarks={setonTimeMcqTotalMarks}
            settimeSpendForEachMcq={settimeSpendForEachMcq}
            timeSpendForEachMcq={timeSpendForEachMcq}
            mcqSelectedOptions={mcqSelectedOptions}
            setisOnTimeValidationCompleted={setisOnTimeValidationCompleted}
            onTimeMcqCompletionData={onTimeMcqCompletionData}
            setonTimeMcqCompletionData={setonTimeMcqCompletionData}
            setisMcqRetake={setisMcqRetake}
            isMcqRetake={isMcqRetake}
            componentsPermissionData={componentsPermissionData}
            componentCompletionStatus={componentCompletionStatus}
            isExamDescriptive={isExamDescriptive}
            setIsExamDescriptive={setIsExamDescriptive}
            setexamMcqPercentage={setexamMcqPercentage}
            setonTimeMcqsClicked={setonTimeMcqsClicked}
            setcolor={setcolor}
            setShowAnswer={setShowAnswer}
            showAnswer={showAnswer}
            setResult={setResult}
            isAdaptiveSubmitted={isAdaptiveSubmitted}
            setExamDataLength={setExamDataLength}
            setPageContentId={setPageContentId}
            setIsExamMcqCompleted={setIsExamMcqCompleted}
            isExamMcqCompleted={isExamMcqCompleted}
            examMcqPercentage={examMcqPercentage}
            fullScreenRef={fullScreenRef}
            result={result}
          />
        ) : pagesData?.length > 0 && currentPageType == "active_recall_mcq" ? (
          <McqTest
            pageId={pageId}
            pageType={
              pagesData[comButClicked]?.child_pages?.length > 0
                ? pagesData[comButClicked]?.child_pages[shortNotesValue]?.types
                : pagesData[comButClicked]?.types
            }
            currentlayer={currentlayer}
            onTimeMcqsClicked={onTimeMcqsClicked}
            setmcqSelectedOptions={setmcqSelectedOptions}
            setonTimeMcqsData={setonTimeMcqsData}
            isOnTimeValidationCompleted={isOnTimeValidationCompleted}
            onTimeMcqTotalMarks={onTimeMcqTotalMarks}
            setonTimeMcqTotalMarks={setonTimeMcqTotalMarks}
            settimeSpendForEachMcq={settimeSpendForEachMcq}
            timeSpendForEachMcq={timeSpendForEachMcq}
            mcqSelectedOptions={mcqSelectedOptions}
            setisOnTimeValidationCompleted={setisOnTimeValidationCompleted}
            onTimeMcqCompletionData={onTimeMcqCompletionData}
            setonTimeMcqCompletionData={setonTimeMcqCompletionData}
            setisMcqRetake={setisMcqRetake}
            isMcqRetake={isMcqRetake}
            componentsPermissionData={componentsPermissionData}
            componentCompletionStatus={componentCompletionStatus}
            isExamDescriptive={isExamDescriptive}
            setIsExamDescriptive={setIsExamDescriptive}
            setexamMcqPercentage={setexamMcqPercentage}
            setonTimeMcqsClicked={setonTimeMcqsClicked}
            setcolor={setcolor}
            setShowAnswer={setShowAnswer}
            showAnswer={showAnswer}
            setResult={setResult}
            isAdaptiveSubmitted={isAdaptiveSubmitted}
            setExamDataLength={setExamDataLength}
            setPageContentId={setPageContentId}
            isExamMcqCompleted={isExamMcqCompleted}
            setIsExamMcqCompleted={setIsExamMcqCompleted}
            examMcqPercentage={examMcqPercentage}
            fullScreenRef={fullScreenRef}
            result={result}
          />
        ) : pagesData?.length > 0 &&
          currentPageType == "active_recall_content" ? (
          <CommonMarkDownRenderer
            course={course}
            currentlayer={currentlayer}
            currentId={pathnames[pathnames?.length - 1]}
            pageId={pageId}
            pageType={
              pagesData[comButClicked]?.child_pages?.length > 0
                ? pagesData[comButClicked]?.child_pages[shortNotesValue]?.types
                : pagesData[comButClicked]?.types
            }
            token={token}
            comselectval={comselectval}
            chatData={chatData}
            isChatLoading={isChatLoading}
            studymode={studymode}
            componentsPermissionData={componentsPermissionData}
            setdeepDiveSummarizeData={setdeepDiveSummarizeData}
            deepDiveSummarizeType={deepDiveSummarizeType}
            setisDeepDiveHasAccess={setisDeepDiveHasAccess}
            setisSummarizeHasAccess={setisSummarizeHasAccess}
            comButClicked={comButClicked}
            fullScreenRef={fullScreenRef}
            pagesData={pagesData}
            getCompletionStatus={getCompletionStatus}
            setComButClicked={setComButClicked}
          />
        ) : pagesData?.length > 0 &&
          pagesData[comButClicked]?.types == "crossword_puzzle" ? (
          <CrossWordPuzzle
            pageContent={puzzleData}
            submittedData={submittedData}
            setPageContent={setPuzzleData}
            fetchFuncData={getPuzzleResult}
          />
        ) : pagesData?.length > 0 &&
          pagesData[comButClicked]?.types == "crossword_dragger" ? (
          <CrosswordDragger
            iscompLoading={isDraggerloadings}
            pageContent={DraggerData}
            submittedData={submittedDragerdata}
            setPageContent={setDragerData}
            fetchFuncData={getDraggerResult}
          />
        ) : (
          pagesData?.length > 0 &&
          currentPageType === "related_videos" && (
            <RelatedVideos
              relatedVideosData={relatedVideosData}
              fullScreenRef={fullScreenRef}
            />
          )
        )}
      </div>
      <div className="chat-wrapper">
        {pagesData[comButClicked]?.types == "content" && (
          <Chat
            setchatValue={setchatValue}
            chatWithMedsy={chatWithMedsy}
            chatValue={chatValue}
            componentsPermissionData={componentsPermissionData}
            isChatLoading={isChatLoading}
            setdeepDiveSummarizeType={setdeepDiveSummarizeType}
            deepDiveSummarizeType={deepDiveSummarizeType}
            deepDiveSummarizeData={deepDiveSummarizeData}
            currentlayer={currentlayer}
            isDeepDiveHasAccess={isDeepDiveHasAccess}
            isSummarizeHasAccess={isSummarizeHasAccess}
            parentRef={parentRef}
            childRef={childRef}
            chatData={chatData}
          />
        )}
      </div>
    </div>
  );
};

export default MainPageRender;
