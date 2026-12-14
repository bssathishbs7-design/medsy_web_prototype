import dynamic from "next/dynamic";
import "../styles/scss/components/singleMcq.scss";
import { useEffect, useRef } from "react";

const FillInTheBlanksComponent = dynamic(() => import("./fillInTheBlanks"), {
  ssr: false,
});
const CaseChat = dynamic(() => import("./caseChat"), { ssr: false });
const LessonNotesSingleMcq = dynamic(() => import("./SingleMcq"), {
  ssr: false,
});
const MatchSwap = dynamic(() => import("./matchSwap"), { ssr: false });
const RelatedQuestions = dynamic(() => import("./relatedQuestions"), {
  ssr: false,
});
const AmazingFact = dynamic(() => import("./amazingFact"), { ssr: false });

const CtcMainPage = ({
  data,
  currentlayer,
  componentsPermissionData,
  setOpenCommon,
  setOpenType,
  studymode,
  index,
  pageId,
  pagesData,
  comButClicked,
  getCompletionStatus,
  ctcCompletionData,
}) => {
  const scrollRefs = useRef([]);

  useEffect(() => {
    if (data?.length && ctcCompletionData?.length) {
      const completedItem = [...ctcCompletionData]
        .filter((c) => c.completed)
        .pop();
      if (completedItem) {
        const scrollIndex = data.findIndex((d) => d.id === completedItem.id);
        if (scrollIndex !== -1 && scrollRefs.current[scrollIndex]) {
          setTimeout(() => {
            scrollRefs.current[scrollIndex]?.scrollIntoView({
              behavior: "smooth",
              block: "center",
            });
          }, 1000);
        }
      }
    }
  }, [data, ctcCompletionData]);

  const components = {
    conversation: ({ content }) => (
      <CaseChat
        component="conversation"
        content={content}
        currentlayer={currentlayer}
        componentsPermissionData={componentsPermissionData}
        name="Conversational Analysis"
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
    justify: ({ content }) => (
      <CaseChat
        component="justify"
        content={content}
        currentlayer={currentlayer}
        componentsPermissionData={componentsPermissionData}
        name="Justify Content"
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
    mcq: ({ content }) => (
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
    trueorfalse: ({ content }) => (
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
    assertion_reasoning: ({ content }) => (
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
    match: ({ content }) => (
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
    related_questions: ({ content }) => (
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
    amazing_fact: ({ content }) => <AmazingFact content={content} />,
    highlighted_content: ({ content }) => <AmazingFact content={content} />,
  };

  return (
    <div className={`ctf-container d-flex-col ${!studymode ? "gap-16" : ""}`}>
      {data?.some((question) => question?.type === "assertion_reasoning") && (
        <p className="assertion-reasoning-instruction">Read both statements, then decide whether the reason explains the assertion.</p>
      )}
      {data?.length > 0 &&
        data.map((val, key) => {
          const Component = components[val?.type];
          if (!Component) return null;
          return (
            <div
              ref={(el) => (scrollRefs.current[key] = el)}
              className={`mark-down-container d-flex-col gap-8`}
              key={key}
              style={{
                border:
                  (!studymode && val?.type === "amazing_fact") ||
                  val?.type === "highlighted_content"
                    ? "1px solid var(--amazingFactTitleColor)"
                    : !studymode && "1px solid var(--primaryButtonTextColor)",
              }}>
              <Component key={key} content={val} />
            </div>
          );
        })}
    </div>
  );
};

export default CtcMainPage;
