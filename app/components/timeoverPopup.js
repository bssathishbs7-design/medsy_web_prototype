import React, { useEffect, useRef, useState } from "react";
import Modal from "@mui/material/Modal";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import "../styles/scss/components/timeoverPopup.scss";
import ToolTipAndLink from "./toolTipAndLink";

const TimeoverPopup = ({
  isOpen,
  onClose,
  onSubmit,
  assessmentDatas,
  assessmentDetails,
  questions = [],
  answers = {},
  examType,
  activeExamView,
}) => {
  const [screenshotTaken, setScreenshotTaken] = useState(false);
  const autoCloseTimeoutRef = useRef(null);
  const onCloseRef = useRef(onClose);

  const examTypeNormalized = (examType || "").toLowerCase();
  const activeViewNormalized = (activeExamView || "").toLowerCase();
  const isHybridMcqTimeover =
    examTypeNormalized === "hybrid" && activeViewNormalized === "mcq";
  const canShowDescriptivePaper = Boolean(assessmentDetails?.descriptive_online_paper);
  const showHybridRedirectText = isHybridMcqTimeover && canShowDescriptivePaper;
  const isDescriptiveTimeover =
    examTypeNormalized === "descriptive" || activeViewNormalized === "descriptive";
  const showAttemptStats = !isDescriptiveTimeover;

  const attemptedQuestions = Object.keys(answers).length;
  const totalQuestions = questions.length || 30;
  const notAttemptedQuestions = totalQuestions - attemptedQuestions;

  const handleScreenshot = () => {
    setScreenshotTaken(true);
    setTimeout(() => {
      alert("Screenshot saved successfully!");
    }, 500);
  };

  const handleSubmit = () => {
    onSubmit();
    onClose();
  };

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    if (autoCloseTimeoutRef.current) {
      clearTimeout(autoCloseTimeoutRef.current);
      autoCloseTimeoutRef.current = null;
    }

    autoCloseTimeoutRef.current = setTimeout(() => {
      if (onCloseRef.current) {
        onCloseRef.current();
      }
    }, 3000);

    return () => {
      if (autoCloseTimeoutRef.current) {
        clearTimeout(autoCloseTimeoutRef.current);
        autoCloseTimeoutRef.current = null;
      }
    };
  }, [isOpen]);

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      aria-labelledby="confirmation-modal-title"
      className="timeover-modal-popup"
      aria-describedby="confirmation-modal-description">
      <Box className="confirmation-modal">
        <div className="confirmation-container">
          <div className="confirmation-header">
            <h2 className="confirmation-title">TIME OVER</h2>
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
                    />
                  </span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Year :</span>

                  <span className="detail-value">
                    <ToolTipAndLink
                      value={assessmentDatas?.year}
                      isWidthBasedOverflow={true}
                      className='"detail-value'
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
                <p className="exam-subtitle">
                  {assessmentDatas.monthYear} | {assessmentDatas.category} |{" "}
                  {assessmentDatas.test_type}
                </p>
              </div>

              {showAttemptStats && (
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
                    <span className="stat-label">Not Attempted Questions :</span>
                    <span className="stat-value not-attempted">
                      {notAttemptedQuestions}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {showHybridRedirectText ? (
              <div className="instruction-text-wrapper">
                <span>Your answers have been submitted.</span>
                <span>You will be now redirected to the Descriptive section</span>
              </div>
            ) : (
              <>
                <div className="instruction-text-wrapper">
                  <span> Your answers have been submitted.</span>
                  <span>
                    {" "}
                    You will be able to view your result once it is released.
                  </span>
                </div>
                <div className="best-of-luck-text">Best of Luck. Thank You</div>
              </>
            )}
          </div>
        </div>
      </Box>
    </Modal>
  );
};

export default TimeoverPopup;
