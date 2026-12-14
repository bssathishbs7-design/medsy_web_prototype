import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import "../styles/scss/components/videoPlayerPopUp.scss";
import "./videoPlayerPopUp.css";

const Modal = dynamic(() => import("@mui/material").then((mod) => mod.Modal), {
  ssr: false,
});
const TransformWrapper = dynamic(
  () => import("react-zoom-pan-pinch").then((mod) => mod.TransformWrapper),
  { ssr: false }
);
const TransformComponent = dynamic(
  () => import("react-zoom-pan-pinch").then((mod) => mod.TransformComponent),
  { ssr: false }
);

import CloseIcon from "../../public/assests/svg/crossIcon.svg";
import CloseIconDark from "../../public/assests/svgDark/crossIconDark.svg";
import { useTheme } from "./themeContent";

const VideoPlayerPopUp = ({
  openVideo,
  setopenVideo,
  clickedData,
  isImage,
  fullScreenRef,
}) => {
  const { theme, toggleTheme } = useTheme();
  return (
    <>
      <Modal
        open={openVideo}
        onClose={() => setopenVideo(false)}
        sx={{
          "& .MuiBackdrop-root": {
            backgroundColor: isImage ? "transparent" : "",
          },
          backdropFilter: "blur(7px)",
        }}
        className={`video-player-modal-main-container${isImage ? " lesson-image-viewer" : ""}`}
        container={fullScreenRef?.current}
      >
        <div
          className={
            isImage
              ? `video-player-container d-flex-col gap-8`
              : "video-player-container-bg d-flex-col"
          }
        >
          <div className="video-player-header d-flex">
            <div className="video-player-title">{clickedData?.title}</div>
            <div className="video-player-close-icon">
              <Image
                src={theme === "dark" ? CloseIconDark : CloseIcon}
                alt="alt"
                width={16}
                height={16}
                onClick={() => setopenVideo(false)}
                className="cursor-ptr"
              />
            </div>
          </div>
          {isImage ? (
            <>
              {/* <img
                src={clickedData?.src?.length > 0 ? clickedData?.src : "-"}
                alt=""
                className="video-player-img"
              /> */}

              <TransformWrapper
                limitToBounds={true}
                alignmentAnimation={{ sizeX: 0, sizeY: 0 }}
                centerZoomedOut={true}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <TransformComponent>
                    <img
                      src={
                        clickedData?.src?.length > 0 ? clickedData?.src : "-"
                      }
                      alt=""
                      referrerPolicy="no-referrer"
                      className="video-player-img"
                    />
                  </TransformComponent>
                </div>
              </TransformWrapper>

              {clickedData?.url && <span className="source-url-text d-flex gap-8">
                Source Url:
                <Link href={clickedData?.url} target="_blank">
                  Link
                </Link>
              </span>}
            </>
          ) : (
            <>
              <iframe
                src={clickedData?.src?.length > 0 ? clickedData?.src : "-"}
                width={550}
                height={550}
                allowFullScreen
                className="iframe-container
                "
              ></iframe>
              {/* <span className='source-url-text d-flex gap-8'>
                Source Url:
                <Link href={clickedData?.url}>Link</Link>
              </span> */}
            </>
          )}
        </div>
      </Modal>
    </>
  );
};

export default VideoPlayerPopUp;
