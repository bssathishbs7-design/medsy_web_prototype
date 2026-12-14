"use client";

import React, { useEffect } from "react";
import "../styles/scss/components/requestSuccessPopup.scss";

const RequestSuccessPopup = ({ isPopupOpen, setIsPopupOpen, onClose }) => {
  useEffect(() => {
    setTimeout(() => {
      setIsPopupOpen(false);
      onClose();
    }, 4000);
  }, []);
  return (
    <div className="success-demo-popup-overlay">
      <div className="request-success-popup-wrapper">
        <img
          src={"/assests/svg/requestSuccessIcon.svg"}
          alt="success-icon"
          className="success-icon"
        />
        <div className="success-bold-text">
          Request received
        </div>
        <div className="success-content-text">
          Our team will reach out within one working day to schedule your campus demo.
        </div>
      </div>
    </div>
  );
};

export default RequestSuccessPopup;
