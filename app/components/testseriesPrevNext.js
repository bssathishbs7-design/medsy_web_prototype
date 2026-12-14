"use client";

import React, { useEffect, useState } from "react";
import PrevIcon from "../../public/assests/svg/prevMcqBtnIcon.svg";
import NextIcon from "../../public/assests/svg/nextMcqBtnIcon.svg";
import Image from "next/image";
import "../styles/scss/components/mcqPrevNext.scss";
import "../styles/scss/components/testSeriesPrevNext.scss";
import {
  testSeriesCompletion,
  testSeriesSubmission,
  testSeriesGetAnswersApi,
} from "../helper/apicalls/components/testSeries";
import { usePathname } from "next/navigation";
import Cookies from "js-cookie";
import dynamic from "next/dynamic";

const SaveSuccessPopUp = dynamic(() => import("./saveSuccessPopUp"), {
  ssr: false,
});
const ConfirmExamSubmitPopup = dynamic(
  () => import("./confirmExamSubmitPopup"),
  { ssr: false }
);

const TestSeriesPrevNext = ({
  settestSeriesClicked,
  testSeriesClicked,
  setcolor,
  onTimeMcqsData,
  mcqSelectedOptions,
  validateMcq,
  onTimeMcqTotalMarks,
  settimeSpendForEachMcq,
  timeSpendForEachMcq,
  currentlayer,
  pageId,
  settestSeriesCompletionData,
  setisMcqRetake,
  setisCompleted,
  testSeriesData,
  isAnswered,
  setistestSeriesSubmitted,
  testSeriesTotalMarks,
  setchoosedoption,
  choosedoption,
  setshowAnswersData,
  settestSeriesData,
  clickedIndex,
  setclickedIndex,
  setIsAnswered,
  testSeriesCompletionData,
  getCompletionStatus,
  isGenerateBtnClicked,
  setisGenerateBtnClicked,
  setisShowAnswersClicked,
  comButClicked,
  pagesData,
  fullScreenRef,
}) => {
  const [isSubmitted, setisSubmitted] = useState(false);
  const [showConfirmSubmitPopup, setShowConfirmSubmitPopup] = useState(false);
  const path = usePathname();
  const pathnames = path.split("/").filter((val) => val != "");
  const token = Cookies.get("token");
  const course = Cookies.get("course");
  const [isSaved, setSaved] = useState(false);

  const layer_page =
    currentlayer == "layer3"
      ? "layer3_page"
      : currentlayer == "layer2"
      ? "layer2_page"
      : currentlayer == "layer1"
      ? "layer1_page"
      : "subject_page";

  const onTimeMcqSubmit = async () => {
    // setisMcqRetake(false);s

    const newChoosedOptions = {};
    testSeriesData.slice(0).forEach((val, key) => {
      const answerKey = val?.answer;
      const isExistBefore = choosedoption[`${key}`];

      if (isExistBefore) return;
      return (newChoosedOptions[key] = val?.options?.[answerKey]);
    });

    setchoosedoption((prev) => ({
      ...prev,
      ...newChoosedOptions,
    }));

    settestSeriesClicked(0);
    setcolor(0);

    let submissionData = {
      score: testSeriesTotalMarks,
      total_questions: testSeriesData?.length,
      attempt_questions: clickedIndex && Object.values(clickedIndex)?.length,
      completed: true,
      [layer_page]: pageId,
    };

    if (
      pagesData &&
      comButClicked &&
      pagesData[comButClicked]?.child_pages.length > 0
    ) {
      submissionData.child = true;
      submissionData.parent_page = pagesData[comButClicked].id;
    }

    if (!isGenerateBtnClicked) {
      try {
        await testSeriesSubmission(
          submissionData,
          currentlayer,
          pathnames[pathnames?.length - 1],
          token
        );

        gettestSeriesAnswer();
        testSeriesCompletionStatus();
        getCompletionStatus();
        setSaved(true);
        setisCompleted(true);
      } catch (error) {
        console.log(error);
      }
    } else {
      gettestSeriesAnswer();
      testSeriesCompletionStatus();
      getCompletionStatus();
      setSaved(true);
      setisCompleted(true);
    }
  };

  const testSeriesCompletionStatus = async () => {
    if (pageId && token) {
      try {
        const res = await testSeriesCompletion(
          currentlayer,
          pathnames[pathnames?.length - 1],
          pageId,
          token
        );
        const data = await res.json();

        settestSeriesCompletionData(data ? data[0] : null);
        setisSubmitted(true);
        setistestSeriesSubmitted(true);
        setisGenerateBtnClicked(false);
        setisShowAnswersClicked(false);

        // setisOnTimeValidationCompleted(true);
      } catch (error) {
        console.log(error);
      }
    }
  };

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
      !isGenerateBtnClicked && formatAnsweredData(data);

      setshowAnswersData(data);
      settestSeriesData(data?.length > 0 && data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    testSeriesCompletionData &&
      Object.values(testSeriesCompletionData)?.length > 0 &&
      !isGenerateBtnClicked &&
      gettestSeriesAnswer();
  }, []);

  return (
    <div className="test-series-prev-next d-flex-jb">
      {isSaved && (
        <SaveSuccessPopUp
          setopen={setSaved}
          open={isSaved}
          submitted={"Submitted"}
        />
      )}
      <div
        className={`test-series-prev-next-prev-btn d-flex-al gap-8 cursor-ptr ${
          testSeriesClicked == 0 && "disabled"
        }`}
        onClick={() => {
          settestSeriesClicked((prev) => prev - 1);
          setcolor((prev) => prev - 1);
        }}>
        <Image src={PrevIcon} alt="alt" width={16} height={16} />
        <button className="cursor-ptr">Previous</button>
      </div>
      <div className="d-flex gap-8">
        <div
          className={`test-series-prev-next-next-btn d-flex-al gap-8 cursor-ptr d-flex-al

            ${
              (testSeriesClicked == testSeriesData?.length - 1 ||
                (clickedIndex && Object.values(clickedIndex).length == 0)) &&
              "disabled"
            }
        `}
          onClick={() => {
            settestSeriesClicked((prev) => prev + 1);
            setcolor((prev) => prev + 1);
          }}>
          <Image src={NextIcon} alt="alt" width={16} height={16} />
          <button className="cursor-ptr">Next</button>
        </div>

        {/* Submit Button: hide if disabled condition is true */}
        {!(
          (testSeriesCompletionData &&
            Object.values(testSeriesCompletionData)?.length > 0 &&
            !isGenerateBtnClicked) ||
          (clickedIndex && Object.values(clickedIndex).length == 0)
        ) && (
          <div className="test-series-prev-next-next-btn cursor-ptr d-flex-al">
            <button
              onClick={() => {
                setShowConfirmSubmitPopup(true);
              }}
              className="cursor-ptr">
              Submit
            </button>
          </div>
        )}
      </div>
      {showConfirmSubmitPopup && (
        <ConfirmExamSubmitPopup
          open={showConfirmSubmitPopup}
          setOpen={setShowConfirmSubmitPopup}
          onConfirm={onTimeMcqSubmit}
          fullScreenRef={fullScreenRef}
        />
      )}
    </div>
  );
};

export default TestSeriesPrevNext;
