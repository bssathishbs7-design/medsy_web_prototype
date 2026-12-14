"use client";

import React from "react";
import { createPortal } from "react-dom";
import "../../styles/scss/doapSubmitPopup.scss";

const DoapSubmitPopup = ({ open, onCancel, onConfirm }) => {
  if (!open || typeof window === "undefined") return null;

  return createPortal(
    <div className="doap-submit-popup-overlay">
      <div className="doap-submit-popup-card">
        <h3>Are you sure you want to submit this Skill Assessment ?</h3>
        <p>Once submitted, you will not be able to edit</p>
        <div className="doap-submit-popup-actions">
          <button type="button" className="cancel-btn" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="confirm-btn" onClick={onConfirm}>
            Yes, Submit
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default DoapSubmitPopup;
