import React, { useState, useRef } from "react";
import Modal from "@mui/material/Modal";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import html2canvas from "html2canvas";
import "../styles/scss/components/assessmentDetailsPopup.scss";
import ToolTipAndLink from "./toolTipAndLink";
import warningIcon from "../../public/assests/svg/warningIcon.svg";
import Image from "next/image";

const AssessmentDetailsPopup = ({
  isOpen,
  onClose,
  onSubmit,
  assessmentDatas,
  questionTimeSpent,
  questions = [],
  answers = {},
  examType,
  activeExamView,
  assessmentDetails,
}) => {
  const [screenshotTaken, setScreenshotTaken] = useState(false);
  const popupRef = useRef(null);

  const examTypeNormalized = (examType || "").toLowerCase();
  const activeView = (activeExamView || "").toLowerCase();
  const isHybridMcqSubmit =
    examTypeNormalized === "hybrid" && activeView === "mcq";
  const canShowDescriptivePaper = Boolean(assessmentDetails?.descriptive_online_paper);
  const isHybridMcqSubmitWithDescriptive = isHybridMcqSubmit && canShowDescriptivePaper;
  const hideQuestionStats =
    examTypeNormalized === "descriptive" || activeView === "descriptive";

  const formatMinutesToDisplay = (mins) => {
    if (mins === null || mins === undefined) return "";
    const totalMinutes = Number(mins);
    if (Number.isNaN(totalMinutes)) return "";
    if (totalMinutes < 60) return `${totalMinutes} Minutes`;
    if (totalMinutes % 60 === 0) {
      const hours = totalMinutes / 60;
      return `${hours} Hours`;
    }
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const hourLabel = hours === 1 ? "Hour" : "Hours";
    return `${totalMinutes} Minutes (${hours} ${hourLabel} ${minutes} Minutes)`;
  };

  const attemptedQuestions = Object.keys(answers).length;
  const totalQuestions = questions.length || 30;
  const notAttemptedQuestions = totalQuestions - attemptedQuestions;

  const handleScreenshot = async () => {
    if (!popupRef.current) return;

    try {
      const canvas = await html2canvas(popupRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
      });

      const image = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = image;
      link.download = "assessment-details.png";
      document.body.appendChild(link);
      link.click();
      link.remove();

      setScreenshotTaken(true);
    } catch (err) {
      console.error("Screenshot failed:", err);
      window.alert(
        "Could not save screenshot. Try allowing downloads for this site.",
      );
    }
  };

  const handleSubmit = () => {
    onSubmit();
    onClose();
  };

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      aria-labelledby="confirmation-modal-title"
      className="confirmation-modal-popup"
      aria-describedby="confirmation-modal-description">
      <Box className="confirmation-modal" ref={popupRef}>
        <div className="confirmation-container">
          <div className="confirmation-header">
            <h2 className="confirmation-title">
              Please confirm your details before finishing the assessment
            </h2>
          </div>

          <div className="confirmation-content">
            <div className="student-details-section">
              <div className="details-grid">
                <div className="detail-row">
                  <span className="detail-label">Student Name :</span>
                  <span className="detail-value">
                    <ToolTipAndLink
                      value={assessmentDatas.studentName}
                      isWidthBasedOverflow={true}
                      className='"detail-value'
                      zIndex={9999999}
                    />
                  </span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Student Enrolment No :</span>
                  <span className="detail-value">
                    <ToolTipAndLink
                      value={assessmentDatas.studentId}
                      isWidthBasedOverflow={true}
                      className='"detail-value'
                      zIndex={9999999}
                    />
                  </span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Course :</span>
                  <span className="detail-value">
                    <ToolTipAndLink
                      value={assessmentDatas.course}
                      isWidthBasedOverflow={true}
                      className='"detail-value'
                      zIndex={9999999}
                    />
                  </span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Year :</span>
                  <span className="detail-value">
                    <ToolTipAndLink
                      value={assessmentDatas.year}
                      isWidthBasedOverflow={true}
                      className='"detail-value'
                      zIndex={9999999}
                    />
                  </span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">SGT Group Name :</span>
                  <span className="detail-value">Upcoming</span>
                </div>
              </div>
            </div>

            <div className="exam-info-section">
              <div className="exam-title-section">
                <h3 className="exam-main-title">{assessmentDatas.exam_name}</h3>
                {assessmentDatas?.monthYear && (
                  <p className="exam-subtitle">
                    {assessmentDatas.monthYear} | {assessmentDatas.category} |{" "}
                    {assessmentDatas.test_type}
                  </p>
                )}
              </div>
              {!hideQuestionStats && (
                <div className="mcq-section-text">Mcq Section</div>
              )}
              {!hideQuestionStats && (
                <div className="exam-stats-section">
                  <div className="stat-row">
                    <span className="stat-label">No. of Questions :</span>
                    <span className="stat-value">{totalQuestions}</span>
                  </div>
                  <div className="stat-row">
                    <span className="stat-label">Questions - Attempted :</span>
                    <span className="stat-value attempted">
                      {attemptedQuestions}
                    </span>
                  </div>
                  <div className="stat-row">
                    <span className="stat-label">
                      Not Attempted Questions :
                    </span>
                    <span className="stat-value not-attempted">
                      {notAttemptedQuestions}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {isHybridMcqSubmitWithDescriptive && (
              <div className="hybrid-warning-banner">
                <Image src={warningIcon} width={16} height={16} alt="" />
                <div className="hybrid-warning-text">
                  <span className="hybrid-warning-strong">Important:</span> Once
                  you proceed to Descriptive Section, you{" "}
                  <span className="hybrid-warning-red">cannot return</span> to
                  modify your MCQ answers.
                </div>
              </div>
            )}

            {isHybridMcqSubmitWithDescriptive && (
              <div className="next-section-card">
                <div className="next-section-title">
                  NEXT: DESCRIPTIVE SECTION(OFFLINE)
                </div>
                <div className="next-section-grid">
                  <div className="next-section-point">
                    <span className="next-dot" />
                    <span>
                      Total Marks: {assessmentDetails?.descriptive_marks || 0}{" "}
                      Marks
                    </span>
                  </div>
                  <div className="next-section-point">
                    <span className="next-dot" />
                    <span>
                      Duration:{" "}
                      {formatMinutesToDisplay(
                        assessmentDetails?.descriptive_duration
                      )}
                    </span>
                  </div>
                  <div className="next-section-point">
                    <span className="next-dot" />
                    <span>Digital Question Paper Displayed</span>
                  </div>
                </div>
              </div>
            )}

            <div className="action-buttons">
              <Button
                className="action-btn go-back-btn"
                variant="outlined"
                onClick={onClose}>
                Go Back
              </Button>
              <Button
                className="action-btn screenshot-btn"
                variant="outlined"
                onClick={handleScreenshot}>
                <img
                  src={"/assests/svg/screenShotImages.svg"}
                  alt="screenshot"
                />
                {"Screenshot"}
              </Button>
              <Button
                className="action-btn submit-btn"
                variant="contained"
                onClick={handleSubmit}>
                {isHybridMcqSubmitWithDescriptive
                  ? "Submit & Start Descriptive"
                  : "Submit Assessment"}
              </Button>
            </div>
          </div>
        </div>
      </Box>
    </Modal>
  );
};

export default AssessmentDetailsPopup;
