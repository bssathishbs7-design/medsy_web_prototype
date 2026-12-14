"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import "../styles/scss/components/mcqQuestionList.scss";

const Accordion = dynamic(() => import("@mui/material/Accordion"), {
  ssr: false,
});
const AccordionDetails = dynamic(
  () => import("@mui/material/AccordionDetails"),
  { ssr: false }
);
const AccordionSummary = dynamic(
  () => import("@mui/material/AccordionSummary"),
  { ssr: false }
);
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
const Typography = dynamic(() => import("@mui/material/Typography"), {
  ssr: false,
});
import TestSeriesIcon from "../../public/assests/svg/pulseIcon.svg";
import TestSeriesIconActive from "../../public/assests/svg/pulseIconSelect.svg";
import { currentTypeBasedImages } from "../commonFunction/commonFunction";

const TestSeriesList = ({
  testSeriesData,
  setonTimeMcqsClicked,
  onClick,
  onTimeMcqsExpand,
  color,
  setcolor,
  isCollapse,
  isOnTimeValidationCompleted,
  comButClicked,
  ind,
  name,
  settestSeriesClicked,
  setonTimeMcqsExpand,
  shortNotesValue,
  setisComponentIconClicked,
  result,
  currentlayer,
}) => {
  const attendedTestSeries = Array.isArray(testSeriesData)
    ? testSeriesData.map((q) => {
        const found = Array.isArray(result)
          ? result.find((r) => r.q_id === q.id)
          : null;
        return (
          found && found.user_answer && String(found.user_answer).trim() !== ""
        );
      })
    : [];
  const attendedCount = attendedTestSeries.filter(Boolean).length;
  const totalCount = testSeriesData ? testSeriesData.length : 0;

  return (
    <div className="mcqList-container" id="mcq-container">
      {!isOnTimeValidationCompleted ? (
        <Accordion
          style={{
            border:
              comButClicked === ind
                ? "1px solid rgba(0, 165, 117, 1)"
                : "1px solid rgba(225, 227, 223, 1)",
          }}
          className="mcq-accordian"
          onClick={onClick}
          expanded={
            onTimeMcqsExpand ? onTimeMcqsExpand === name : comButClicked === ind
          }>
          <AccordionSummary
            expandIcon={
              <ExpandMoreIcon
                className={isCollapse && "mcqlist-expand-icon"}
                sx={{
                  color:
                    onTimeMcqsExpand == name
                      ? "var(--greenText)"
                      : "var(--commonBlackTextColor)",
                }}
              />
            }
            aria-controls="panel1-content"
            id="panel1-header">
            <div
              className={
                isCollapse ? " mcq-header mcq-header-collapse" : "mcq-header"
              }>
              <div className="mcq-header-cont1">
                <Image
                  src={
                    // comButClicked === ind
                    //   ? TestSeriesIconActive
                    //   : TestSeriesIcon
                    currentTypeBasedImages(
                      "test_series",
                      comButClicked,
                      ind,
                      currentlayer
                    )
                  }
                  width={16}
                  height={16}
                  alt=""
                />
                <div className="test-series-header-wrapper">
                  <Typography
                    component="span"
                    className={
                      comButClicked === ind
                        ? "selected-test-series-span"
                        : "span"
                    }>
                    {name}
                  </Typography>
                  {comButClicked === ind && (
                    <div className="mcq-attend-status-row d-flex-jb d-flex-al">
                      <div
                        style={{
                          fontWeight: 400,
                          color: "#00A575",
                          fontSize: "12px",
                        }}>
                        {attendedCount}/{totalCount} answered
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </AccordionSummary>
          <AccordionDetails
            className={isCollapse ? " mcq-body mcq-body-collapse" : "mcq-body"}>
            {testSeriesData?.length > 0 &&
              testSeriesData.map((val, key) => (
                <button
                  key={key}
                  onClick={(e) => {
                    e.stopPropagation();
                    settestSeriesClicked(key);
                    setcolor(key);
                    setisComponentIconClicked(false);
                  }}
                  style={{
                    backgroundColor:
                      color == key
                        ? "rgba(0, 165, 117, 1)"
                        : attendedTestSeries[key]
                        ? "#9FF4CB"
                        : "var(--commonContainerBackground)",
                  }}
                  className="cursor-ptr">
                  {key + 1}
                </button>
              ))}
          </AccordionDetails>
        </Accordion>
      ) : (
        <button
          className={`component-selection-button cursor-ptr
             ${comButClicked === ind && "selected-component"}
          `}
          // key={ind}
          onClick={onClick}>
          {/* <Image
            src={comButClicked === ind ? McqSelectIcon : McqIcon}
            alt=''
            width={16}
            height={16}
          /> */}
          <div
            className={
              isCollapse ? "collapse-text w-100" : "normal-text w-100"
            }>
            <div className="d-flex-jb w-100">
              <span>Testtttt</span>
              <span>completed</span>
            </div>
          </div>
        </button>
      )}
    </div>
  );
};

export default TestSeriesList;
