"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Cookies from "js-cookie";
import { testSeriesTimeSpend } from "../helper/apicalls/components/testSeries";
import "../styles/scss/components/mcqQuestion.scss";
const Typewriter = dynamic(() => import("./typeWriter"), { ssr: false });
import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import Image from "next/image";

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

const TestSeriesQuestionPage = ({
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
  isCompleted,
  choosedoption,
  setchoosedoption,
  setIsAnswered,
  clickedIndex,
  setclickedIndex,
  isAnswered,
  istestSeriesSubmitted,
  showAnswersData,
  isShowAnswersClicked,
  isGenerateBtnClicked,
  setResult,
  result,
}) => {
  const token = Cookies.get("token");
  const [answeredQnsStatus, setansweredQnsStatus] = useState({});

  const messagesEndRef = useRef(null);

  //   useEffect(() => {
  //     scrollToBottom();
  //   }, [clickedIndex]);

  const addTimeSpend = () => {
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
  };

  useEffect(() => {
    (isShowAnswersClicked || isGenerateBtnClicked) && addTimeSpend();
  }, [clicked]);

  const layer_page =
    currentlayer == "layer3"
      ? "layer3_page"
      : currentlayer == "layer2"
      ? "layer2_page"
      : currentlayer == "layer1"
      ? "layer1_page"
      : "subject_page";

  const updateTimeSpend = async (timespend, key, isCorrect, index, e) => {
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
          category: data[clicked]?.category,
          question_no: clicked + 1,
        },
      },
    };

    try {
      await testSeriesTimeSpend(payloaddata, currentlayer, layerKey, token);
      const answerQns = answeredQnsStatus.find(
        (val) => Object.keys(val)[0] == key
      );
      if (isCorrect && !choosedoption[`${key}`]) {
      }
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    if (answeredQnsStatus[`${clicked}`]) {
      settotalMarks((prev) => prev + 1);
    }
  }, [answeredQnsStatus]);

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
        : "D";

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

  return (
    data?.length > 0 &&
    data?.map((val, indx) => {
      // const options = Array.isArray(val?.options)
      //   ? {}
      //   : Object.values(val?.options);

      let options = {};

      if (Array.isArray(val.options)) {
        options = val.options.map((data) => Object.values(data));
      } else {
        options = Object?.values(val.options);
      }

      // const options = isValidOptions ? Object.values(val.options) : [];
      const optKeys = Object?.keys(val?.options);
      const answerIndex =
        val?.answer === "A"
          ? 0
          : val?.answer === "B"
          ? 1
          : val?.answer === "C"
          ? 2
          : 3;

      return clicked === indx ? (
        <div className={`mcq-question-container `} key={indx}>
          <div className="mcq-header-container">
            <div className="category-container">
              <div
                className={`category-wrapper ${val.category}-category-wrapper`}>
                {categoryImageFunc(val?.category) && (
                  <Image
                    className="category-image"
                    alt="category-image"
                    src={categoryImageFunc(val?.category)}
                    width={24}
                    height={24}
                  />
                )}
                <div className={`question-category ${val.category}`}>
                  {getCategoryDisplayName(val?.category)}
                </div>
              </div>
            </div>
          </div>
          <div className="question-container">
            {val?.question?.length > 0 && (
              <p className="question d-flex-col gap-8">
                {clicked + 1}. {val?.question}
                {!isAnswered[indx] &&
                  !val?.user_answer &&
                  showAnswersData?.length > 0 &&
                  !isGenerateBtnClicked && (
                    <span style={{ color: "red" }}>Not Attended</span>
                  )}
              </p>
            )}
          </div>
          <div
            className={`answer-container ${
              showAnswersData?.length > 0 && !isGenerateBtnClicked && "disabled"
            }`}>
            <FormControl className="answer-options">
              <RadioGroup
                aria-labelledby="demo-radio-buttons-group-label"
                name="radio-buttons-group"
                value={choosedoption[clicked] || ""}>
                {options?.length > 0 &&
                  options?.map((val, key) => {
                    const isCorrect = key === answerIndex;
                    const isSelected = key === clickedIndex[clicked];

                    return (
                      <div
                        className="answer"
                        key={key}
                        onClick={(e) => {
                          // setmcqSelectedOptions((prev) => ({
                          //   ...prev,
                          //   [indx]: val,
                          // }));
                          setansweredQnsStatus((prev) => ({
                            ...prev,
                            [indx]: isCorrect ? isCorrect : false,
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
                            indx,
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
                          border:
                            showAnswersData?.length > 0 &&
                            isAnswered[clicked] &&
                            !isGenerateBtnClicked
                              ? isSelected
                                ? isCorrect
                                  ? "1px solid #00A575"
                                  : "1px solid red"
                                : isCorrect
                                ? "1px solid #00A575"
                                : "1px solid transparent"
                              : showAnswersData?.length > 0 &&
                                !isGenerateBtnClicked
                              ? isCorrect
                                ? "1px solid #00A575"
                                : "1px solid transparent"
                              : clickedIndex[indx] == key
                              ? "1px solid #00A575"
                              : "1px solid transparent",
                        }}>
                        <FormControlLabel
                          // value={val || ""}
                          value={Array.isArray(val) ? val[0] || "" : val || ""}
                          control={
                            <Radio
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
          {isAnswered[clicked] &&
            istestSeriesSubmitted &&
            isShowAnswersClicked && (
              <div className="mcq-explanation-container d-flex-col">
                <p className="mcq-explanation-title">Explanation </p>
                <p className="mcq-explanation-content">
                  <Typewriter text={val?.explanation} />
                </p>
              </div>
            )}
          <div
            ref={messagesEndRef}
            className="mcq-explanation-bottom-scroll-container"
          />
        </div>
      ) : (
        ""
      );
    })
  );
};

export default TestSeriesQuestionPage;
