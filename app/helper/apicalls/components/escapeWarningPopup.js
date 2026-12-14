import React from "react";
import "../../../styles/scss/components/escapeWarningPopup.scss";

const EscapeWarningPopup = ({ isOpen, onContinue, message }) => {
  if (!isOpen) return null;

  return (
    <div className="escape-warning-overlay">
      <div className="escape-warning-container">
        <div className="warning-icon">⚠️</div>
        <h2>Exit Attempt Detected</h2>
        <p className="warning-message">{message}</p>
        <p className="warning-note">
          Please stay in fullscreen mode throughout the exam.
        </p>
        <button className="continue-button" onClick={onContinue}>
          Click to Continue Exam
        </button>
      </div>
    </div>
  );
};

export default EscapeWarningPopup;
