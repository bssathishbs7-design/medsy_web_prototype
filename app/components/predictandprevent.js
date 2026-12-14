"use client";

import dynamic from "next/dynamic";
import React, { useState } from "react";
import Image from "next/image";

import AnalysisSubmitIcon from "../../public/assests/svg/messageIcon.svg";
import "../styles/scss/components/conversationalAnalysis.scss";
import OnTimeLoader from "../../public/assests/gif/ontimeLoader.gif";
import Brain from "../../public/assests/svg/brainIcon.svg";

import {
  getConversationAnalysisData,
  conversationAnalysisValidationApi,
} from "../helper/apicalls/components/conversationalAnalysis";
import { usePathname } from "next/navigation";
import Cookies from "js-cookie";
const ConversationalChat = dynamic(() => import("./conversationalChat"), {
  ssr: false,
});

const PredictAndPrevent = ({
  conversationalId,
  content,
  currentlayer,
  componentsPermissionData,
  name,
  setOpenCommon,
  setOpenType,
}) => {
  const token = Cookies.get("token");
  const componentId = conversationalId && conversationalId[0]?.id;
  const path = usePathname();
  const pathnames = path?.split("/").filter((val) => val != "");
  const [conversationalData, setconversationalData] = useState();
  const [answer, setanswer] = useState("");
  // const [isNextActive, setisNextActive] = useState(null);
  const [isLoading, setisLoading] = useState(false);
  const [IsNeedHelpAskedBefore, setIsNeedHelpAskedBefore] = useState(false);
  // const [subscriptionOpen, setsubscriptionOpen] = useState(false);

  // const [isFieldChange, setisFieldChange] = useState(false);
  const [answeredValues, setansweredValues] = useState([
    {
      system: content?.content ? content?.content?.question : content?.question,
    },
  ]);
  const [first, setfirst] = useState(0);
  const [isComplete, setisComplete] = useState(false);
  const [totalMarks, settotalMarks] = useState(0);
  const [crtAnswer, setcrtAnswer] = useState("");
  // const [openLoginIndicationPopup, setOpenLoginIndicationPopup] =
  //   useState(false);
  const isHavePermission = componentsPermissionData?.some(
    (val) => val?.name == "CTC"
  );
  const handleChange = (e) => {
    setanswer(e.target.value);
  };
  const getdata = async () => {
    setisLoading((prev) => !prev);
    // if (first == 0) setfirst((prev) => prev + 1);
    // if (first < 4) {
    setisComplete(false);
    setfirst(0);
    try {
      const res = await getConversationAnalysisData(
        "predict_prevent",
        pathnames[pathnames?.length - 1],
        currentlayer,
        token
      );
      const data = await res.json();
      setanswer("");
      // setisNextActive(null);
      // setisFieldChange(null);
      setconversationalData(data);
      setansweredValues((prev) => [
        ...prev,
        data?.length && { system: `${data[0]?.question}` },
      ]);
      // setfirst((prev) => prev + 1);

      setIsNeedHelpAskedBefore(false);
    } catch (error) {
      console.log(error);
    }
    // }

    setisLoading((prev) => !prev);
  };
  const getHintOrValidate = async (conversationaldata) => {
    setisLoading((prev) => !prev);
    try {
      const res = await conversationAnalysisValidationApi(
        pathnames[pathnames?.length - 1],
        "predict_prevent_validate",
        currentlayer,
        conversationaldata,
        token
      );
      const data = await res.json();
      return data;
    } catch (error) {
      console.log(error);
    } finally {
      setisLoading((prev) => !prev);
    }
  };

  const handleNeedHelp = async (conversationalData, hintOrAnswerOrNext) => {
    if (path.includes("/saved")) {
      setOpenType("restriction");
      setOpenCommon(true);
      return;
    }
    if (!token) {
      setOpenType("login");
      setOpenCommon(true);
      return;
    }
    if (!isHavePermission) {
      setOpenType("subscription");
      setOpenCommon(true);
      return;
    }
    if (hintOrAnswerOrNext == "hint") {
      setIsNeedHelpAskedBefore(true);
      let count = first;
      count = count + 1;
      setfirst(count);
      const data = {
        question:
          content && content?.content
            ? content?.content?.question
            : content?.question,
        hint: "give me hint for the above question",
        interaction: count,
      };
      const hintdata = await getHintOrValidate(data);
      if (hintdata && hintdata.length > 0 && hintdata[0]?.hint) {
        setansweredValues((prev) => [
          ...prev,
          {
            hint: hintdata[0].hint,
          },
        ]);
      }
      setcrtAnswer(hintdata?.length > 0 && hintdata[0]?.correctanswer);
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
      setOpenType("restriction");
      setOpenCommon(true);
      return;
    }
    if (!token) {
      setOpenType("login");
      setOpenCommon(true);
      return;
    }
    if (!isHavePermission) {
      setOpenType("subscription");
      setOpenCommon(true);
      return;
    }
    if (value?.length == 0 && !isgiveanswer) return;

    if (hintOrAnswerOrNext == "answer") {
      setanswer("");
      let count = first;
      count = count + 1;
      isgiveanswer ? setfirst(4) : setfirst(count);
      const conversationArray = [];
      setisComplete(true);

      const data = {
        question:
          content && content?.content
            ? content?.content?.question
            : content?.question,
        answer: value,
        interaction: count,
      };

      setansweredValues((prev) => [...prev, { user: value }]);

      const validateddata = await getHintOrValidate(data);
      setcrtAnswer(
        validateddata?.length > 0 && validateddata[0]?.correct_prediction
      );

      // Only push correct_prevention and explanation for 'Give answer'
      if (validateddata?.length) {
        conversationArray.push({
          correct_prediction: validateddata[0]?.correct_prediction,
          correct_prevention: validateddata[0]?.correct_prevention,
          explanation: validateddata[0]?.explanation || "Answer provided",
        });
      }
      setansweredValues((prev) => [...prev, ...conversationArray]);

      // if (validateddata?.length && first < 4) {
      //   validateddata[0]?.validation && settotalMarks((prev) => prev + 1);
      //   getdata(componentId);
      // }

      setisComplete(false);
    }
  };

  const handleEnter = (e) => {
    if (e.key == "Enter") {
      handleValidate(content, answer && answer.trim(), "answer");
    }
  };

  return (
    answeredValues?.length > 0 && (
      <div className="conversational-analysis-container d-flex-col gap-8 w-100">
        <span className="conversational-analysis-container-title w-100 d-flex-al gap-8">
          <Image src={Brain} alt="" width={24} height={24} /> {name}
        </span>
        {/* {subscriptionOpen && (
          <SubscriptionPopup
            subscriptionOpen={subscriptionOpen}
            setsubscriptionOpen={setsubscriptionOpen}
          />
        )}
        {openLoginIndicationPopup && (
          <LoginIndicationPopUp
            openLoginIndicationPopup={openLoginIndicationPopup}
            setOpenLoginIndicationPopup={setOpenLoginIndicationPopup}
          />
        )} */}
        <ConversationalChat
          answeredValues={answeredValues}
          isLoading={isLoading}
          IsNeedHelpAskedBefore={IsNeedHelpAskedBefore}
          handleNeedHelp={handleNeedHelp}
          conversationalData={conversationalData}
          crtAnswer={crtAnswer}
        />

        {first != 4 && (
          <div
            className={
              "conversational-analysis-container-answer d-flex-jb d-flex-al w-100"
            }>
            <input
              type="text"
              placeholder=" Ask a logical Question"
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
          {typeof IsNeedHelpAskedBefore == "boolean" &&
            !IsNeedHelpAskedBefore &&
            first != 4 &&
            !isLoading && (
              <button
                className="conversation-history-container-help-btn cursor-ptr odd-chat-text"
                onClick={() => handleNeedHelp(conversationalData, "hint")}>
                Need help?
              </button>
            )}
          {first != 4 && !isLoading && (
            <button
              className="conversation-history-container-help-btn cursor-ptr odd-chat-text"
              onClick={(e) => {
                handleValidate(content, "Give answer", "answer", true);
              }}>
              Give answer
            </button>
          )}
        </div>

        {crtAnswer?.length > 0 && first == 4 && !isLoading && (
          <div className="conversational-analysis-container-crt-answer d-flex-col gap-8">
            {/* <span className='conversational-analysis-container-crt-answer-text'>
              <strong>
                <Typewriter text={crtAnswer} />
              </strong>
            </span> */}
            <button
              className="conversational-analysis-get-more-btn cursor-ptr"
              onClick={() => getdata()}>
              Get More
            </button>
          </div>
        )}
      </div>
    )
  );
};

export default PredictAndPrevent;
