"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
const Modal = dynamic(() => import("@mui/material/Modal"), { ssr: false });
import "../styles/scss/components/suggestionPopUp.scss";
import { useTheme } from "./themeContent";
import CrossIcon from "../../public/assests/svg/crossIcon.svg";
import CrossIconDark from "../../public/assests/svgDark/crossIconDark.svg";



const SuggestionPopUp = ({ open, handleClose, suggestionData }) => {
  const { theme, toggleTheme } = useTheme();
  return (
    <Modal
      open={open}
      onClose={handleClose}
      aria-labelledby='modal-modal-title'
      aria-describedby='modal-modal-description'
      className='suggestion-modal-container'
    >
      <div className='suggestion-main-container d-flex-col gap-16'>
        <div className='suggestion-header d-flex-jb'>
          <span>Suggested Questions</span>
          <Image
            src={theme === "light" ? CrossIcon : CrossIconDark}
            alt='alt'
            width={16}
            height={16}
            className='cursor-ptr'
            onClick={handleClose}
          />
        </div>
        <div className='suggestion-container d-flex-col gap-8'>
          {suggestionData?.length > 0 &&
            suggestionData?.map((val, key) => (
              <div
                className='suggestion-inner-container d-flex-col gap-8'
                key={key}
              >
                <span className='suggestion-inner-question'>
                  {key + 1}. {val && val?.question}
                </span>
                <span className='suggestion-inner-answer'>
                  {val && val?.answer}
                </span>
              </div>
            ))}
        </div>
      </div>
    </Modal>
  );
};

export default SuggestionPopUp;
