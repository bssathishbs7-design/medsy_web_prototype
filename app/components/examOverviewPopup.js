import React from "react";
import "../styles/scss/components/examOverviewPopup.scss";
import dynamic from "next/dynamic";
import ToolTipAndLink from "./toolTipAndLink";
const Modal = dynamic(() => import("@mui/material/Modal"), { ssr: false });

const ExamOverviewPopup = ({
  isShowExamOverviewPopup,
  setIsShowExamOverviewPopup,
  mcqCount,
  qaCount,
  examTopicsData,
  comselectval,
  fullScreenRef,
}) => {
  const handleClose = () => {
    setIsShowExamOverviewPopup(false);
  };
  const examOverviewData = {
    title: comselectval,
    topics: examTopicsData?.target || [],
  };
  return (
    <Modal
      className="exam-overview-popup-container d-flex-al"
      open={isShowExamOverviewPopup}
      onClose={handleClose}
      disablePortal={false}
      container={fullScreenRef?.current}>
      <div className="exam-overview-popup-sub-container" role="dialog" aria-modal="true" aria-labelledby="exam-overview-title" aria-describedby="exam-overview-description">
        <div className="exam-overview-top-content">
          <div>
            <span className="exam-overview-eyebrow">EXAM OVERVIEW</span>
            <h2 className="exam-overview-text" id="exam-overview-title">{examOverviewData.title}</h2>
            <p id="exam-overview-description">A quick look at what this exam covers.</p>
          </div>
          <button type="button" className="exam-overview-close" onClick={handleClose} aria-label="Close exam overview">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6" /></svg>
          </button>
        </div>
        <div className="topic-container">
          <div className="topic-header-text">Topics covered</div>
          <div className="topic-section">
            {examOverviewData.topics?.length > 0 && !examTopicsData.all ? (
              <>
                {examOverviewData.topics.map((newTopics, index) => (
                  <div className="single-topic-chip" key={index}>
                    <div className="chip-name">
                      <ToolTipAndLink value={newTopics.name} />
                    </div>
                  </div>
                ))}{" "}
              </>
            ) : (
              <div className="all-topic-chip">
                <div className="single-topic-chip">
                  <div className="chip-name">
                    This exam covers all topics in the subject.
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="question-formate-details">
          <h3 className="question-formate-text">Question format</h3>
          <div className="exam-overview-counts">
            {Number(mcqCount) > 0 ? <div className="mcq-questions-card"><strong>{mcqCount}</strong><span>Multiple choice</span><small>Select the best answer</small></div> : null}
            {Number(qaCount) > 0 ? <div className="mcq-questions-card is-descriptive"><strong>{qaCount}</strong><span>Descriptive</span><small>Write your response</small></div> : null}
          </div>
        </div>
        <footer className="exam-overview-footer">
          <p className="exam-overview-bottom-text">Review these topics before attempting the exam.</p>
          <button type="button" className="exam-overview-done" onClick={handleClose}>Got it</button>
        </footer>
      </div>
    </Modal>
  );
};

export default ExamOverviewPopup;
