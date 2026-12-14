// "use client";

// import dynamic from "next/dynamic";
// import Image from "next/image";
// import React, { useState, useEffect } from "react";
// import "../styles/scss/components/conversationalAnalysis.scss";
// import {
//   getConversationAnalysisData,
//   conversationAnalysisValidationApi,
// } from "../helper/apicalls/components/conversationalAnalysis";
// import { usePathname } from "next/navigation";
// import Cookies from "js-cookie";
// import AnalysisSubmitIcon from "../../public/assests/svg/messageIcon.svg";
// import OnTimeLoader from "../../public/assests/gif/ontimeLoader.gif";
// import BrainIcon from "../../public/assests/svg/brainIcon.svg";
// import ToolTipAndLink from "./toolTipAndLink";
// import { ctcCompletion } from "../helper/apicalls/common/ctcCompletion";
// const ConversationalChat = dynamic(() => import("./conversationalChat"), {
//   ssr: false,
// });
// // import LoginIndicationPopUp from './loginIndicationPopUp';
// // import SuggestionIcon from "../../public/assests/svg/suggestionIcon.svg";
// // import Typewriter from "./typeWriter";

// const ConversationalAnalysis = ({
//   conversationalId,
//   content,
//   currentlayer,
//   componentsPermissionData,
//   name,
//   setOpenCommon,
//   setOpenType,
//   pageId,
//   index,
//   comButClicked,
//   pagesData,
//   getCompletionStatus,
//   ctcCompletionData,
// }) => {
//   const token = Cookies.get("token");
//   const componentId = conversationalId && conversationalId[0]?.id;
//   const path = usePathname();
//   const pathnames = path?.split("/").filter((val) => val != "");
//   const [conversationalData, setconversationalData] = useState();
//   const [answer, setanswer] = useState("");
//   // const [isNextActive, setisNextActive] = useState(null);
//   const [isLoading, setisLoading] = useState(false);
//   const [IsNeedHelpAskedBefore, setIsNeedHelpAskedBefore] = useState(false);
//   const [isAnswerRevealed, setIsAnswerRevealed] = useState(false);

//   // const [isFieldChange, setisFieldChange] = useState(false);
//   const [answeredValues, setansweredValues] = useState([
//     {
//       system: content?.content ? content?.content?.question : content?.question,
//     },
//   ]);
//   const [first, setfirst] = useState(0);
//   const [isComplete, setisComplete] = useState(false);
//   const [totalMarks, settotalMarks] = useState(0);
//   const [crtAnswer, setcrtAnswer] = useState("");
//   const [isInitialCall, setIsInitialCall] = useState(true);
//   const [history, setHistory] = useState([]);
//   const [lastSystemPrompt, setLastSystemPrompt] = useState(
//     content?.content ? content?.content?.question : content?.question
//   );
//   const [isCorrect, setIsCorrect] = useState(false); // Track if mark === 1

//   // const [openLoginIndicationPopup, setOpenLoginIndicationPopup] =
//   //   useState(false);
//   const isHavePermission = componentsPermissionData?.some(
//     (val) => val?.name == "CTC"
//   );
//   const handleChange = (e) => {
//     setanswer(e.target.value);
//   };
//   const getdata = async () => {
//     setisLoading((prev) => !prev);
//     // if (first == 0) setfirst((prev) => prev + 1);
//     // if (first < 4) {
//     setisComplete(false);
//     setfirst(0);
//     setIsAnswerRevealed(false); // Reset when new conversation starts
//     try {
//       const res = await getConversationAnalysisData(
//         "analysis",
//         pathnames[pathnames?.length - 1],
//         currentlayer,
//         token
//       );
//       const data = await res.json();
//       setanswer("");
//       // setisNextActive(null);
//       // setisFieldChange(null);
//       setconversationalData(data);
//       setansweredValues((prev) => [
//         ...prev,
//         data?.length && { system: `${data[0]?.question}` },
//       ]);
//       // setfirst((prev) => prev + 1);

//       setIsNeedHelpAskedBefore(false);
//     } catch (error) {
//       console.log(error);
//     }
//     // }

//     setisLoading((prev) => !prev);
//   };
//   const getHintOrValidate = async (conversationaldata) => {
//     setisLoading((prev) => !prev);
//     try {
//       const res = await conversationAnalysisValidationApi(
//         pathnames[pathnames?.length - 1],
//         "analysis_validation",
//         currentlayer,
//         conversationaldata,
//         token
//       );
//       const data = await res.json();
//       const result = data[0].result;
//       const mark = data[0].mark || 0;
//       return { validateddata: result, mark };
//     } catch (error) {
//       console.log(error);
//     } finally {
//       setisLoading((prev) => !prev);
//     }
//   };

//   const ctcCompletionFunc = async (marks) => {
//     try {
//       let postData = {
//         layer: currentlayer,
//         key: pathnames[pathnames?.length - 1],
//         [`${currentlayer}_page`]: pageId,
//         type: content?.type,
//         sequence: index,
//         completed: true,
//         mark: marks,
//         user_answer: answer,
//         id: content?.id || "",
//       };

//       if (
//         pagesData &&
//         comButClicked &&
//         pagesData[comButClicked]?.child_pages?.length > 0
//       ) {
//         postData.child = true;
//         postData.parent_page = pagesData[comButClicked]?.id;
//       }

//       await ctcCompletion(token, postData);
//       getCompletionStatus();
//     } catch (error) {
//       console.log(error);
//     }
//   };

//   const handleNeedHelp = async (conversationalData, hintOrAnswerOrNext) => {
//     if (path.includes("/saved")) {
//       setOpenType("restriction");
//       setOpenCommon(true);
//       setanswer("");
//       return;
//     }
//     if (!token) {
//       setOpenType("login");
//       setOpenCommon(true);
//       setanswer("");
//       return;
//     }
//     if (!isHavePermission) {
//       setOpenType("subscription");
//       setOpenCommon(true);
//       setanswer("");
//       return;
//     }
//     if (hintOrAnswerOrNext == "hint") {
//       setIsNeedHelpAskedBefore(true);
//       let count = first;
//       count = count + 1;
//       setfirst(count);
//       const data = {
//         question:
//           content && content?.content
//             ? content?.content?.question
//             : content?.question,
//         hint: "give me hint for the above question",
//         interaction: count,
//       };
//       const { validateddata, mark } = await getHintOrValidate(data);
//       if (
//         validateddata
//         // ?.[0]?.hint
//       ) {
//         setansweredValues((prev) => [
//           ...prev,
//           {
//             hint: validateddata && validateddata,
//             // [0]?.hint
//           },
//         ]);
//       }
//       setcrtAnswer(
//         validateddata?.length > 0 && validateddata
//         // [0]?.correctanswer
//       );
//     } else {
//       getdata(componentId);
//     }
//     if (isInitialCall) {
//       ctcCompletionFunc(0);
//     }
//   };
//   const handleValidate = async (
//     conversationalData,
//     value,
//     hintOrAnswerOrNext,
//     isgiveanswer
//   ) => {
//     if (path.includes("/saved")) {
//       setOpenType("restriction");
//       setOpenCommon(true);
//       setanswer("");
//       return;
//     }
//     if (!token) {
//       setOpenType("login");
//       setOpenCommon(true);
//       setanswer("");
//       return;
//     }
//     if (!isHavePermission) {
//       setOpenType("subscription");
//       setOpenCommon(true);
//       setanswer("");
//       return;
//     }
//     if (value?.length == 0 && !isgiveanswer) return;

//     if (hintOrAnswerOrNext == "answer") {
//       setanswer("");
//       let count = first;
//       count = count + 1;
//       isgiveanswer ? setfirst(4) : setfirst(count);
//       setisComplete(true);

//       const youMessage = lastSystemPrompt;
//       const newExchange = {
//         you: youMessage,
//         doctor: value,
//         interaction: count,
//       };

//       const payload = [...history, newExchange];

//       const { validateddata, mark } = await getHintOrValidate(payload);

//       if (mark === 1) {
//         setHistory([newExchange]);
//         setIsCorrect(true);
//       } else {
//         setHistory(payload);
//         setIsCorrect(false);
//       }

//       setcrtAnswer(validateddata?.length > 0 && validateddata);

//       const conversationArray = [];
//       validateddata?.length &&
//         conversationArray.push({
//           systemres: validateddata,
//         });
//       setansweredValues((prev) => [
//         ...prev,
//         { user: value },
//         ...conversationArray,
//       ]);

//       if (validateddata && typeof validateddata === "string") {
//         setLastSystemPrompt(validateddata);
//       } else if (
//         Array.isArray(validateddata) &&
//         validateddata.length > 0 &&
//         validateddata[0].result
//       ) {
//         setLastSystemPrompt(validateddata[0].result);
//       }

//       if (isInitialCall) {
//         ctcCompletionFunc(mark);
//       }
//       setisComplete(false);
//     } else {
//       if (isInitialCall) {
//         ctcCompletionFunc(0);
//       }
//     }
//     if (isgiveanswer && value === "Give answer") {
//       setIsAnswerRevealed(true);
//     }
//     if (value === "Give answer") {
//       setIsInitialCall(false);
//     }
//   };

//   const handleEnter = (e) => {
//     if (e.key == "Enter") {
//       handleValidate(content, answer && answer.trim(), "answer");
//     }
//   };

//   useEffect(() => {
//     console.log("isCorrect changed:", history);
//   }, [history]);

//   return (
//     answeredValues?.length > 0 && (
//       <div className="conversational-analysis-container d-flex-col gap-8 w-100">
//         <div className="conversational-analysis-container-title w-100 d-flex-al gap-8">
//           <Image src={BrainIcon} alt="" width={24} height={24} />
//           {name}

//           <div className="reasoning-category-container">
//             <div className={`category-wrapper reasoning-category-wrapper`}>
//               <Image
//                 className="category-image"
//                 alt="category-image"
//                 src={"/assests/svg/reasoningImg.svg"}
//                 width={24}
//                 height={24}
//               />
//               <div className={`question-category reasoning`}>
//                 <ToolTipAndLink value={"Reasoning Skills"} />
//               </div>
//             </div>
//           </div>
//         </div>
//         {/* {openLoginIndicationPopup && (
//           <LoginIndicationPopUp
//             openLoginIndicationPopup={openLoginIndicationPopup}
//             setOpenLoginIndicationPopup={setOpenLoginIndicationPopup}
//           />
//         )} */}
//         <ConversationalChat
//           answeredValues={answeredValues}
//           isLoading={isLoading}
//           IsNeedHelpAskedBefore={IsNeedHelpAskedBefore}
//           handleNeedHelp={handleNeedHelp}
//           conversationalData={conversationalData}
//           crtAnswer={crtAnswer}
//         />

//         {!isCorrect && !isAnswerRevealed && (
//           <div
//             className={
//               "conversational-analysis-container-answer d-flex-jb d-flex-al w-100"
//             }>
//             <input
//               type="text"
//               placeholder="Ask a logical Question"
//               onChange={handleChange}
//               value={answer}
//               disabled={isComplete}
//               onKeyDown={(e) => handleEnter(e)}
//             />
//             {isLoading ? (
//               <Image
//                 src={OnTimeLoader}
//                 alt="alt"
//                 width={32}
//                 height={32}
//                 className="cursor-ptr"
//               />
//             ) : (
//               <Image
//                 src={AnalysisSubmitIcon}
//                 alt=""
//                 width={20}
//                 height={20}
//                 onClick={() =>
//                   handleValidate(
//                     conversationalData,
//                     answer && answer.trim(),
//                     "answer"
//                   )
//                 }
//                 disabled={isComplete}
//                 className="cursor-ptr"
//               />
//             )}
//           </div>
//         )}
//         <div className="d-flex-al gap-8">
//           {typeof IsNeedHelpAskedBefore == "boolean" &&
//             !IsNeedHelpAskedBefore &&
//             !isLoading &&
//             !isCorrect &&
//             !isAnswerRevealed && (
//               <button
//                 className="conversation-history-container-help-btn cursor-ptr odd-chat-text"
//                 onClick={() => handleNeedHelp(conversationalData, "hint")}>
//                 Need help?
//               </button>
//             )}
//           {!isLoading && !isCorrect && !isAnswerRevealed && (
//             <button
//               className="conversation-history-container-help-btn cursor-ptr odd-chat-text"
//               onClick={(e) => {
//                 handleValidate(content, "Give answer", "answer", true);
//               }}>
//               Give diagnosis
//             </button>
//           )}
//         </div>

//         {(isCorrect || isAnswerRevealed) && (
//           <div className="conversational-analysis-container-crt-answer d-flex-col gap-8">
//             <button
//               className="conversational-analysis-get-more-btn cursor-ptr"
//               onClick={() => {
//                 getdata();
//                 setIsCorrect(false);
//                 setIsAnswerRevealed(false);
//               }}>
//               Access More Conversation{" "}
//             </button>
//           </div>
//         )}
//       </div>
//     )
//   );
// };

// export default ConversationalAnalysis;

"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import React, { useState, useEffect } from "react";
import "../styles/scss/components/conversationalAnalysis.scss";
import {
  getConversationAnalysisData,
  conversationAnalysisValidationApi,
} from "../helper/apicalls/components/conversationalAnalysis";
import { usePathname } from "next/navigation";
import Cookies from "js-cookie";
import AnalysisSubmitIcon from "../../public/assests/svg/messageIcon.svg";
import OnTimeLoader from "../../public/assests/gif/ontimeLoader.gif";
import BrainIcon from "../../public/assests/svg/brainIcon.svg";
import ToolTipAndLink from "./toolTipAndLink";
import { ctcCompletion } from "../helper/apicalls/common/ctcCompletion";

const ConversationalChat = dynamic(() => import("./conversationalChat"), {
  ssr: false,
});

const ConversationalAnalysis = ({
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
        "analysis",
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

  const getHintOrValidate = async (payload) => {
    setIsLoading(true);
    try {
      const res = await conversationAnalysisValidationApi(
        pathnames[pathnames?.length - 1],
        "analysis_validation",
        currentlayer,
        payload,
        token
      );
      const data = await res.json();
      const result = data[0]?.result;
      const mark = data[0]?.mark || 0;
      return { validateddata: result, mark };
    } catch (error) {
      console.log(error);
      return { validateddata: "", mark: 0 };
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
      const count = first + 1;
      setFirst(count);

      const data = {
        question: content?.content?.question || content?.question || "Question",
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
    isGiveAnswer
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

    if (value?.length == 0 && !isGiveAnswer) return;

    if (isGiveAnswer && value === "Give answer") {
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

    if (hintOrAnswerOrNext === "answer") {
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
    if (e.key === "Enter") {
      handleValidate(content, answer && answer.trim(), "answer");
    }
  };

  useEffect(() => {
    if (ctcCompletionData?.length > 0) {
      const matched = ctcCompletionData.find((d) => d.sequence === index);

      if (matched?.completed && matched.type === "conversation") {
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
          {name}
          <div className="reasoning-category-container">
            <div className="category-wrapper reasoning-category-wrapper">
              <Image
                className="category-image"
                alt="category-image"
                src={"/assests/svg/reasoningImg.svg"}
                width={24}
                height={24}
              />
              <div className="question-category reasoning">
                <ToolTipAndLink value={"Reasoning Skills"} />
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
              onKeyDown={handleEnter}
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
              Give diagnosis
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
              Access More Conversation
            </button>
          </div>
        )}
      </div>
    )
  );
};

export default ConversationalAnalysis;
