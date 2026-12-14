"use client";

import dynamic from "next/dynamic";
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
import Image from "next/image";
import McqSelectIcon from "../../public/assests/svg/mcqIconSelect.svg";

import "../styles/scss/components/mcqQuestionList.scss";
import { Icons } from "../helper/common/allIconsData";

const McqQuestionList = ({
  onTimeMcqsData,
  setonTimeMcqsClicked,
  onClick,
  onTimeMcqsExpand,
  color,
  setcolor,
  isCollapse,
  isOnTimeValidationCompleted,
  comButClicked,
  ind,
  val,
  comselectval,
  componentCompletionStatus,
  setisComponentIconClicked,
  componentPageType,
  attendedMcqs,
  setResult,
  recalcAttended,
  result,
}) => {
  const icons = Icons();

  const attendedMcqsLocal = Array.isArray(onTimeMcqsData)
    ? onTimeMcqsData.map((q) => {
        const found = Array.isArray(result[0]?.questions || result)
          ? (result[0]?.questions || result).find((r) => r.q_id === q.id)
          : null;
        return (
          found && found.user_answer && String(found.user_answer).trim() !== ""
        );
      })
    : [];

  const attendedCount = attendedMcqsLocal.filter(Boolean).length;
  const totalCount = onTimeMcqsData ? onTimeMcqsData.length : 0;

  const isActive = onTimeMcqsExpand === comselectval;
  const isActiveIndex = ind === comButClicked;
  const isCompleted = componentCompletionStatus[comButClicked]?.completed;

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
            onTimeMcqsExpand
              ? onTimeMcqsExpand === comselectval || comButClicked === ind
              : false
          }>
          <AccordionSummary
            expandIcon={
              <ExpandMoreIcon
                className={isCollapse && "mcqlist-expand-icon"}
                sx={{
                  color:
                    onTimeMcqsExpand == comselectval || comButClicked === ind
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
                    comButClicked === ind ? McqSelectIcon : icons[0]?.mcqIcon
                  }
                  width={16}
                  height={16}
                  alt=""
                />
                <div
                  className={isCollapse ? "mcq-text d-flex" : ""}
                  style={{ width: "100%" }}>
                  <Typography
                    component="div"
                    className={
                      comButClicked === ind ? "selected-span" : "span"
                    }>
                    {val?.name ? val?.name : "MCQ"}
                    {comButClicked === ind && (
                      <div className="mcq-attend-status-row d-flex-jb d-flex-al">
                        <div style={{ fontWeight: 500, color: "#00A575" }}>
                          {attendedCount}/{totalCount} answered
                        </div>
                      </div>
                    )}
                  </Typography>
                </div>
              </div>
            </div>
          </AccordionSummary>
          <AccordionDetails
            className={isCollapse ? " mcq-body mcq-body-collapse" : "mcq-body"}>
            {onTimeMcqsData?.length > 0 &&
              (onTimeMcqsExpand === comselectval || comButClicked === ind) &&
              onTimeMcqsData?.map((val, key) => (
                <button
                  key={key}
                  onClick={(e) => {
                    e.stopPropagation();
                    setonTimeMcqsClicked(key);
                    setcolor(key);
                    setisComponentIconClicked(false);
                  }}
                  style={{
                    backgroundColor:
                      color == key
                        ? "rgba(0, 165, 117, 1)"
                        : attendedMcqsLocal[key]
                        ? "#9FF4CB"
                        : "var(--commonContainerBackground)",
                  }}
                  className="cursor-ptr">
                  {key + 1}
                </button>
              ))}
          </AccordionDetails>
        </Accordion>
      ) : null}
    </div>
  );
};

export default McqQuestionList;
