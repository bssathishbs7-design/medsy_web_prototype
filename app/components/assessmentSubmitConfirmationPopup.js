import React from "react";
import "../styles/scss/components/assessmentSubmitConfirmationPopup.scss";
import Modal from "@mui/material/Modal";

const AssessmentSubmitConfirmationPopup = ({ isOpen, onClose, onSubmit }) => {
  return (
    <Modal open={isOpen} onClose={onClose} className="d-flex">
      <div className="exam-submit-confirmation-popup">
        <div className="confiremation-bold-text">
          Are you sure you want <br /> to submit the assessment?
        </div>
        <div className="confiremation-medium-text">
          You cannot change your answers after submission.
        </div>
        <div className="confirmation-btn-container">
          <button className="go-back-btn" onClick={onClose}>
            Go Back
          </button>
          <button className="submit-assessment-btn" onClick={onSubmit}>
            Submit Assessment
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default AssessmentSubmitConfirmationPopup;
