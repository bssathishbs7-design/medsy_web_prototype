import dynamic from "next/dynamic";
import Modal from "@mui/material/Modal";
import Image from "next/image";
import "../styles/scss/components/deepDiveSummarizePopUp.scss";
import CrossIcon from "../../public/assests/svg/crossIcon.svg";
import CrossIconDark from "../../public/assests/svgDark/crossIconDark.svg";
import { useTheme } from "./themeContent";

const Markdown = dynamic(() => import("./commonMarkDownRenderer"), { ssr: false });


const DeepDiveSummarizePopUp = ({
  open,
  setopen,
  deepDiveSummarizeData,
  deepDiveSummarizeType,
  currentlayer,
}) => {
  const { theme, toggleTheme } = useTheme();

  return (
    <>
      <Modal
        open={open}
        onClose={() => setopen(false)}
        className='deep-dive-summarize-modal-container'
      >
        <div className='deep-dive-summarize-main-container d-flex-col gap-16'>
          <div className='deep-dive-summarize-header d-flex-jb'>
            <span>
              {deepDiveSummarizeType == "summarize"
                ? "Summarize Content"
                : "Deep Dived Content"}
            </span>
            <Image
              src={theme === "light" ? CrossIcon : CrossIconDark}
              alt='alt'
              width={16}
              height={16}
              className='cursor-ptr'
              onClick={() => setopen(false)}
            />
          </div>
          <div className='deep-dive-summarize-container d-flex-col gap-8'>
            <div className='deep-dive-summarize-inner-container d-flex-col gap-8'>
              <Markdown
                valContent={
                  deepDiveSummarizeData &&
                  Object.values(deepDiveSummarizeData)[0]
                }
                currentlayer={currentlayer}
              />
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default DeepDiveSummarizePopUp;
