"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import "../styles/scss/components/singleMcq.scss";
import Cookies from "js-cookie";
import { usePathname } from "next/navigation";

const Typewriter = dynamic(() => import("../components/typeWriter"), {
  ssr: false,
});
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

import BrainIcon from "../../public/assests/svg/brainIcon.svg";
import ChatLoader from "../../public/assests/gif/chatType.gif";
import Image from "next/image";
import getLessonNotesSingleMcqData from "../helper/apicalls/components/lessonNotesSingleMcq";
import { ctcCompletion } from "../helper/apicalls/common/ctcCompletion";
import ToolTipAndLink from "./toolTipAndLink";

const ConversationalMcq = ({
  name,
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
  const path = usePathname();
  const pathnames = path.split("/").filter((v) => v != "");
  const token = Cookies.get("token");

  const [answeredValues, setansweredValues] = useState(() => {
    if (!content) return [];
    const src = content.content || content;
    if (content?.type === "assertion_reasoning") {
      return [
        {
          assertion: src.assertion,
          reason: src.reason,
          options: src.options || [],
          answer: (src.correct_answer || "").toString().trim().toUpperCase(),
          explanation: src.explanation || "",
        },
      ];
    } else {
      return [
        {
          question: src.question,
          options: src.options || [],
          answer: (src.answer || src.correct_answer || "")
            .toString()
            .trim()
            .toUpperCase(),
          explanation: src.explanation || "",
        },
      ];
    }
  });

  const [crtAnswer, setcrtAnswer] = useState(
    (
      content?.content?.correct_answer ||
      content?.correct_answer ||
      content?.content?.answer ||
      content?.answer ||
      ""
    )
      .toString()
      .trim()
      .toUpperCase()
  );

  const [choosedIndex, setchoosedIndex] = useState(-1);
  const [choosedOption, setchoosedOption] = useState("");
  const [isComplete, setisComplete] = useState(false);
  const [explanation, setexplanation] = useState(
    content?.content?.explanation || content?.explanation || ""
  );
  const [isSubmit, setIsSubmit] = useState(null);
  const [isLoading, setisLoading] = useState(false);
  const [selectedRadioValue, setSelectedRadioValue] = useState("");
  const [submittedFlag, setSubmittedFlag] = useState(false);

  const skipApplyCompletionRef = useRef(false);

  const isHavePermission = componentsPermissionData?.some(
    (v) => v?.name === "CTC"
  );

  const normalizeOptionKey = (opt) =>
    (opt || "").toString().trim().toUpperCase();

  const validate = async (value, indx) => {
    setIsSubmit(null);
    if (path.includes("/saved")) {
      setOpenType("restriction");
      setOpenCommon(true);
      return false;
    }
    if (!token) {
      setOpenType("login");
      setOpenCommon(true);
      return false;
    }
    if (!isHavePermission) {
      setOpenType("subscription");
      setOpenCommon(true);
      return false;
    }

    setchoosedIndex(indx);
    setchoosedOption(value);
    setisComplete(true);
    setSubmittedFlag(false);
    return true;
  };

  const getOption = (optionIndex) =>
    optionIndex === 0
      ? "A"
      : optionIndex === 1
      ? "B"
      : optionIndex === 2
      ? "C"
      : "D";

  const ctcCompletionFunc = async (e, selectedIndex) => {
    e.preventDefault();
    try {
      const clickedIndex = crtAnswer
        ? crtAnswer.toUpperCase().charCodeAt(0) - 65
        : 0;

      const postData = {
        layer: currentlayer,
        key: pathnames[pathnames?.length - 1],
        [`${currentlayer}_page`]: pageId,
        type: content?.type,
        sequence: index,
        completed: true,
        mark: selectedIndex === clickedIndex ? 1 : 0,
        user_answer: getOption(selectedIndex),
        id: content?.id || "",
      };

      if (
        pagesData &&
        comButClicked != null &&
        pagesData[comButClicked]?.child_pages?.length > 0
      ) {
        postData.child = true;
        postData.parent_page = pagesData[comButClicked]?.id;
      }

      await ctcCompletion(token, postData);

      getCompletionStatus();
      setisComplete(true);
      setchoosedIndex(selectedIndex);

      const opts = answeredValues[0]?.options || [];
      if (opts[selectedIndex]) {
        const selectedVal = Object.values(opts[selectedIndex])[0];
        setchoosedOption(selectedVal);
        setSelectedRadioValue(selectedVal);
      }

      setSubmittedFlag(true);
    } catch (err) {
      console.error(err);
    }
  };

  const getdata = async () => {
    setisLoading(true);

    skipApplyCompletionRef.current = true;

    setisComplete(false);
    setIsSubmit(null);
    setSelectedRadioValue("");
    setchoosedOption("");
    setchoosedIndex(-1);
    setexplanation("");
    setcrtAnswer("");
    setSubmittedFlag(false);

    try {
      const res = await getLessonNotesSingleMcqData(
        content?.type,
        currentlayer,
        pathnames[pathnames?.length - 1],
        token
      );
      const data = await res.json();

      if (data && data[0]) {
        const q = data[0];
        const correctKey = (q.answer || q.correct_answer || "")
          .toString()
          .trim()
          .toUpperCase();

        if (content?.type === "assertion_reasoning") {
          setansweredValues([
            {
              assertion: q.assertion,
              reason: q.reason,
              options: q.options || [],
              answer: correctKey,
              explanation: q.explanation || "",
            },
          ]);
        } else {
          setansweredValues([
            {
              question: q.question,
              options: q.options || [],
              answer: correctKey,
              explanation: q.explanation || "",
            },
          ]);
        }

        setexplanation(q.explanation || "");
        setcrtAnswer(correctKey);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmit(false);
      setSelectedRadioValue("");
      setchoosedOption("");
      setisLoading(false);
      setTimeout(() => {
        skipApplyCompletionRef.current = false;
      }, 60);
    }
  };

  useEffect(() => {
    if (skipApplyCompletionRef.current) return;

    if (ctcCompletionData?.length > 0 && answeredValues?.length > 0) {
      const matched = ctcCompletionData.find((d) => d.sequence === index);
      if (matched?.completed) {
        setisComplete(true);
        const answeredOptionKey = (matched.user_answer || "")
          .toString()
          .trim()
          .toUpperCase();
        const optionsList = answeredValues[0]?.options || [];
        const selectedInd = optionsList.findIndex(
          (option) =>
            normalizeOptionKey(Object.keys(option)[0]) === answeredOptionKey
        );
        if (selectedInd !== -1) {
          const selectedValue = Object.values(optionsList[selectedInd])[0];
          setchoosedIndex(selectedInd);
          setchoosedOption(selectedValue);
          setSelectedRadioValue(selectedValue);
          setSubmittedFlag(true);
        } else {
          setchoosedIndex(-1);
          setchoosedOption("");
          setSelectedRadioValue("");
        }
      } else {
        setisComplete(false);
        setSelectedRadioValue("");
        setchoosedOption("");
        setchoosedIndex(-1);
        setSubmittedFlag(false);
      }
    }
  }, [ctcCompletionData, answeredValues, index]);

  const optionClass = (valObj, optionIndex) => {
    const optionKey = normalizeOptionKey(Object.keys(valObj)[0]);
    const optionValue = Object.values(valObj)[0];
    const correctKey = (answeredValues[0]?.answer || "")
      .toString()
      .trim()
      .toUpperCase();

    if (isComplete) {
      if (choosedIndex === optionIndex) {
        return optionKey === correctKey
          ? "single-mcq-answer correct-answer"
          : "single-mcq-answer wrong-answer";
      }
      if (optionKey === correctKey) {
        return "single-mcq-answer correct-answer";
      }
      return "single-mcq-answer";
    }

    return "single-mcq-answer";
  };

  return (
    <>
      {answeredValues?.length > 0 && (
        <>
          <div className={`d-flex gap-8 ${content?.type === "assertion_reasoning" ? "assertion-reasoning-header" : content?.type === "trueorfalse" ? "true-false-header" : ""}`}>
            <Image src={BrainIcon} alt="alt" width={24} height={24} />
            <p className="single-mcq-title">{name}</p>
            <div
              className={`${
                content.type === "mcq"
                  ? "direct"
                  : content.type === "trueorfalse"
                  ? "application"
                  : "reasoning"
              }-category-container`}>
              <div
                className={`category-wrapper ${
                  content.type === "mcq"
                    ? "direct"
                    : content.type === "trueorfalse"
                    ? "application"
                    : "reasoning"
                }-category-wrapper`}>
                <Image
                  className="category-image"
                  alt="category-image"
                  src={
                    content.type === "trueorfalse"
                      ? "/assests/svg/applicationImg.svg"
                      : content.type === "assertion_reasoning"
                      ? "/assests/svg/reasoningImg.svg"
                      : "/assests/svg/directImg.svg"
                  }
                  width={24}
                  height={24}
                />
                <div
                  className={`question-category ${
                    content.type === "mcq"
                      ? "direct"
                      : content.type === "trueorfalse"
                      ? "application"
                      : "reasoning"
                  }`}>
                  <ToolTipAndLink
                    value={
                      content.type === "mcq"
                        ? "Direct Comprehension"
                        : content.type === "trueorfalse"
                        ? "Clinical Understanding"
                        : "Reasoning Skills"
                    }
                  />
                </div>
              </div>
            </div>
          </div>

          <div
            className="single-mcq-question-container single-mcq-container"
            data-question-type={content?.type}
            key={answeredValues}>
            {answeredValues.map((value, indx) => (
              <div
                className="single-mcq-question-body-container d-flex-col gap-16 w-100"
                key={indx}>
                <div className="assertion-container d-flex-col gap-8">
                  {content?.type === "assertion_reasoning" &&
                    value?.assertion && (
                      <div className="single-mcq-question-container d-flex">
                        <p className="single-mcq-question d-flex gap-8">
                          <span className="question-heading">Assertion</span>
                          {typeof value?.assertion === "object"
                            ? Object.values(value?.assertion)[0]
                            : value?.assertion}
                        </p>
                      </div>
                    )}
                  {content?.type === "assertion_reasoning" && value?.reason && (
                    <div className="single-mcq-question-container d-flex">
                      <p className="single-mcq-question d-flex gap-8">
                        <span className="question-heading">Reason</span>
                        {typeof value?.reason === "object"
                          ? Object.values(value?.reason)[0]
                          : value?.reason}
                      </p>
                    </div>
                  )}
                </div>

                {value?.question && (
                  <div className="single-mcq-question-container d-flex">
                    {content?.type === "trueorfalse" && <span className="true-false-statement-label">Statement</span>}
                    <p className="single-mcq-question">
                      {typeof value?.question === "object"
                        ? `${content?.type === "trueorfalse" ? "" : "1. "}${Object.values(value?.question)[0]}`
                        : `${content?.type === "trueorfalse" ? "" : "1. "}${value?.question}`}
                    </p>
                  </div>
                )}

                {content?.type === "assertion_reasoning" && <p className="assertion-reasoning-options-title">Choose one answer</p>}
                <div
                  className={`single-mcq-options-container d-flex-col d-flex-al w-100 ${
                    isComplete ? "disabled" : ""
                  }`}>
                  <FormControl className="single-mcq-answer-options">
                    <RadioGroup
                      aria-label={content?.type === "trueorfalse" ? "Is this statement true or false?" : undefined}
                      name={`radio-buttons-group-${currentlayer}-${index}`}
                      value={selectedRadioValue}
                      // onChange={(e) => {
                      //   if (isComplete) return;
                      //   const selectedVal = e.target.value;
                      //   setSelectedRadioValue(selectedVal);
                      //   const selectedIndex = value.options.findIndex(
                      //     (option) => Object.values(option)[0] === selectedVal
                      //   );
                      //   setIsSubmit({ value: selectedVal, ind: selectedIndex });
                      // }}
                      onChange={async (e) => {
                        if (!token) {
                          setOpenType("login");
                          setOpenCommon(true);
                          return false;
                        }
                        if (!isHavePermission) {
                          setOpenCommon(true);
                          setOpenType("subscription");
                          return;
                        }
                        if (token) {
                          const selectedVal = e.target.value;
                          setSelectedRadioValue(selectedVal);
                          const selectedIndex = value.options.findIndex(
                            (option) => Object.values(option)[0] === selectedVal
                          );
                          setIsSubmit({
                            value: selectedVal,
                            ind: selectedIndex,
                          });
                        } else {
                          const result = await validate(
                            isSubmit?.value,
                            isSubmit?.ind
                          );
                        }
                      }}>
                      {value?.options?.map((val, key) => {
                        const optionValue = Object.values(val)[0];
                        return (
                          <div key={key} className={optionClass(val, key)}>
                            <FormControlLabel
                              value={optionValue}
                              control={
                                <Radio
                                  {...(content?.type === "assertion_reasoning" ? {
                                    icon: <span className="assertion-option-letter" aria-hidden="true">{normalizeOptionKey(Object.keys(val)[0])}</span>,
                                    checkedIcon: <span className="assertion-option-letter assertion-option-letter-selected" aria-hidden="true">{normalizeOptionKey(Object.keys(val)[0])}</span>,
                                  } : {})}
                                  sx={{
                                    "&.Mui-checked": { color: "#00A575" },
                                    color: "var(--optionsColor)",
                                  }}
                                />
                              }
                              label={optionValue}
                              sx={{ color: "var(--commonBlackTextColor)" }}
                            />
                          </div>
                        );
                      })}
                    </RadioGroup>
                  </FormControl>
                </div>

                {isSubmit && !isComplete && (
                  <div className="d-flex" style={{ alignSelf: "flex-end" }}>
                    <button
                      onClick={async (e) => {
                        const ok = await validate(
                          isSubmit?.value,
                          isSubmit?.ind
                        );
                        if (ok) {
                          ctcCompletionFunc(e, isSubmit?.ind);
                        }
                      }}
                      className="single-mcq-get-more-btn cursor-ptr">
                      Submit
                    </button>
                  </div>
                )}

                {isComplete && <hr />}

                {isComplete && (
                  <div className="d-flex-col gap-8">
                    <div className="single-mcq-explanation-container w-100 d-flex-col gap-8">
                      <p className="single-mcq-explanation-title">
                        Explanation
                      </p>
                      <div className="single-mcq-explanation-content">
                        <Typewriter text={explanation} />
                      </div>
                    </div>

                    <button
                      className="single-mcq-get-more-btn cursor-ptr"
                      onClick={() => getdata()}>
                      {content?.type === "assertion_reasoning"
                        ? "Dive into More Assertions"
                        : content?.type === "mcq"
                        ? "Challenge Yourself More"
                        : content?.type === "trueorfalse"
                        ? "Reveal More Truths"
                        : "Get More"}
                    </button>
                  </div>
                )}
              </div>
            ))}
            {isLoading && (
              <Image src={ChatLoader} width={36} height={36} alt="" />
            )}
          </div>
        </>
      )}
    </>
  );
};

export default ConversationalMcq;
