"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Icons } from "../helper/common/allIconsData";
import "../styles/scss/components/confirmExamSubmitPopup.scss";

const Modal = dynamic(() => import("@mui/material/Modal"), { ssr: false });

const ConfirmExamSubmitPopup = ({
  appearance,
  open,
  setOpen,
  onConfirm,
  onCancel,
  fullScreenRef,
  message = "Do you want to submit the exam?",
  cancelLabel = "No",
  confirmLabel = "Yes",
}) => {
  const icons = Icons();

  return (
    <div>
      <Modal
        keepMounted
        open={open}
        onClose={() => setOpen(false)}
        style={{ backdropFilter: "blur(7px)", background: "transparent" }}
        container={fullScreenRef?.current}
        className={`confirm-exam-submit-model d-flex-col gap-16 ${appearance === "subject" ? "subject-submit-dialog" : ""}`}
      >
        <div className="confirm-exam-submit d-flex-col" role="dialog" aria-modal="true" aria-label={message}>
          <div
            className="cancel-btn d-flex-jb cursor-ptr"
            onClick={() => setOpen(false)}
          >
            <Image src={icons[0].crossIcon} width={24} height={24} alt="alt" />
          </div>
          {appearance === "subject" && <span className="subject-dialog-eyebrow">READY TO FINISH?</span>}
          <p>{message}</p>
          {appearance === "subject" && <div className="subject-dialog-description">Check your answers before submitting. You can then review your result and available feedback.</div>}
          <div className="confirm-btn d-flex-jb">
            <button
              className="cancel-btn cursor-ptr"
              onClick={() => {
                setOpen(false);
                onCancel && onCancel();
              }}
            >
              {cancelLabel}
            </button>
            <button
              className="submit-btn cursor-ptr"
              onClick={() => {
                setOpen(false);
                onConfirm();
              }}
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ConfirmExamSubmitPopup;
