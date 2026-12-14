"use client";
import React, { useEffect, useRef } from "react";
import "../styles/scss/components/upcomingCard.scss";
import { useRouter } from "next/navigation";

const UpComingCard = ({ val }) => {
  const content = val && val?.notes[0];
  const router = useRouter();
  const institution = localStorage.getItem("institution");

  const handleRoute = () => {
    router.push(`/${institution}/learn/${val?.path_url}`);
  };
  const elementRef = useRef();
  useEffect(() => {}, [elementRef]);
  return (
    <div
      className="upcoming-card-container d-flex-col cursor-ptr"
      onClick={handleRoute}>
      <span className="upcoming-card-title">{val && val?.name}</span>
      <span className="upcoming-card-content" ref={elementRef}>
        {content && Object.values(content)[0]}
      </span>
    </div>
  );
};

export default UpComingCard;
