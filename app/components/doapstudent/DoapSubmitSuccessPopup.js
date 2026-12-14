"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import "../../styles/scss/doapSubmitSuccessPopup.scss";

const DoapSubmitSuccessPopup = ({ open, onClose, autoCloseTime = 3000 }) => {
  const [countdown, setCountdown] = useState(3);
  const [isVisible, setIsVisible] = useState(open);

  useEffect(() => {
    if (!open) {
      setIsVisible(false);
      return;
    }

    setIsVisible(true);
    setCountdown(3);

    // Auto close timer
    const timer = setTimeout(() => {
      setIsVisible(false);
      if (onClose) onClose();
    }, autoCloseTime);

    // Countdown timer for display
    const countdownInterval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(countdownInterval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Cleanup timers
    return () => {
      clearTimeout(timer);
      clearInterval(countdownInterval);
    };
  }, [open, autoCloseTime, onClose]);

  const handleClose = () => {
    setIsVisible(false);
    if (onClose) onClose();
  };

  if (!isVisible || typeof window === "undefined") return null;

  return createPortal(
    <div className="doap-submit-success-overlay" onClick={handleClose}>
      <div
        className="doap-submit-success-card"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src="/assests/gif/successfully.gif"
          alt="Success"
          className="doap-success-gif"
        />
        <h3>The Skill Assessment has been successfully submitted</h3>
        <p>The student&apos;s evaluation record has been updated.</p>
      </div>
    </div>,
    document.body
  );
};

export default DoapSubmitSuccessPopup;
