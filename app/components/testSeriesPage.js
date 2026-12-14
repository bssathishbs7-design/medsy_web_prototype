"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import "../styles/scss/components/mcqTest.scss";
import { usePathname } from "next/navigation";
import Cookies from "js-cookie";
import {
  Chart as chartjs,
  ArcElement,
  LinearScale,
  CategoryScale,
  Legend,
  Title,
  Tooltip,
} from "chart.js";
import { getOnTimeMcqGenerateData } from "../helper/apicalls/common/mcqTest";
import getTestSeriesData from "../helper/apicalls/components/testSeries";
import { testSeriesCompletion } from "../helper/apicalls/components/testSeries";
import BackArrow from "../../public/assests/svg/backIcon.svg";
import Image from "next/image";
import { isTokenValid } from "../commonFunction/commonFunction";
const Loader = dynamic(() => import("../loading"), { ssr: false });
const Doughnut = dynamic(
  () => import("react-chartjs-2").then((mod) => mod.Doughnut),
  { ssr: false }
);
const TestSeriesQuestionPage = dynamic(
  () => import("./testSeriesQuestionPage"),
  { ssr: false }
);

const TestSeries = ({
  currentlayer,
  mcqId,
  isOnTimeValidationCompleted,
  setisOnTimeValidationCompleted,
  pageType,
  pageId,
  settimeSpendForEachMcq,
  timeSpendForEachMcq,
  onTimeMcqCompletionData,
  settestSeriesCompletionData,
  setisMcqRetake,
  isMcqRetake,
  color,
  setcolor,
  onTimeMcqsClicked,
  setonTimeMcqsClicked,
  settestSeriesClicked,
  isCompleted,
  istestSeriesSubmitted,
  setistestSeriesSubmitted,
  setisCompleted,
  onTimeMcqTotalMarks,
  setonTimeMcqTotalMarks,
  settestSeriesData,
  testSeriesData,
  setIsAnswered,
  testSeriesCompletionData,
  isAnswered,
  testSeriesClicked,
  testSeriesTotalMarks,
  settestSeriesTotalMarks,
  choosedoption,
  setchoosedoption,
  showAnswersData,
  setshowAnswersData,
  clickedIndex,
  setclickedIndex,
  setisTestCardClicked,
  isGenerateBtnClicked,
  setisGenerateBtnClicked,
  setisShowAnswersClicked,
  isShowAnswersClicked,
  testSeriesCardIndex,
  testSeriesOverAllMarks,
  shortNotesValue,
  settestSeriesCardIndex,
  setResult,
  result,
  setShowAnswer,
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
  const token = Cookies.get("token");
  const course = Cookies.get("course");
  const [onTimeMcqsExpand, setonTimeMcqsExpand] = useState(false);

  useEffect(() => {
    testSeriesCompletionData &&
      settotalMarks(
        Math.round(
          (testSeriesCompletionData?.scored /
            testSeriesCompletionData?.totalscore) *
            100
        )
      );
  }, [newdata, testSeriesCompletionData]);

  const data = {
    datasets: [
      {
        data: [totalMarks, 100 - totalMarks],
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

  const handleReattentClick = () => {
    setisShowAnswersClicked(true);
    setisCompleted(false);
    setshowAnswersData([]);
    setchoosedoption({});
    setclickedIndex({});
    setIsAnswered({});
    setShowAnswer(true);
    setistestSeriesSubmitted(false);
    const keysToRemove = ["user_answer", "question_no"];

    const newData = testSeriesData.map((obj) => {
      const copy = { ...obj };
      keysToRemove.forEach((key) => delete copy[key]);
      return copy;
    });
    settestSeriesData(newData);
    setResult([]);
    setisGenerateBtnClicked(true);
  };

  const getOnTimeGenerateMcq = async () => {
    setisLoading(true);
    setchoosedoption({});
    setclickedIndex({});

    if (pageType == "test_series") {
      try {
        const res = await getOnTimeMcqGenerateData(
          currentlayer,
          currpath[currpath?.length - 1],
          "test_series",
          token
        );
        const data = await res.json();
        settestSeriesCardIndex(testSeriesCardIndex + 1);
        settestSeriesData(data && data);
        setnewdata(data && data);
        data && timeSpendDataGeneration(data);

        settestSeriesTotalMarks(0);
        setisCompleted(false);
        setisGenerateBtnClicked(true);
        setisShowAnswersClicked(true);
        // setisMcqRetake(true);

        // console.log(data);
      } catch (error) {
        console.log(error);
      }
    }

    setisLoading(false);
  };

  const getdata = async (course, currentlayer, id, pageId, pageType, token) => {
    setisLoading(true);
    settestSeriesTotalMarks(0);
    if (!testSeriesCompletionData?.id) {
      try {
        const res = await getTestSeriesData(
          course,
          currentlayer,
          id,
          pageId,
          pageType,
          token
        );
        const data = await res.json();
        settestSeriesData(data && data[0]?.series);
        setnewdata(data && data[0]?.series);

        data && timeSpendDataGeneration(data[0]?.series);
      } catch (error) {
        console.log(error);
      } finally {
        setisLoading(false);
      }
    }

    setisLoading(false);

    // } else {
    //   setisLoading(false);
  };
  // };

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
  //   console.log("shortNotesValue", shortNotesValue);
  // }, [shortNotesValue]);

  useEffect(() => {
    getdata(
      course,
      currentlayer,
      currpath[currpath?.length - 1],
      pageId,
      pageType,
      token
    );
  }, [shortNotesValue]);

  //   useEffect(() => {
  //     const interval = setInterval(() => {
  //       TimeSpendApi(
  //         currpath[currpath?.length - 1],
  //         currentlayer,
  //         mcqId && mcqId[0]?.id,
  //         token
  //       );
  //     }, 120000);

  //     return () => {
  //       clearInterval(interval);
  //     };
  //   }, []);
  //   useEffect(() => {
  //     const studytimefunc = setInterval(() => {
  //       try {
  //         StudyTimeApi(token);
  //       } catch (err) {
  //         console.log(err);
  //       }
  //     }, 120000);
  //     return () => {
  //       clearInterval(studytimefunc);
  //     };
  //   }, []);

  const testSeriesCompletionStatus = async () => {
    if (isTokenValid(token)) {
      try {
        const res = await testSeriesCompletion(
          currentlayer,
          currpath[currpath?.length - 1],
          pageId,
          token
        );
        const data = await res.json();
        settestSeriesCompletionData(
          data[testSeriesCardIndex] ? data[testSeriesCardIndex] : {}
        );
        setisCompleted(data[testSeriesCardIndex] ? true : false);
        // setisOnTimeValidationCompleted(true);
      } catch (error) {
        console.log(error);
      }
    }
  };
  const testSeriesCompletedStatusFunc = async () => {
    await testSeriesCompletionStatus();
  };
  useEffect(() => {
    testSeriesCompletedStatusFunc();
  }, [shortNotesValue]);

  return (
    <div className="d-flex-col gap-8 w-100">
      {isLoading && <Loader />}
      <div className="d-flex-al gap-16 ">
        <Image
          src={BackArrow}
          width={16}
          height={16}
          alt=""
          onClick={() => {
            setisTestCardClicked(false);
            setisShowAnswersClicked(false);
            setisCompleted(testSeriesCompletionData?.id ? true : false);
            setisGenerateBtnClicked(false);
            settestSeriesCompletionData({});
            settestSeriesData([]);
            setcolor(0);
            settestSeriesClicked(0);
            setShowAnswer(false);
          }}
          className="cursor-ptr"
        />
        <span>Test Series</span>
      </div>

      <div className="mcq-body-container">
        {!isCompleted &&
          isShowAnswersClicked &&
          (testSeriesData?.length || !testSeriesCompletionData?.id) && (
            <div className="mcq-body-left-container">
              <TestSeriesQuestionPage
                showAnswersData={showAnswersData}
                data={testSeriesData}
                pageId={pageId}
                clicked={testSeriesClicked}
                isCompleted={isCompleted}
                istestSeriesSubmitted={istestSeriesSubmitted}
                setchoosedoption={setchoosedoption}
                // setnewdata={setnewdata}
                // setmcqSelectedOptions={setmcqSelectedOptions}
                setIsAnswered={setIsAnswered}
                isAnswered={isAnswered}
                choosedoption={choosedoption}
                settotalMarks={settestSeriesTotalMarks}
                clickedIndex={clickedIndex}
                setclickedIndex={setclickedIndex}
                timeSpendForEachMcq={timeSpendForEachMcq}
                // mcqSelectedOptions={mcqSelectedOptions}
                settimeSpendForEachMcq={settimeSpendForEachMcq}
                // onTimeMcqCompletionStatus={onTimeMcqCompletionStatus}
                currentlayer={currentlayer}
                layerKey={currpath[currpath?.length - 1]}
                isShowAnswersClicked={isShowAnswersClicked}
                isGenerateBtnClicked={isGenerateBtnClicked}
                setResult={setResult}
                result={result}
              />
            </div>
          )}
        {/* {console.log(
          testSeriesCompletionData,
          Object.values(testSeriesCompletionData)?.length > 0,
          isShowAnswersClicked,
          isCompleteds
        )} */}

        {isCompleted &&
          testSeriesCompletionData &&
          testSeriesCompletionData.id &&
          pageId && (
            <>
              <Doughnut
                className="mcq-donet-chart"
                data={config.data}
                options={config.options}
              />
              <div className="mcq-score-container d-flex-col">
                <span className="mcq-your-score-text ">Your Score</span>
                <span className="mcq-your-mark-text ">{totalMarks} % </span>
                {showAnswersData?.length > 0 && !isGenerateBtnClicked && (
                  <div className="d-flex-col d-flex-al gap-8">
                    {testSeriesCardIndex ==
                      testSeriesOverAllMarks?.length - 1 && (
                      <button
                        className="mcq-retake-btn cursor-ptr"
                        onClick={() => {
                          // setisGenerateBtnClicked(true);
                          setisShowAnswersClicked(true);
                          setShowAnswer(true);
                          setisCompleted(false);
                        }}>
                        Show Answers
                      </button>
                    )}

                    {/* <button
                      className="mcq-retake-btn cursor-ptr"
                      onClick={() => {
                        getOnTimeGenerateMcq();
                      }}>
                      Generate Question
                    </button> */}

                    <button
                      className="mcq-retake-btn cursor-ptr"
                      onClick={handleReattentClick}>
                      Reattempt
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
      </div>
    </div>
  );
};

export default TestSeries;
