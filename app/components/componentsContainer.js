import dynamic from "next/dynamic";
const ShortNotes = dynamic(() => import("./shortNotes"), { ssr: false });
const LessonNotes = dynamic(() => import("./lessonNotes"), { ssr: false });
const LongQuestion = dynamic(() => import("./longQuestion"), { ssr: false });
const VerticalCards = dynamic(() => import("./verticalCards"), { ssr: false });
const Pulse = dynamic(() => import("../../app/components/pulse"), { ssr: false });
const McqTest = dynamic(() => import("./mcqTest"), { ssr: false });


const componentBasedOnSelection = (
  comselectval,
  switchdata,
  currentlayer,
  conversationalId,
  mcqId,
  fillupsId,
  singleMcqId,
  getImagesId,
  getVideosId,
  setlessonNotedId,
  suggestionId,
  lessonNotedId,
  pulseId,
  longQuestionId,
  shortnotesId,
  chatId,
  setchatData,
  chatData,
  isChatLoading,
  setonTimeMcqsData,
  onTimeMcqsClicked,
  setmcqSelectedOptions,
  setsubmitActive,
  validateMcq,
  onTimeMcqTotalMarks,
  isOnTimeValidationCompleted
) => {
  switch (comselectval) {
    case "Short Notes":
      return (
        <ShortNotes
          shortNotesValue={switchdata?.shortNotesValue}
          currentlayer={currentlayer}
          shortnotesId={shortnotesId}
        />
      );

    case "Lesson Notes":
      return (
        <LessonNotes
          studymode={switchdata?.studymode}
          conversationalId={conversationalId}
          fillupsId={fillupsId}
          currentlayer={currentlayer}
          singleMcqId={singleMcqId}
          getImagesId={getImagesId}
          getVideosId={getVideosId}
          setlessonNotedId={setlessonNotedId}
          suggestionId={suggestionId}
          lessonNotedId={lessonNotedId}
          chatId={chatId}
          setchatData={setchatData}
          chatData={chatData}
          isChatLoading={isChatLoading}
        />
      );

    case "Long Questions":
      return (
        <LongQuestion
          currentlayer={currentlayer}
          longQuestionId={longQuestionId}
        />
      );
    case "Topics":
      return (
        <VerticalCards
          data={switchdata?.data}
          isCollapse={switchdata?.isCollapse}
          isGrid={switchdata?.isGrid}
          componentSel={switchdata?.componentSel}
        />
      );
    case "Pulse":
      return <Pulse currentlayer={currentlayer} pulseId={pulseId} />;
    case "MCQ":
      return (
        <McqTest
          currentlayer={currentlayer}
          mcqId={mcqId}
          setonTimeMcqsData={setonTimeMcqsData}
          onTimeMcqsClicked={onTimeMcqsClicked}
          setmcqSelectedOptions={setmcqSelectedOptions}
          setsubmitActive={setsubmitActive}
          validateMcq={validateMcq}
          onTimeMcqTotalMarks={onTimeMcqTotalMarks}
          isOnTimeValidationCompleted={isOnTimeValidationCompleted}
        />
      );

    default:
      return <Pulse currentlayer={currentlayer} pulseId={pulseId} />;
  }
};
const ComponentsContainer = ({
  chatId,
  comselectval,
  switchdata,
  currentlayer,
  conversationalId,
  mcqId,
  fillupsId,
  singleMcqId,
  getImagesId,
  getVideosId,
  setlessonNotedId,
  suggestionId,
  lessonNotedId,
  pulseId,
  longQuestionId,
  shortnotesId,
  setchatData,
  chatData,
  isChatLoading,
  setonTimeMcqsData,
  onTimeMcqsClicked,
  setmcqSelectedOptions,
  setsubmitActive,
  validateMcq,
  onTimeMcqTotalMarks,
  isOnTimeValidationCompleted,
}) => {
  return (
    <div className="w-100">
      {comselectval &&
        componentBasedOnSelection(
          comselectval,
          switchdata,
          currentlayer,
          conversationalId,
          mcqId,
          fillupsId,
          singleMcqId,
          getImagesId,
          getVideosId,
          setlessonNotedId,
          suggestionId,
          lessonNotedId,
          pulseId,
          longQuestionId,
          shortnotesId,
          chatId,
          setchatData,
          chatData,
          isChatLoading,
          setonTimeMcqsData,
          onTimeMcqsClicked,
          setmcqSelectedOptions,
          setsubmitActive,
          validateMcq,
          onTimeMcqTotalMarks,
          isOnTimeValidationCompleted
        )}
    </div>
  );
};

export default ComponentsContainer;
