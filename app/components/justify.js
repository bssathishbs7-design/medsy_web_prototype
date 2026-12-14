"use client";

import Image from "next/image";
import React, { useEffect, useState } from "react";
import AnalysisSubmitIcon from "../../public/assests/svg/messageIcon.svg";
import "../styles/scss/components/conversationalAnalysis.scss";
import {
  getConversationAnalysisData,
  conversationAnalysisValidationApi,
} from "../helper/apicalls/components/conversationalAnalysis";
import { usePathname } from "next/navigation";
import OnTimeLoader from "../../public/assests/gif/ontimeLoader.gif";
import dynamic from "next/dynamic";
import Cookies from "js-cookie";
import BrainIcon from "../../public/assests/svg/brainIcon.svg";
import { ctcCompletion } from "../helper/apicalls/common/ctcCompletion";
import ToolTipAndLink from "./toolTipAndLink";

const ConversationalChat = dynamic(() => import("./conversationalChat"), {
  ssr: false,
});

const Justify = ({
  conversationalId,
  content,
  currentlayer,
  componentsPermissionData,
  name,
  setOpenCommon,
  setOpenType,
  pageId,
  index,
  comButClicked,
  pagesData,
  getCompletionStatus,
  ctcCompletionData,
}) => {
  const token = Cookies.get("token");
  const path = usePathname();
  const pathnames = path?.split("/").filter((val) => val != "");
  const componentId = conversationalId && conversationalId[0]?.id;

  const [conversationalData, setConversationalData] = useState();
  const [answer, setAnswer] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [IsNeedHelpAskedBefore, setIsNeedHelpAskedBefore] = useState(false);
  const [answeredValues, setAnsweredValues] = useState([
    {
      system: content?.content ? content?.content?.question : content?.question,
    },
  ]);
  const [first, setFirst] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [crtAnswer, setCrtAnswer] = useState("");
  const [isInitialCall, setIsInitialCall] = useState(true);
  const [isCorrect, setIsCorrect] = useState(false);
  const [isAnswerRevealed, setIsAnswerRevealed] = useState(false);

  const isHavePermission = componentsPermissionData?.some(
    (val) => val?.name == "CTC"
  );

  const handleChange = (e) => {
    if (token) {
      setAnswer(e.target.value);
    }
    if (!token) {
      setOpenCommon(true);
      setOpenType("login");
    }
    if (!isHavePermission) {
      setOpenCommon(true);
      setOpenType("subscription");
      setAnswer("");
      return;
    }
  };

  const getdata = async () => {
    setIsLoading(true);
    setIsComplete(false);
    setFirst(0);
    setIsAnswerRevealed(false);
    try {
      const res = await getConversationAnalysisData(
        "justify_regeneration",
        pathnames[pathnames?.length - 1],
        currentlayer,
        token
      );
      const data = await res.json();
      setAnswer("");
      setConversationalData(data);
      setAnsweredValues((prev) => [
        ...prev,
        data?.length && { system: `${data[0]?.question}` },
      ]);
      setIsNeedHelpAskedBefore(false);
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  const getHintOrValidate = async (conversationaldata) => {
    setIsLoading(true);
    try {
      const res = await conversationAnalysisValidationApi(
        pathnames[pathnames?.length - 1],
        "justify_validation",
        currentlayer,
        conversationaldata,
        token
      );
      const data = await res.json();
      const result = data[0].result;
      const mark = data[0].mark || 0;
      return { validateddata: result, mark };
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  const ctcCompletionFunc = async (validateddata, marks, doctorValue) => {
    try {
      const userAnswerObject = {
        you: validateddata || "",
        doctor: doctorValue || "",
      };

      let postData = {
        layer: currentlayer,
        key: pathnames[pathnames?.length - 1],
        [`${currentlayer}_page`]: pageId,
        type: content?.type,
        sequence: index,
        completed: true,
        mark: marks,
        user_answer: userAnswerObject,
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

  const handleNeedHelp = async (conversationalData, hintOrAnswerOrNext) => {
    if (path.includes("/saved")) {
      setOpenCommon(true);
      setOpenType("restriction");
      setAnswer("");
      return;
    }
    if (!token) {
      setOpenCommon(true);
      setOpenType("login");
      setAnswer("");
      return;
    }
    if (!isHavePermission) {
      setOpenCommon(true);
      setOpenType("subscription");
      setAnswer("");
      return;
    }
    if (hintOrAnswerOrNext == "hint") {
      setIsNeedHelpAskedBefore(true);
      let count = first + 1;
      setFirst(count);
      const data = {
        question:
          content && content?.content
            ? content?.content?.question
            : content?.question,
        hint: "give me hint for the above question",
        attempt: count,
      };
      const { validateddata, mark } = await getHintOrValidate(data);
      if (validateddata) {
        setAnsweredValues((prev) => [
          ...prev,
          {
            hint: validateddata,
          },
        ]);
      }
      setCrtAnswer(validateddata?.length > 0 && validateddata);

      if (isInitialCall) {
        await ctcCompletionFunc(validateddata, mark, "Need help");
        setIsInitialCall(false);
      }
    } else {
      getdata(componentId);
    }
  };

  const handleValidate = async (
    conversationalData,
    value,
    hintOrAnswerOrNext,
    isgiveanswer
  ) => {
    if (path.includes("/saved")) {
      setOpenCommon(true);
      setOpenType("restriction");
      setAnswer("");
      return;
    }
    if (!token) {
      setOpenCommon(true);
      setOpenType("login");
      setAnswer("");
      return;
    }
    if (!isHavePermission) {
      setOpenCommon(true);
      setOpenType("subscription");
      setAnswer("");
      return;
    }

    if (value?.length == 0 && !isgiveanswer) return;

    if (isgiveanswer && value === "Give answer") {
      setIsAnswerRevealed(true);

      const data = [
        {
          question:
            content?.content?.question || content?.question || "Question",
          answer: "Give answer",
        },
      ];

      const { validateddata, mark } = await getHintOrValidate(data);
      setCrtAnswer(validateddata?.length > 0 && validateddata);

      setAnsweredValues((prev) => [
        ...prev,
        { user: "Give answer" },
        { systemres: validateddata },
      ]);

      if (isInitialCall) {
        await ctcCompletionFunc(validateddata, mark, "Give answer");
        setIsInitialCall(false);
      }
      return;
    }

    if (hintOrAnswerOrNext == "answer") {
      setAnswer("");
      setIsComplete(true);
      const data = [
        {
          question:
            content?.content?.question || content?.question || "Question",
          answer: value,
        },
      ];

      const { validateddata, mark } = await getHintOrValidate(data);
      setCrtAnswer(validateddata?.length > 0 && validateddata);

      const conversationArray = [];
      validateddata?.length &&
        conversationArray.push({
          systemres: validateddata,
        });
      setAnsweredValues((prev) => [
        ...prev,
        { user: value },
        ...conversationArray,
      ]);

      if (isInitialCall) {
        await ctcCompletionFunc(validateddata, mark, value);
        setIsInitialCall(false);
      }
      setIsComplete(false);
    }
  };

  const handleEnter = (e) => {
    if (e.key == "Enter") {
      handleValidate(content, answer && answer.trim(), "answer");
    }
  };

  useEffect(() => {
    if (ctcCompletionData?.length > 0) {
      const matched = ctcCompletionData.find((d) => d.sequence === index);

      if (matched?.completed && matched.type === "justify") {
        const question =
          content?.content?.question || content?.question || "Question";

        if (
          matched.user_answer &&
          typeof matched.user_answer === "object" &&
          ("doctor" in matched.user_answer || "you" in matched.user_answer)
        ) {
          setAnsweredValues([
            { system: question },
            { user: matched.user_answer.doctor || "" },
            { systemres: matched.user_answer.you || "" },
          ]);
          setIsCorrect(true);
          setIsAnswerRevealed(true);
        } else {
          setAnsweredValues([{ system: question }]);
        }
      } else {
        setAnsweredValues([
          {
            system: content?.content
              ? content?.content?.question
              : content?.question,
          },
        ]);
      }
    }
  }, [ctcCompletionData, index]);

  return (
    answeredValues?.length > 0 && (
      <div className="conversational-analysis-container d-flex-col gap-8 w-100">
        <div className="conversational-analysis-container-title w-100 d-flex-al gap-8">
          <Image src={BrainIcon} alt="" width={24} height={24} />
          {name}{" "}
          <div className="reasoning-category-container">
            <div className="category-wrapper critical_thinking-category-wrapper">
              <Image
                className="category-image"
                alt="category-image"
                src={"/assests/svg/criticalThinkingImg.svg"}
                width={24}
                height={24}
              />
              <div className="question-category critical_thinking">
                <ToolTipAndLink value={"Critical Thinking"} />
              </div>
            </div>
          </div>
        </div>

        <ConversationalChat
          answeredValues={answeredValues}
          isLoading={isLoading}
          IsNeedHelpAskedBefore={IsNeedHelpAskedBefore}
          handleNeedHelp={handleNeedHelp}
          conversationalData={conversationalData}
          crtAnswer={crtAnswer}
        />

        {!isCorrect && !isAnswerRevealed && (
          <div className="conversational-analysis-container-answer d-flex-jb d-flex-al w-100">
            <input
              type="text"
              placeholder="Ask a logical Question"
              onChange={handleChange}
              value={answer}
              disabled={isComplete}
              onKeyDown={(e) => handleEnter(e)}
            />
            {isLoading ? (
              <Image
                src={OnTimeLoader}
                alt="alt"
                width={32}
                height={32}
                className="cursor-ptr"
              />
            ) : (
              <Image
                src={AnalysisSubmitIcon}
                alt=""
                width={20}
                height={20}
                onClick={() =>
                  handleValidate(
                    conversationalData,
                    answer && answer.trim(),
                    "answer"
                  )
                }
                disabled={isComplete}
                className="cursor-ptr"
              />
            )}
          </div>
        )}

        <div className="d-flex-al gap-8">
          {!IsNeedHelpAskedBefore &&
            !isLoading &&
            !isCorrect &&
            !isAnswerRevealed && (
              <button
                className="conversation-history-container-help-btn cursor-ptr odd-chat-text"
                onClick={() => handleNeedHelp(conversationalData, "hint")}>
                Need help?
              </button>
            )}
          {!isLoading && !isCorrect && !isAnswerRevealed && (
            <button
              className="conversation-history-container-help-btn cursor-ptr odd-chat-text"
              onClick={() =>
                handleValidate(content, "Give answer", "answer", true)
              }>
              Give answer
            </button>
          )}
        </div>

        {(isCorrect || isAnswerRevealed) && (
          <div className="conversational-analysis-container-crt-answer d-flex-col gap-8">
            <button
              className="conversational-analysis-get-more-btn cursor-ptr"
              onClick={() => {
                getdata();
                setIsCorrect(false);
                setIsAnswerRevealed(false);
              }}>
              Explore More Justifications
            </button>
          </div>
        )}
      </div>
    )
  );
};

export default Justify;
