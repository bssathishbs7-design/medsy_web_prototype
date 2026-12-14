"use client";
import { lessonHeadingComponents, LessonTable, LessonReader, lessonSections, LessonStyles } from "./LessonUI";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "../styles/scss/components/commonMarkDownRenderer.scss";
import { usePathname, useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { jwtDecode } from "jwt-decode";
import getPagesMarkDownData from "../helper/apicalls/components/commonMarkDownRenderer";
import { getDepDiveSummarizeData } from "../helper/apicalls/components/commonMarkDownRenderer";
import saveNotesApi, {
  checkSavedNotesStatus,
  saveNotesSnapShotApi,
  unsaveSavedNotesData,
} from "../helper/apicalls/common/saveNotes";
const GetImagesComponent = dynamic(() => import("./getImages"), { ssr: false });
const GetVideos = dynamic(() => import("./getVideos"), { ssr: false });
const FillInTheBlanksComponent = dynamic(() => import("./fillInTheBlanks"), {
  ssr: false,
});
const ReferenceKeys = dynamic(() => import("./referenceKeys"), { ssr: false });
const CaseChat = dynamic(() => import("./caseChat"), { ssr: false });
const LessonNotesSingleMcq = dynamic(() => import("./SingleMcq"), {
  ssr: false,
});
const ContentRenderer = dynamic(() => import("./contentRenderer"), {
  ssr: false,
});
const LessonNotesChat = dynamic(
  () => import("../components/lessonNotesChatConversation"),
  { ssr: false }
);
const Loader = dynamic(() => import("../loading"), { ssr: false });
const CtCMainPage = dynamic(() => import("./ctcMainPage"), { ssr: false });
const MatchSwap = dynamic(() => import("../components/matchSwap"), {
  ssr: false,
});
const CommonPopupRenderer = dynamic(
  () => import("../components/commonPopupRenderer"),
  { ssr: false }
);
const RelatedQuestions = dynamic(() => import("./relatedQuestions"), {
  ssr: false,
});
const AmazingFact = dynamic(() => import("./amazingFact"), { ssr: false });
const LoginIndicationPopUp = dynamic(() => import("./loginIndicationPopUp"), {
  ssr: false,
});
const SaveSuccessPopUp = dynamic(() => import("./saveSuccessPopUp"), {
  ssr: false,
});
import remarkMath from "remark-math";
import rehypeMathjax from "rehype-mathjax";
// import { MathJax, MathJaxContext } from "better-react-mathjax";
import Image from "next/image";
import saveBtn from "../../public/assests/svg/savedActiveIcon.svg";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { isTokenValid } from "../commonFunction/commonFunction";
import {
  ctcCompletion,
  getCtcCompletionData,
} from "../helper/apicalls/common/ctcCompletion";
import CtcMainPage from "./ctcMainPage";

const Markdown = ({
  course,
  currentlayer,
  currentId,
  pageId,
  token,
  chatData,
  isChatLoading,
  comselectval,
  messagesEndRef,
  studymode,
  componentsPermissionData,
  valContent,
  goToLocation,
  setdeepDiveSummarizeData,
  deepDiveSummarizeType,
  setisDeepDiveHasAccess,
  setisSummarizeHasAccess,
  comButClicked,
  isSaved,
  fullScreenRef,
  pageType,
  index,
  pagesData,
  getCompletionStatus,
  setComButClicked,
}) => {
  console.log("markdoepagr page Id", pageId);

  const path = usePathname();
  const [markDownData, setmarkDownData] = useState([]);
  const [convertedmarkdown, setConvertedMarkdown] = useState([]);
  const [imageVideoJson, setimageVideoJson] = useState([]);
  const [apiControllers, setApiControllers] = useState([]);
  const [openCommon, setOpenCommon] = useState(false);
  const [openType, setOpenType] = useState("");
  const [deepDiveSummarizePayload, setdeepDiveSummarizePayload] = useState([]);
  const [savedNotesStatus, setsavedNotesStatus] = useState([]);
  const [openSuccessPopup, setopenSuccessPopup] = useState(false);
  const [isUnsavePopupOpen, setIsUnsavePopupOpen] = useState(false);
  const [openLoginIndicationPopup, setOpenLoginIndicationPopup] =
    useState(false);
  const [selectedValue, setselectedValue] = useState("Snapshot");
  const [ctcCompletionData, setctcCompletionData] = useState([]);
  const [isLoading, setisLoading] = useState(
    path.includes("/saved") ? false : true
  );
  const router = useRouter();
  const nonObjectContents = useRef([]);

  const [markDownDataWithSequence, setmarkDownDataWithSequence] = useState([]);

  const cancelAllImageVideoRequests = () => {
    apiControllers.forEach((controller) => controller.abort());
    setApiControllers([]);
  };

  const pathnames = path.split("/").filter((val) => val != "");
  const components = {
    image: ({ content, json, imageVideoJson, setimageVideoJson }) =>
      !path.includes("/saved") ? (
        <GetImagesComponent
          json={json}
          content={content}
          markDownDataWithSequence={markDownDataWithSequence}
          setmarkDownDataWithSequence={setmarkDownDataWithSequence}
          imageVideoJson={imageVideoJson}
          setimageVideoJson={setimageVideoJson}
          registerController={(controller) =>
            setApiControllers((prev) => [...prev, controller])
          }
          componentsPermissionData={componentsPermissionData}
          currentlayer={currentlayer}
          setOpenCommon={setOpenCommon}
          setOpenType={setOpenType}
          fullScreenRef={fullScreenRef}
        />
      ) : null,
    video: ({ content, json, imageVideoJson, setimageVideoJson }) =>
      !path.includes("/saved") ? (
        <GetVideos
          content={content}
          json={json}
          markDownDataWithSequence={markDownDataWithSequence}
          setmarkDownDataWithSequence={setmarkDownDataWithSequence}
          imageVideoJson={imageVideoJson}
          setimageVideoJson={setimageVideoJson}
          registerController={(controller) =>
            setApiControllers((prev) => [...prev, controller])
          }
          componentsPermissionData={componentsPermissionData}
          currentlayer={currentlayer}
          setOpenCommon={setOpenCommon}
          setOpenType={setOpenType}
          fullScreenRef={fullScreenRef}
        />
      ) : null,
    conversation: ({ content, index }) => (
      <CaseChat
        component="conversation"
        content={content}
        currentlayer={currentlayer}
        componentsPermissionData={componentsPermissionData}
        name={"Conversational Analysis"}
        setOpenCommon={setOpenCommon}
        setOpenType={setOpenType}
        pageId={pageId}
        index={index}
        comButClicked={comButClicked}
        pagesData={pagesData}
        getCompletionStatus={getCompletionStatus}
        ctcCompletionData={ctcCompletionData}
      />
    ),
    fillups: ({ content }) => (
      <FillInTheBlanksComponent
        content={content}
        currentlayer={currentlayer}
        componentsPermissionData={componentsPermissionData}
        setOpenCommon={setOpenCommon}
        setOpenType={setOpenType}
      />
    ),
    justify: ({ content, index }) => (
      <CaseChat
        component="justify"
        content={content}
        currentlayer={currentlayer}
        componentsPermissionData={componentsPermissionData}
        name={"Justify Content"}
        setOpenCommon={setOpenCommon}
        setOpenType={setOpenType}
        pageId={pageId}
        index={index}
        comButClicked={comButClicked}
        pagesData={pagesData}
        getCompletionStatus={getCompletionStatus}
        ctcCompletionData={ctcCompletionData}
      />
    ),
    mcq: ({ content, index }) => (
      <LessonNotesSingleMcq
        name={"MCQ"}
        currentlayer={currentlayer}
        content={content}
        componentsPermissionData={componentsPermissionData}
        setOpenCommon={setOpenCommon}
        setOpenType={setOpenType}
        pageId={pageId}
        index={index}
        comButClicked={comButClicked}
        pagesData={pagesData}
        getCompletionStatus={getCompletionStatus}
        ctcCompletionData={ctcCompletionData}
      />
    ),
    trueorfalse: ({ content, index }) => (
      <LessonNotesSingleMcq
        name={"True or False"}
        currentlayer={currentlayer}
        content={content}
        componentsPermissionData={componentsPermissionData}
        setOpenCommon={setOpenCommon}
        setOpenType={setOpenType}
        pageId={pageId}
        index={index}
        comButClicked={comButClicked}
        pagesData={pagesData}
        getCompletionStatus={getCompletionStatus}
        ctcCompletionData={ctcCompletionData}
      />
    ),
    assertion_reasoning: ({ content, index }) => (
      <LessonNotesSingleMcq
        name={"Assertion and Reasoning"}
        currentlayer={currentlayer}
        content={content}
        componentsPermissionData={componentsPermissionData}
        setOpenCommon={setOpenCommon}
        setOpenType={setOpenType}
        pageId={pageId}
        index={index}
        comButClicked={comButClicked}
        pagesData={pagesData}
        getCompletionStatus={getCompletionStatus}
        ctcCompletionData={ctcCompletionData}
      />
    ),
    match: ({ content, index }) => (
      <MatchSwap
        currentlayer={currentlayer}
        content={content}
        componentsPermissionData={componentsPermissionData}
        setOpenCommon={setOpenCommon}
        setOpenType={setOpenType}
        pageId={pageId}
        index={index}
        comButClicked={comButClicked}
        pagesData={pagesData}
        getCompletionStatus={getCompletionStatus}
        ctcCompletionData={ctcCompletionData}
      />
    ),
    content: ({ content }) => (
      <ContentRenderer
        content={content}
        componentsPermissionData={componentsPermissionData}
      />
    ),
    relatedQuestions: ({ content }) => (
      <RelatedQuestions
        content={content}
        currentlayer={currentlayer}
        componentsPermissionData={componentsPermissionData}
      />
    ),
    predictandprevent: ({ content }) => (
      <CaseChat
        component="predictandprevent"
        content={content}
        pageId={pageId}
        index={index}
        comButClicked={comButClicked}
        pagesData={pagesData}
        getCompletionStatus={getCompletionStatus}
        name={"Predict and Prevent"}
        componentsPermissionData={componentsPermissionData}
        currentlayer={currentlayer}
        setOpenCommon={setOpenCommon}
        setOpenType={setOpenType}
      />
    ),
    reference_keys: ({ content }) => (
      <ReferenceKeys
        content={content}
        // name={"Predict and Prevent"}
        // componentsPermissionData={componentsPermissionData}
        // currentlayer={currentlayer}
        // setOpenCommon={setOpenCommon}
        // setOpenType={setOpenType}
      />
    ),
    amazing_fact: ({ content }) => <AmazingFact content={content} />,
    highlighted_content: ({ content }) => <AmazingFact content={content} />,
  };
  useEffect(() => {
    const anchorTags = document.querySelectorAll("a");

    anchorTags.forEach((anchor) => {
      const title = anchor.getAttribute("title");
      if (title) {
        anchor.setAttribute("data-title", title);
        anchor.setAttribute("title", "");
        anchor.setAttribute("onclick", "event.preventDefault()");
      }
    });
  }, [convertedmarkdown]);

  useEffect(() => {
    const pageContent = Cookies.get("contentIndex");
    if (pageContent) {
      const index = parseInt(pageContent);
      if (!isNaN(index)) {
        setTimeout(() => {
          const elements = document.querySelectorAll(".mark-down-container");
          if (elements.length > index) {
            elements[index].scrollIntoView({
              behavior: "smooth",
              block: "end",
            });
            setTimeout(() => {
              window.scrollBy({
                top: 30,
                behavior: "smooth",
              });
            }, 500);
          }
        }, 500);
      }
    }
  }, [markDownData]);

  const splitContentIntoJsonObjects = (content) => {
    const regexJson = /```json([\s\S]*?)```/g;
    const regexGeneric = /```([\s\S]*?)```/g;
    const regexJsonSafe = /```json([\s\S]*?)/g;
    const regexGenericSafe = /```([\s\S]*?)/g;
    const regexNormalArray = /^\s*\[\s*{[\s\S]*}\s*]\s*$/ms;
    const regexNormalObject = /^\s*\{.*\}\s*$/s;

    let regex = regexJson.test(content)
      ? regexJson
      : regexGeneric.test(content)
      ? regexGeneric
      : regexJsonSafe.test(content)
      ? regexJsonSafe
      : regexGenericSafe.test(content)
      ? regexGenericSafe
      : regexNormalArray.test(content)
      ? regexNormalArray
      : regexNormalObject.test(content)
      ? regexNormalObject
      : null;

    let result = [];
    let lastIndex = 0;
    let match;
    let assetCount = 0;

    // while ((match = regex && regex.exec(content)) !== null) {
    //   if (match.index > lastIndex) {
    //     result.push({
    //       content: content.slice(lastIndex, match.index).trim(),
    //     });
    //   }

    //   // if (match[0]?.length > 0) {
    //   //   result.push({
    //   //     content: match[0],
    //   //     assetSequence: assetCount,
    //   //     loaded: false,
    //   //   });
    //   //   assetCount = assetCount + 1;
    //   // }
    //   lastIndex = regex.lastIndex;
    // }

    //     if (lastIndex < content.length) {
    //       result.push({
    //         content:
    //           content.slice(lastIndex)?.trim() +
    //           `
    // `,
    //       });
    //     }

    if (typeof content === "string" && lastIndex < content.length) {
      result.push({
        content: content.slice(lastIndex).trim() + "\n",
      });
    }

    return result;
  };

  const MarkdownRenderer = ({ markdown, index }) => {
    const splitData = splitContentIntoJsonObjects(markdown);

    useEffect(() => {
      setimageVideoJson((prev) => [...prev, splitData?.jsonArr]);
    }, [splitData]);

    useEffect(() => {
      if (typeof window !== "undefined" && window.MathJax) {
        window.MathJax.typeset();
      }
    }, [markdown]);

    return splitData?.map((value, key) => {
      const val = Object.values(value)[0];

      if (typeof val !== "string" || val === "") return null;

      const match =
        val.match(/```json\s*([\s\S]*?)\s*```/) ||
        val.match(/```json\s*([\s\S]*?)\s*/) ||
        val.match(/```([\s\S]*?)```/) ||
        val.match(/^\s*\[\s*{[\s\S]*}\s*]\s*$/ms) ||
        val.match(/^\s*\{.*\}\s*$/s);

      let isArrayString = false;
      let parsed = null;
      let content = null;
      let typeClass = null;

      if (match) {
        content = match[1] || match[0];
        content = content.trim();

        try {
          isArrayString = /^\s*\[[\s\S]*\]\s*$/.test(content);
          parsed = JSON.parse(content);
        } catch (error) {
          console.error("Error parsing JSON:", error);
          parsed = null;
        }
      }

      if (
        (!parsed || typeof parsed !== "object") &&
        (val.startsWith("#") || val.startsWith("*")) &&
        !val.startsWith("`")
      ) {
        nonObjectContents.current.push(val);
      }

      if (value && Object.values(value)[0]?.length > 0) {
        const jsonMatch = val.match(/```json\n([\s\S]*?)\n```/);
        if (jsonMatch) {
          let jsonString = jsonMatch[1];
          jsonString = jsonString.trim();

          try {
            parsed = JSON.parse(jsonString);
            if (
              (parsed?.type && parsed.type === "amazing_fact") ||
              parsed.type === "highlighted_content"
            ) {
              typeClass = "amazing_fact";
            } else if (parsed?.type && parsed.type === "relatedQuestions") {
              typeClass = "relatedQuestions";
            } else if (parsed?.type !== "video" && parsed?.type !== "image") {
              typeClass = "ctc";
            }
          } catch (e) {
            console.error("Invalid JSON:", e);
          }
        }
      }

      return (
        value &&
        Object.values(value)[0]?.length > 0 && (
          <div
            className={`mark-down-container lesson-typography d-flex-col gap-8 ${
              isArrayString ? "ctc-main-container" : null
            } type-${!isArrayString ? typeClass : ""} ${
              typeClass === "relatedQuestions" ? "hide-first-child" : ""
            }`}
            key={key}>
            <ReactMarkdown
              remarkPlugins={[remarkMath, remarkGfm]}
              rehypePlugins={[rehypeMathjax, lessonSections]}
              components={{
                ...lessonHeadingComponents,
                code({ node, inline, className, children, ...props }) {
                  const rawCode = String(children).replace(/\n$/, "");
                  const flowchartConnectors = rawCode.match(/[│▼►─┤]/g) || [];
                  const isRawFlowchart =
                    !inline &&
                    !className &&
                    flowchartConnectors.length >= 3;
                  const isTrueInline =
                    inline ||
                    (!className &&
                      rawCode.trim().length < 50 &&
                      !rawCode.includes("\n"));

                  if (isRawFlowchart) return null;

                  if (isTrueInline) {
                    return (
                      <code
                        className="inline-code"
                        style={{
                          backgroundColor: "#f0f0f0",
                          borderRadius: "3px",
                          padding: "0.2em 0.4em",
                          fontFamily: "monospace",
                          fontSize: "0.9em",
                          color: "#d63384",
                          border: "1px solid #ddd",
                          display: "inline",
                        }}
                        {...props}>
                        {children}
                      </code>
                    );
                  }

                  if (!inline) {
                    try {
                      const json = JSON.parse(children.trim());
                      if (json && Array.isArray(json))
                        return (
                          <CtCMainPage
                            data={json}
                            key={key}
                            currentlayer={currentlayer}
                            componentsPermissionData={componentsPermissionData}
                            setOpenCommon={setOpenCommon}
                            setOpenType={setOpenType}
                            studymode={studymode}
                            index={index}
                            pageId={pageId}
                            pagesData={pagesData}
                            comButClicked={comButClicked}
                            getCompletionStatus={getCompletionStatus}
                            ctcCompletionData={ctcCompletionData}
                          />
                        );
                      const Component = components[json?.type];
                      return Component ? (
                        <Component
                          content={json}
                          json={value}
                          imageVideoJson={imageVideoJson}
                          setimageVideoJson={setimageVideoJson}
                          componentsPermissionData={componentsPermissionData}
                          index={index}
                        />
                      ) : (
                        <pre className="content-markdown">{children}</pre>
                      );
                    } catch {}
                    return (
                      <SyntaxHighlighter
                        language={
                          className && className.startsWith("language-")
                            ? className.replace("language-", "")
                            : "javascript"
                        }
                        style={vscDarkPlus}
                        customStyle={{
                          maxWidth: "100%",
                          overflowWrap: "break-word",
                          wordBreak: "break-word",
                          whiteSpace: "pre-wrap",
                        }}
                        {...props}>
                        {rawCode}
                      </SyntaxHighlighter>
                    );
                  }

                  return (
                    <code
                      className={`content-markdown ${className}`}
                      {...props}
                      style={{
                        display: "inline-block",
                        maxWidth: "100%",
                        overflowWrap: "break-word",
                        wordBreak: "break-word",
                        whiteSpace: "pre-wrap !important",
                      }}>
                      <div
                        style={{
                          display: "block",
                          maxWidth: "100%",
                        }}>
                        {children}
                      </div>
                    </code>
                  );
                },
                table: LessonTable,
              }}>
              {Object.values(value)[0]}
            </ReactMarkdown>

            {typeClass == null &&
              typeClass !== "ctc" &&
              typeClass !== "" &&
              !isSaved &&
              pageType === "content" && (
                <div className="save-btn-container" key={index}>
                  <button
                    onClick={() => {
                      if (!savedNotesStatus?.SnapshotContent[index]) {
                        saveNotes(index);
                      }
                    }}
                    className={
                      savedNotesStatus &&
                      savedNotesStatus?.SnapshotContent &&
                      savedNotesStatus?.SnapshotContent[index]
                        ? "save-btn disabled"
                        : "save-btn"
                    }>
                    <Image alt="alt" src={saveBtn} width={14} height={14} />
                    {savedNotesStatus &&
                    savedNotesStatus?.SnapshotContent &&
                    savedNotesStatus?.SnapshotContent[index]
                      ? "saved"
                      : "save"}
                  </button>
                  <button
                    onClick={() => {
                      if (savedNotesStatus?.SnapshotContent[index]) {
                        unsaveNotes(index);
                      }
                    }}
                    className={
                      !(
                        savedNotesStatus &&
                        savedNotesStatus?.SnapshotContent &&
                        savedNotesStatus?.SnapshotContent[index]
                      )
                        ? "save-btn disabled"
                        : "save-btn"
                    }>
                    <Image alt="alt" src={saveBtn} width={14} height={14} />
                    Unsave
                  </button>
                </div>
              )}
          </div>
        )
      );
    });
  };

  const getMarkDownData = (course, currentlayer, id, pageId, token) => {
    setisLoading(true);
    setmarkDownData([]);
    cancelAllImageVideoRequests();
    let courseKey = course ? course : pathnames[2];
    getPagesMarkDownData(courseKey, currentlayer, id, pageId, token, pageType)
      .then((res) => {
        // console.log(res, "content daa");
        setmarkDownData(res?.length > 0 && res);
        setisDeepDiveHasAccess(res && res[0]?.summarize);
        setisSummarizeHasAccess(res && res[0]?.deep_dive);
        setisLoading(false);
        // if (res[0]?.id) {
        //   getCtcCompletionDataFunc(res[0]?.id);
        // }
      })
      .catch((err) => console.log(err));
  };

  const getDeepDiveSummariveDatas = async () => {
    setdeepDiveSummarizeData({});

    try {
      const res = await getDepDiveSummarizeData(
        currentlayer,
        pathnames[pathnames?.length - 1],
        markDownData[0]?.id,
        nonObjectContents.current,
        token,
        deepDiveSummarizeType
      );
      setdeepDiveSummarizeData(res?.answer ? res : {});
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    imageVideoJson && imageVideoJson?.length > 0 && MarkdownRenderer;
  }, [imageVideoJson]);

  const render = () => {
    setisLoading(valContent?.length > 0 && false);

    return (
      <div>
        {path.includes("/saved") ? (
          markDownData?.length > 0 &&
          markDownData?.map((val, key) => {
            return <MarkdownRenderer markdown={val?.content} index={key} />;
          })
        ) : markDownData?.length > 0 && Array.isArray(markDownData) ? (
          markDownData[0]?.content ? (
            markDownData[0]?.content?.map((val, key) => {
              return (
                <>
                  <MarkdownRenderer markdown={val?.content} index={key} />
                </>
              );
            })
          ) : (
            markDownData[0]?.contents &&
            markDownData[0]?.contents?.map((val, key) => {
              return (
                <>
                  <MarkdownRenderer markdown={val?.content} index={key} />
                </>
              );
            })
          )
        ) : (
          <MarkdownRenderer markdown={valContent} />
        )}
      </div>
    );
  };

  useEffect(() => {
    // if (path.includes("/saved") && valContent) {
    // setmarkDownData(valContent);
    // } else {
    setmarkDownData(valContent ? valContent : []);
    pageId && getMarkDownData(course, currentlayer, currentId, pageId, token);
    // }
  }, [pageId, valContent]);

  const getCtcCompletionDataFunc = async (id) => {
    try {
      const res = await getCtcCompletionData(
        token,
        currentlayer,
        currentId,
        "",
        "",
        "",
        id,
        ""
      );
      const resData = await res.json();
      console.log("common rendereing", resData?.ctc_index);

      setctcCompletionData(resData?.ctc_index || []);
      if (resData?.total_ctc_count === 0) {
        ctcCompletionFunc(0);
        CtcMainPage;
      }
    } catch (error) {
      console.log(error);
    }
  };

  const ctcCompletionFunc = async (marks) => {
    try {
      let postData = {
        layer: currentlayer,
        key: pathnames[pathnames?.length - 1],
        [`${currentlayer}_page`]: pageId,
        type: "",
        completed: true,
        sequence: "",
        mark: marks || "",
        user_answer: "",
        id: "",
      };

      // if (
      //   pagesData &&
      //   comButClicked &&
      //   pagesData[comButClicked]?.child_pages?.length > 0
      // ) {
      //   postData.child = true;
      //   postData.parent_page = pagesData[comButClicked]?.id;
      // }

      await ctcCompletion(token, postData);
      getCompletionStatus();
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (token && markDownData[0]?.id) {
      getCtcCompletionDataFunc(markDownData[0]?.id);
    }
  }, [markDownData]);

  useEffect(() => {
    setConvertedMarkdown(markDownData && markDownData.length > 0 && render());
  }, [markDownData, ctcCompletionData]);

  useEffect(() => {
    deepDiveSummarizeType?.length > 0 && getDeepDiveSummariveDatas();
  }, [deepDiveSummarizeType]);

  useEffect(() => {
    if (pageId) {
      setsavedNotesStatus([]);
      getSavedNotesStatus();
    }
  }, [pageId]);

  useEffect(() => {
    setConvertedMarkdown(markDownData && markDownData.length > 0 && render());
  }, [savedNotesStatus]);

  const getSavedNotesStatus = async () => {
    if (isTokenValid(token)) {
      setisLoading(true);
      try {
        const res = await checkSavedNotesStatus(
          pageId,
          currentlayer,
          pathnames[pathnames?.length - 1],
          token
        );
        // if (res) {
        //   if (Cookies.get("pageId")) {
        //     Cookies.remove("pageId");
        //   }
        //   if (Cookies.get("page")) {
        //     Cookies.remove("page");
        //   }
        // }
        const data = await res.json();
        setsavedNotesStatus(data);
      } catch (error) {
        console.log(error);
      } finally {
        setisLoading(false);
        render();
      }
    }
  };

  const unsaveNotes = async (index) => {
    if (!token) {
      setOpenLoginIndicationPopup(true);
      return;
    }

    if (isTokenValid(token)) {
      try {
        const decodedToken = jwtDecode(token);
        const currentTime = Date.now() / 1000;

        if (decodedToken.exp < currentTime) {
          Cookies.remove("token");
          router.push("/signIn");
          return;
        }
      } catch (error) {
        Cookies.remove("token");
        router.push("/signIn");
        return;
      }

      if (!Cookies.get("token")) Cookies.set("token", localtoken);
    }
    try {
      const resdata = await unsaveSavedNotesData(
        token,
        index,
        "Snapshot",
        markDownData[0]?.id
      );

      if (resdata && resdata?.Message) {
        setopenSuccessPopup(true);
        setIsUnsavePopupOpen(true);
      }

      getSavedNotesStatus();
    } catch (error) {
      console.log(error);
    }
  };

  const saveNotes = async (key) => {
    if (!token) {
      setOpenLoginIndicationPopup(true);
      return;
    }

    if (isTokenValid(token)) {
      try {
        const decodedToken = jwtDecode(token);
        const currentTime = Date.now() / 1000;

        if (decodedToken.exp < currentTime) {
          Cookies.remove("token");
          router.push("/signIn");
          return;
        }
      } catch (error) {
        Cookies.remove("token");
        router.push("/signIn");
        return;
      }

      if (!Cookies.get("token")) Cookies.set("token", localtoken);
    }
    try {
      const data = {
        page: pageId,
        type: "Snapshot",
      };
      const res = await saveNotesSnapShotApi(
        data,
        currentlayer,
        pathnames[pathnames?.length - 1],
        token,
        comButClicked,
        key
      );
      const resdata = await res.json();
      if (resdata && res.ok) {
        setopenSuccessPopup(true);
      }
      getSavedNotesStatus();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div
      className={`
        ${
          studymode
            ? "common-markdown-renderer-container d-flex-col common-markdown-renderer-container-study-mode"
            : "common-markdown-renderer-container d-flex-col "
        }`}>
      {isLoading && <Loader />}
      {openLoginIndicationPopup && (
        <LoginIndicationPopUp
          openLoginIndicationPopup={openLoginIndicationPopup}
          setOpenLoginIndicationPopup={setOpenLoginIndicationPopup}
        />
      )}
      <SaveSuccessPopUp
        snapValue={selectedValue}
        open={openSuccessPopup}
        setopen={setopenSuccessPopup}
        fullScreenRef={fullScreenRef}
        unsavedValue={isUnsavePopupOpen}
        onClosePopup={() => {
          setopenSuccessPopup(false);
          setIsUnsavePopupOpen(false);
        }}
      />
      {openCommon && openType && (
        <CommonPopupRenderer
          type={openType}
          state={openCommon}
          setState={setOpenCommon}
          goTolocation={goToLocation}
        />
      )}
      {!convertedmarkdown && !isLoading && (
        <div
          style={{
            width: "100%",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "60vh",
            color: "var(--subscriptionTextColor)",
          }}>
          {/* NO DATA AVAILABLE IN THIS PAGE */}
        </div>
      )}
      {convertedmarkdown && !isLoading && (
        <LessonReader contentKey={`${path}:${pageId}:${comButClicked}`} studyMode={studymode}>
          <LessonStyles />
          {convertedmarkdown}
        </LessonReader>
      )}
      {/* {comselectval != "MCQ" && (
        <LessonNotesChat
          chatData={chatData}
          isChatLoading={isChatLoading}
          messagesEndRef={messagesEndRef}
        />
      )} */}
    </div>
  );
};

export default Markdown;
