"use client";

import React, { useEffect } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import "../styles/scss/components/saveSuccessPopUp.scss";

const Modal = dynamic(() => import("@mui/material/Modal"), { ssr: false });
import SuccessGif from "../../public/assests/gif/successtick.gif";

const SaveSuccessPopUp = ({
  appearance,
  open,
  savedValue,
  setopen,
  fullScreenRef,
  notesValue,
  submitted,
  snapValue,
  parentClosePopup,
  unsavedValue,
  onClosePopup,
}) => {
  const alteredValue = savedValue && savedValue?.replaceAll("_", " ");

  const handleClose = () => {
    setopen(false);
    if (onClosePopup) onClosePopup();
  };

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        handleClose();
        if (parentClosePopup) parentClosePopup(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [open]);

  let message = "";
  if (unsavedValue) {
    message = "Notes unsaved successfully";
  } else if (savedValue) {
    message = `Saved to ${alteredValue}`;
  } else if (notesValue) {
    message = `Notes ${notesValue} Successfully`;
  } else if (submitted) {
    message = `${submitted} Successfully`;
  } else if (snapValue) {
    message = `Saved to ${snapValue} Successfully`;
  }

  return (
    <Modal
      className={`save-success-modal-container d-flex-al ${appearance === "subject" ? "subject-submit-success" : ""}`}
      open={open}
      onClose={handleClose}
      container={fullScreenRef?.current}
      disablePortal={false}>
      <div className="save-success-popup-container d-flex-col d-flex-al">
        <Image src={SuccessGif} alt="Success" width={0} height={0} />
        {message && <span className="saved-to-text">{message}</span>}
        {appearance === "subject" && <p>Your answers have been submitted. Your result is ready to review.</p>}
      </div>
    </Modal>
  );
};

export default SaveSuccessPopUp;
