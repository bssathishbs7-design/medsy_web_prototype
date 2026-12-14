"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import "../styles/scss/components/getVideos.scss";
import Cookies from "js-cookie";
import PLayVideoIcon from "../../public/assests/images/videoIconNew.png";
import getVideosApi from "../helper/apicalls/components/getVideos";
import { usePathname } from "next/navigation";

const VideoPlayerPopUp = dynamic(() => import("./videoPlayerPopUp"), {
  ssr: false,
});
const ImageVideoSkeleton = dynamic(() => import("./imageVideoSkeleton"), {
  ssr: false,
});

const GetVideos = ({
  content,
  json,
  markDownDataWithSequence,
  setmarkDownDataWithSequence,
  onLoad,
  registerController,
  currentlayer,
  componentsPermissionData,
  setOpenCommon,
  setOpenType,
  fullScreenRef,
}) => {
  const token = Cookies.get("token");
  const [openVideo, setopenVideo] = useState(false);
  const pathname = usePathname();
  const currpath = pathname.split("/").filter((v) => v != "");
  const [videoData, setvideoData] = useState([]);
  const [isApiFails, setisApiFails] = useState(false);
  const [clickedData, setclickedData] = useState({
    src: "",
    url: "",
    title: "",
  });
  // const [openLoginIndicationPopup, setOpenLoginIndicationPopup] =
  //   useState(false);
  const [isImage, setisImage] = useState(false);
  const [firstData, setfirstData] = useState("");

  const getVideos = () => {
    const controller = new AbortController();
    registerController(controller);
    getVideosApi(
      "video",
      content?.content,
      currentlayer,
      currpath[currpath?.length - 1],
      token,
      controller.signal
    )
      .then((data) => {
        if (data?.message) {
          setisApiFails(true);
        }
        setvideoData(data?.length ? data : []);
      })
      .catch((error) => {
        if (error.name === "AbortError") {
          return;
        }
        console.error("Error fetching Videos:", error);
      });
  };

  useEffect(() => {
    content && getVideos();
  }, []);

  const handleUpdate = (val, sourceUrl, title) => {
    if (!token) {
      setOpenType("login");
      setOpenCommon(true);
      return;
    }
    const isHavePermission = componentsPermissionData?.some(
      (val) => val?.name == "Videos"
    );
    if (!isHavePermission) {
      setOpenType("subscription");
      setOpenCommon(true);
      return;
    }

    setclickedData({
      src: val,
      url: sourceUrl,
      title: title,
    });
    setopenVideo(true);
  };

  useEffect(() => {
    if (videoData.length > 0) {
      onLoad?.();
    }
  }, [videoData]);

  return (
    <>
      {/* {openLoginIndicationPopup && (
        <LoginIndicationPopUp
          openLoginIndicationPopup={openLoginIndicationPopup}
          setOpenLoginIndicationPopup={setOpenLoginIndicationPopup}
        />
      )} */}
      {clickedData && (
        <VideoPlayerPopUp
          openVideo={openVideo}
          setopenVideo={setopenVideo}
          clickedData={clickedData}
          isImage={isImage}
          fullScreenRef={fullScreenRef}
        />
      )}
      {videoData?.length > 0 ? (
        <div className="videos-main-container d-flex-col gap-8">
          <div className="top-videos-container d-flex gap-8">
            {videoData?.length > 0 && (
              <div className="top-left-video-container">
                <img
                  src={videoData && videoData[0] && videoData[0]?.thumbnail}
                  alt="alt"
                  width={0}
                  height={0}
                  className="top-left-video-container-img"
                />
                <span
                  className="top-left-video-container-img-text cursor-ptr"
                  onClick={() =>
                    handleUpdate(
                      videoData[0] && videoData[0]?.iframe_src,
                      videoData[0] && videoData[0]?.url,
                      videoData[0] && videoData[0]?.title
                    )
                  }
                >
                  <Image src={PLayVideoIcon} alt="alt" width={48} height={48} />
                </span>
              </div>
            )}
            <div className="top-right-video-container d-flex-col gap-8">
              <div className="top-right-video-inner-container1 d-flex gap-8">
                {videoData?.length > 0 &&
                  videoData?.slice(1, 3).map((val, key) => (
                    <div className="top-right-video-img-container" key={key}>
                      <img
                        src={val && val?.thumbnail}
                        alt="alt"
                        className="top-right-video-container-img"
                      />
                      <span
                        className="top-right-video-container-img-text cursor-ptr"
                        onClick={() =>
                          handleUpdate(val?.iframe_src, val?.url, val?.title)
                        }
                      >
                        <Image
                          src={PLayVideoIcon}
                          alt="alt"
                          width={36}
                          height={36}
                        />
                      </span>
                    </div>
                  ))}
                {/* <div className="top-right-video-img-container">
                <Image
                  src={Image2}
                  alt="alt"
                  width={0}
                  height={0}
                  className="top-right-video-container-img"
                />
                <span className="top-right-video-container-img-text cursor-ptr">
                  <Image src={PLayVideoIcon} alt="alt" width={48} height={48} />
                </span>
              </div> */}
              </div>
            </div>
          </div>
          {/* <div className='bottom-buttons-container cursor-ptr'>
            <Image src={ImageIcon} alt='alt' width={16} height={16} />
            <span className='video-container-btn-text'>Get videos</span>
          </div> */}
        </div>
      ) : !isApiFails ? (
        <ImageVideoSkeleton />
      ) : (
        <p className="">
          Videos cannot be generated at this time. Please refer to the relevant
          sections above for more details and alternative solutions.
        </p>
      )}
    </>
  );
};

export default GetVideos;
