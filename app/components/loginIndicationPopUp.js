"use client";
import dynamic from "next/dynamic";
import React, { useState } from "react";
import Modal from "@mui/material/Modal";
import Image from "next/image";
import "../styles/scss/components/loginIndicationPopUp.scss";
import CrossIcon from "../../public/assests/svg/crossIcon.svg";
import { useRouter } from "next/navigation";
const SignInPage = dynamic(() => import("./signInPage"), { ssr: false });
const SignUpPage = dynamic(() => import("./signUpPage"), { ssr: false });

const LoginIndicationPopUp = ({
  openLoginIndicationPopup,
  setOpenLoginIndicationPopup,
  fullScreenRef,
}) => {
  const router = useRouter();
  const [sign, setSign] = useState(false);

  return (
    <Modal
      open={openLoginIndicationPopup}
      onClose={() => setOpenLoginIndicationPopup(false)}
      container={fullScreenRef?.current}
      className="login-indication-modal-container d-flex-full"
    >
      <div className="login-indication-container">
        <Image
          src={CrossIcon}
          alt="alt"
          width={24}
          height={24}
          className="login-indication-cross-icon cursor-ptr"
          onClick={() => setOpenLoginIndicationPopup(false)}
        />
        {sign ? (
          <SignUpPage setSign={setSign} setOpen={setOpenLoginIndicationPopup} />
        ) : (
          <SignInPage setSign={setSign} setOpen={setOpenLoginIndicationPopup} />
        )}
      </div>
    </Modal>
  );
};

export default LoginIndicationPopUp;
