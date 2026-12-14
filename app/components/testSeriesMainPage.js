"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import "../styles/scss/components/testSeriesMainPage.scss";
import { usePathname } from "next/navigation";
import Cookies from "js-cookie";
import {
  testSeriesCompletion,
  testSeriesGetAnswersApi,
} from "../helper/apicalls/components/testSeries";

const TestSeriesCard = dynamic(() => import("./testSeriesCard"), {
  ssr: false,
});
const LoginIndicationPopUp = dynamic(() => import("./loginIndicationPopUp"), {
  ssr: false,
});
const TestSeries = dynamic(() => import("./testSeriesPage"), { ssr: false });
const TestSeriesPrevNext = dynamic(() => import("./testseriesPrevNext"), {
  ssr: false,
});
const SubscriptionPopup = dynamic(() => import("./subscriptionPopup"), {
  ssr: false,
});
const Loader = dynamic(() => import("../loading"), { ssr: false });

const TestSeriesMainPage = ({
  pageId,
  pageType,
  currentlayer,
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
  getCompletionStatus,
  setisTestCardClicked,
  isTestCardClicked,
  comButClicked,
  pagesData,
  shortNotesValue,
  result,
  setResult,
  setShowAnswer,
  fullScreenRef,
  setisShowAnswersClicked,
  isShowAnswersClicked,
}) => {
  const [onTimeMcqsClicked, setonTimeMcqsClicked] = useState(0);
  const [isLoading, setisLoading] = useState(false);
  // const [testSeriesClicked, settestSeriesClicked] = useState(0);
  const [isCompleted, setisCompleted] = useState(false);
  const [istestSeriesSubmitted, setistestSeriesSubmitted] = useState(false);
  const [testSeriesCardIndex, settestSeriesCardIndex] = useState(0);
  const [timeSpendForEachMcq, settimeSpendForEachMcq] = useState([]);
  const [isAnswered, setIsAnswered] = useState({});
  const [choosedoption, setchoosedoption] = useState({});
  const [clickedIndex, setclickedIndex] = useState({});
  const [showAnswersData, setshowAnswersData] = useState([]);
  const [isGenerateBtnClicked, setisGenerateBtnClicked] = useState(false);
  const path = usePathname();
  const pathnames = path.split("/").filter((val) => val != "");
  const token = Cookies.get("token");
  const course = Cookies.get("course");
  const [subscriptionOpen, setsubscriptionOpen] = useState(false);
  const [testSeriesOverAllMarks, settestSeriesOverAllMarks] = useState([]);
  const [openLoginIndicationPopup, setOpenLoginIndicationPopup] =
    useState(false);

  const testSeriesCompletionStatus = async () => {
    setisLoading(true);
    if (pageId && token) {
      try {
        const res = await testSeriesCompletion(
          currentlayer,
          pathnames[pathnames?.length - 1],
          pageId,
          token
        );
        const data = await res.json();
        !testSeriesCompletionData &&
          settestSeriesCompletionData(data ? data[0] : {});

        settestSeriesOverAllMarks(data ? data : []);
        if (data?.length) {
          setistestSeriesSubmitted(true);
        }
        // setisSubmitted(true);

        // setisCompleted(true);
        // setistestSeriesSubmitted(true);

        // setisOnTimeValidationCompleted(true);
      } catch (error) {
        console.log(error);
      }
    }
    setisLoading(false);
  };

  useEffect(() => {
    setisTestCardClicked(false);
    setchoosedoption({});
    setshowAnswersData([]);
    setisShowAnswersClicked(false);
    setisGenerateBtnClicked(false);
    setIsAnswered({});
    setclickedIndex({});
    settestSeriesData([]);
    settestSeriesCardIndex(0);
  }, [shortNotesValue]);

  const formatAnsweredData = (data) => {
    let choosed = {};
    data?.map((val, key) => {
      let answerIndex = val?.user_answer ? val?.user_answer : val?.answer;

      let ansIndex =
        answerIndex == "A"
          ? 0
          : answerIndex == "B"
          ? 1
          : answerIndex == "C"
          ? 2
          : 3;

      if (val?.user_answer) {
        setIsAnswered((prev) => ({ ...prev, [key]: true }));
        setclickedIndex((prev) => ({ ...prev, [key]: ansIndex }));
      }

      let answerValue = val?.options[`${answerIndex}`];

      choosed[`${key}`] = answerValue;
      return;
    });

    setchoosedoption(choosed);
  };

  const gettestSeriesAnswer = async () => {
    try {
      const res = await testSeriesGetAnswersApi(
        course,
        currentlayer,
        pathnames[pathnames?.length - 1],
        pageId,
        token
      );
      const data = await res.json();

      formatAnsweredData(data);

      setshowAnswersData(data);
      setResult(data?.length > 0 && data);
      settestSeriesData(data?.length > 0 && data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    testSeriesCompletionStatus();
  }, [isTestCardClicked, shortNotesValue]);

  useEffect(() => {
    testSeriesCompletionData &&
      Object.values(testSeriesCompletionData)?.length > 0 &&
      !isGenerateBtnClicked &&
      gettestSeriesAnswer();
  }, [testSeriesCompletionData]);

  return (
    <div className="test-series-main-container d-flex gap-8">
      {isLoading && <Loader fullScreenRef={fullScreenRef} />}

      <LoginIndicationPopUp
        openLoginIndicationPopup={openLoginIndicationPopup}
        setOpenLoginIndicationPopup={setOpenLoginIndicationPopup}
      />

      {!isTestCardClicked && (
        <TestSeriesCard
          setisTestCardClicked={setisTestCardClicked}
          setsubscriptionOpen={setsubscriptionOpen}
          componentsPermissionData={componentsPermissionData}
          testSeriesOverAllMarks={testSeriesOverAllMarks}
          settestSeriesCardIndex={settestSeriesCardIndex}
          testSeriesCompletionData={testSeriesCompletionData}
          settestSeriesCompletionData={settestSeriesCompletionData}
          setOpenLoginIndicationPopup={setOpenLoginIndicationPopup}
          // setisShowAnswersClicked={setisShowAnswersClicked}
          setisCompleted={setisCompleted}
          // settestSeriesData={settestSeriesData}
          // setisGenerateBtnClicked={setisGenerateBtnClicked}
          setisShowAnswersClicked={setisShowAnswersClicked}
        />
      )}
      {subscriptionOpen && (
        <SubscriptionPopup
          subscriptionOpen={subscriptionOpen}
          setsubscriptionOpen={setsubscriptionOpen}
        />
      )}
      {isTestCardClicked && (
        <TestSeries
          shortNotesValue={shortNotesValue}
          color={testSeriesListColor}
          setcolor={settestSeriesListColor}
          setonTimeMcqsClicked={setonTimeMcqsClicked}
          isCompleted={isCompleted}
          istestSeriesSubmitted={istestSeriesSubmitted}
          setistestSeriesSubmitted={setistestSeriesSubmitted}
          setisCompleted={setisCompleted}
          settimeSpendForEachMcq={settimeSpendForEachMcq}
          timeSpendForEachMcq={timeSpendForEachMcq}
          pageType={pageType}
          pageId={pageId}
          currentlayer={currentlayer}
          testSeriesClicked={testSeriesClicked}
          settestSeriesClicked={settestSeriesClicked}
          settestSeriesData={settestSeriesData}
          testSeriesData={testSeriesData}
          isAnswered={isAnswered}
          setIsAnswered={setIsAnswered}
          testSeriesCompletionData={testSeriesCompletionData}
          settestSeriesCompletionData={settestSeriesCompletionData}
          testSeriesTotalMarks={testSeriesTotalMarks}
          settestSeriesTotalMarks={settestSeriesTotalMarks}
          choosedoption={choosedoption}
          setchoosedoption={setchoosedoption}
          showAnswersData={showAnswersData}
          setshowAnswersData={setshowAnswersData}
          setclickedIndex={setclickedIndex}
          clickedIndex={clickedIndex}
          setisTestCardClicked={setisTestCardClicked}
          isGenerateBtnClicked={isGenerateBtnClicked}
          setisGenerateBtnClicked={setisGenerateBtnClicked}
          setisShowAnswersClicked={setisShowAnswersClicked}
          isShowAnswersClicked={isShowAnswersClicked}
          testSeriesCardIndex={testSeriesCardIndex}
          testSeriesOverAllMarks={testSeriesOverAllMarks}
          settestSeriesCardIndex={settestSeriesCardIndex}
          setResult={setResult}
          result={result}
          setShowAnswer={setShowAnswer}
        />
      )}

      {((pageType == "test_series" &&
        isTestCardClicked &&
        testSeriesData?.length > 0 &&
        (isGenerateBtnClicked ||
          (testSeriesCompletionData &&
            Object.values(testSeriesCompletionData)?.length == 0)) &&
        !isCompleted) ||
        isShowAnswersClicked) && (
        <TestSeriesPrevNext
          testSeriesTotalMarks={testSeriesTotalMarks}
          settestSeriesClicked={settestSeriesClicked}
          setcolor={settestSeriesListColor}
          setisCompleted={setisCompleted}
          setistestSeriesSubmitted={setistestSeriesSubmitted}
          testSeriesClicked={testSeriesClicked}
          testSeriesData={testSeriesData}
          isAnswered={isAnswered}
          pageId={pageId}
          currentlayer={currentlayer}
          settestSeriesCompletionData={settestSeriesCompletionData}
          settestSeriesData={settestSeriesData}
          setchoosedoption={setchoosedoption}
          choosedoption={choosedoption}
          setshowAnswersData={setshowAnswersData}
          setclickedIndex={setclickedIndex}
          clickedIndex={clickedIndex}
          setIsAnswered={setIsAnswered}
          testSeriesCompletionData={testSeriesCompletionData}
          getCompletionStatus={getCompletionStatus}
          isGenerateBtnClicked={isGenerateBtnClicked}
          setisGenerateBtnClicked={setisGenerateBtnClicked}
          setisShowAnswersClicked={setisShowAnswersClicked}
          comButClicked={comButClicked}
          pagesData={pagesData}
          fullScreenRef={fullScreenRef}
        />
      )}
    </div>
  );
};

export default TestSeriesMainPage;
