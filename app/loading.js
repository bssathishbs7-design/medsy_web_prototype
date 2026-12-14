"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import loader from "../public/assests/gif/loader.gif";
import "../app/styles/scss/common/index.scss";
const Modal = dynamic(() => import("@mui/material/Modal"));

/** @param {{ fullScreenRef?: import('react').RefObject<HTMLElement> }} props */
const Loader = ({ fullScreenRef }) => {
  return (
    <div className="loader-container">
      <Modal
        open={true}
        hideBackdrop
        className={`d-flex-full outline-none `}
        container={fullScreenRef?.current}>
        <Image
          src={loader}
          width={150}
          height={150}
          alt="Loading"
          unoptimized
          className="outline-none"
        />
      </Modal>
    </div>
  );
};

export default Loader;
