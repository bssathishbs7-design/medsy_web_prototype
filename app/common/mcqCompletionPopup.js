"use client";

import React, { useEffect } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import "../styles/scss/common/mcqCompletionPopup.scss";

import Modal from "@mui/material/Modal";
import SuccessGif from "../../public/assests/gif/successtick.gif";

const McqCompletionPopup = ({ open, setopen, content }) => {
  const handleClose = () => {
    setopen(false);
  };

  useEffect(() => {
    setTimeout(() => {
      setopen(false);
    }, 7000);
  }, [open]);

  return (
    <Modal
      className="mcq-success-modal-container d-flex-al"
      open={open}
      onClose={handleClose}
      disablePortal={false}
    >
      <div className="mcq-completion-popup-container d-flex-al">
        <Image src={SuccessGif} alt="alt" width={0} height={0} />
        <span className="mcq-completion-text">{content}</span>
      </div>
    </Modal>
  );
};

export default McqCompletionPopup;
