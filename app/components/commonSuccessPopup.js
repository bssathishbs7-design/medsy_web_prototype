import React, { useEffect } from "react";
import "../styles/scss/components/commonSuccessPopup.scss";
import Modal from "@mui/material/Modal";
import Image from "next/image";
import SuccessPopupIcon from "../../public/assests/svg/commonSuccessPopupIcon.svg";

const CommonSuccessPopup = ({ isOpen, onClose, icon, innerText }) => {
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        onClose();
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [isOpen, onClose]);

  return (
    <Modal open={isOpen} onClose={onClose} className="d-flex">
      <div className="common-success-popup-wrapper">
        <Image src={icon ? icon : SuccessPopupIcon} alt="success-icon" />
        <div className="common-success-popup-inner-text">{innerText}</div>
      </div>
    </Modal>
  );
};

export default CommonSuccessPopup;
