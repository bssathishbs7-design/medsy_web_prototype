"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import dynamic from "next/dynamic";
import LessonImageGallery from "./LessonImageGallery";

import getImagesApi from "../helper/apicalls/components/getImages";
import { usePathname } from "next/navigation";
import Cookies from "js-cookie";

const VideoPlayerPopUp = dynamic(() => import("./videoPlayerPopUp"), {
  ssr: false,
});
const GetImagesComponent = ({
  content,
  json,
  markDownDataWithSequence,
  setimageVideoJson,
  imageVideoJson,
  updatedSplitData,
  setmarkDownDataWithSequence,
  filteredData,
  onLoad,
  registerController,
  componentsPermissionData,
  currentlayer,
  setOpenCommon,
  setOpenType,
  fullScreenRef,
}) => {
  const [openVideo, setopenVideo] = useState(false);
  // const [isGetMoreActive, setisGetMoreActive] = useState(false);
  const [isImage, setisImage] = useState(true);
  const pathname = usePathname();
  const [imageStatus, setImageStatus] = useState("pending");
  const currpath = pathname.split("/").filter((v) => v != "");
  const [imageData, setimageData] = useState([]);
  const token = Cookies.get("token");
  const [clickedData, setclickedData] = useState({
    src: "",
    url: "",
  });
  const imageContainerRef = useRef(null);
  const hasLoadedUsableImage = useRef(false);
  const [apiCalled, setApiCalled] = useState(false);
  // const [openLoginIndicationPopup, setOpenLoginIndicationPopup] =
  //   useState(false);

  const handleImageLoad = useCallback(() => {
    if (hasLoadedUsableImage.current) return;
    hasLoadedUsableImage.current = true;
    onLoad?.();
  }, [onLoad]);

  const getImages = useCallback(() => {
    const controller = new AbortController();
    registerController(controller);
    const searchText = [
      content?.content,
      content?.query,
      content?.description,
      content?.caption,
      content?.title,
      content?.prompt,
      typeof content === "string" ? content : "",
    ].find((value) => typeof value === "string" && value.trim());
    // Content generation saves this component's image set and stores its ID here.
    // Sending it makes the backend return that exact set (incl. admin edits).
    const imageSetId =
      typeof content?.id === "string" && /^[a-f0-9]{24}$/i.test(content.id)
        ? content.id
        : undefined;
    getImagesApi(
      "image",
      searchText || "",
      currentlayer,
      currpath[currpath?.length - 1],
      token,
      controller.signal,
      imageSetId
    )
      .then((data) => {
        const images = Array.isArray(data) ? data.filter((item) => item?.img_src) : [];
        setImageStatus(images.length > 0 ? "ready" : "empty");
        setimageData(images);
      })
      .catch((error) => {
        if (error.name === "AbortError") {
          return;
        }
        setImageStatus("error");
        console.error("Error fetching images:", error);
      });
  }, [
    content,
    currentlayer,
    currpath,
    registerController,
    token,
  ]);

  useEffect(() => {
    const currentRef = imageContainerRef.current;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !apiCalled) {
          getImages();
          setApiCalled(true);
          if (currentRef) {
            observer.unobserve(currentRef);
          }
        }
      },
      { threshold: 0.1 }
    );

    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [apiCalled, getImages]);

  const dropBrokenImage = (src) => {
    setimageData((current) => {
      const next = current.filter((item) => item?.img_src !== src);
      if (next.length === 0) setImageStatus("error");
      return next;
    });
  };

  const handleUpdate = (val, sourceUrl) => {
    if (!token) {
      setOpenType("login");
      setOpenCommon(true);
      return;
    }
    const isHavePermission = componentsPermissionData?.some(
      (val) => val?.name == "Images"
    );

    if (!isHavePermission) {
      setOpenType("subscription");
      setOpenCommon(true);
      return;
    }

    const data = {
      src: val,
      url: sourceUrl,
    };
    setclickedData(data);
    setopenVideo(true);
  };

  return (
    <div ref={imageContainerRef}>
      {/* {openLoginIndicationPopup && (
        <LoginIndicationPopUp
          openLoginIndicationPopup={openLoginIndicationPopup}
          setOpenLoginIndicationPopup={setOpenLoginIndicationPopup}
        />
      )} */}

      {clickedData && openVideo && (
        <VideoPlayerPopUp
          openVideo={openVideo}
          setopenVideo={setopenVideo}
          clickedData={clickedData}
          isImage={isImage}
          fullScreenRef={fullScreenRef}
        />
      )}

      {imageData?.length > 0 ? (
        <LessonImageGallery images={imageData} onExpand={handleUpdate}
          onImageLoad={handleImageLoad} onImageError={dropBrokenImage} />
      ) : imageStatus === "empty" ? (
        <p>No images are available for this section.</p>
      ) : imageStatus === "error" ? (
        <p>Images could not be loaded. Please try again later.</p>
      ) : null}
    </div>
  );
};

export default GetImagesComponent;
