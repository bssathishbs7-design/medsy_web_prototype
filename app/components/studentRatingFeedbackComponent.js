"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import "../styles/scss/app.scss";
import "../styles/scss/components/studentRatingFeedbackComponent.scss";

const StarRatingInput = dynamic(() => import("../components/starRatingInput"), {
  ssr: false,
});

const Tooltip = dynamic(
  () => import("@mui/material").then((mod) => mod.Tooltip),
  {
    ssr: false,
  }
);

const StudentFeedbackComponent = () => {
  const studentRatingCard = [
    {
      rating: 4,
      userImage: "/assests/svg/feedbackGivenPerson1.svg",
      userName: "A. Balakumaran",
      college: "Sree Balaji Medical College And Hospital",
      educationStatus: "3rd Year MBBS",
    },
    {
      rating: 3,
      userImage: "/assests/svg/feedbackGivenPerson2.svg",
      userName: "A. Dheenu",
      college: "Bhaarath Medical College And Hospital",
      educationStatus: "4th Year MBBS",
    },
    {
      rating: 3,
      userImage: "/assests/svg/feedbackGivenPerson3.svg",
      userName: "S. Adikrishnan",
      college: "Kallakurichi Government Medical College Hospital",
      educationStatus: "4th Year MBBS",
    },
    {
      rating: 4,
      userImage: "/assests/svg/feedbackGivenPerson3.svg",
      userName: "D. Kishore",
      college: "Sri Manakula Vinayagar Medical College",
      educationStatus: "4th Year MBBS",
    },
    {
      rating: 3,
      userImage: "/assests/svg/feedbackGivenPerson3.svg",
      userName: "P. Arun",
      college: "Sree Balaji Medical College And Hospital",
      educationStatus: "3rd Year MBBS",
    },
    {
      rating: 5,
      userImage: "/assests/svg/feedbackGivenPerson3.svg",
      userName: "N. Mukesh",
      college: "Bhaarath Medical College And Hospital",
      educationStatus: "2nd Year MBBS",
    },
  ];

  const scrollRef = useRef(null);
  const contentRef = useRef(null);
  const scrollPos = useRef(0);
  const contentHeight = useRef(0);
  const animationFrameId = useRef(null);

  const speed = 1;

  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => {
      window.removeEventListener("resize", checkMobile);
    };
  }, []);

  const animateScroll = () => {
    if (!scrollRef.current || !contentRef.current) return;

    if (isMobile) {
      scrollPos.current += speed;
      if (scrollPos.current >= contentRef.current.scrollWidth / 2) {
        scrollPos.current = 0;
      }
      scrollRef.current.scrollLeft = scrollPos.current;
    } else {
      scrollPos.current += speed;
      if (scrollPos.current >= contentHeight.current) {
        scrollPos.current = 0;
      }
      scrollRef.current.scrollTop = scrollPos.current;
    }

    animationFrameId.current = requestAnimationFrame(animateScroll);
  };

  useEffect(() => {
    const calculateHeight = () => {
      if (contentRef.current) {
        contentHeight.current = contentRef.current.scrollHeight / 2;
      }
    };
    calculateHeight();
    animationFrameId.current = requestAnimationFrame(animateScroll);
    window.addEventListener("resize", calculateHeight);

    return () => {
      cancelAnimationFrame(animationFrameId.current);
      window.removeEventListener("resize", calculateHeight);
    };
  }, [isMobile]);

  const handleMouseEnter = () => {
    if (animationFrameId.current) {
      cancelAnimationFrame(animationFrameId.current);
      animationFrameId.current = null;
    }
  };

  const handleMouseLeave = () => {
    if (!animationFrameId.current) {
      animationFrameId.current = requestAnimationFrame(animateScroll);
    }
  };

  return (
    <div
      style={{
        height: isMobile ? "125px" : "367px",
        overflowY: isMobile ? "hidden" : "scroll",
        overflowX: isMobile ? "auto" : "hidden",
        boxSizing: "border-box",
        paddingTop: isMobile ? "5px" : "",
      }}
      ref={scrollRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}>
      <div
        className="student-about-medsy-right-section-wrapper"
        ref={contentRef}
        style={
          isMobile
            ? {
                display: "flex",
                flexDirection: "row",
                scrollSnapType: "x mandatory",
                WebkitOverflowScrolling: "touch",
              }
            : undefined
        }>
        {[...studentRatingCard, ...studentRatingCard].map(
          (studentData, index) => (
            <div
              className="single-feedback-rating-card"
              key={index}
              style={
                isMobile
                  ? {
                      flex: "0 0 auto",
                      scrollSnapAlign: "start",
                      marginRight: "12px",
                      borderBottom: "none",
                    }
                  : undefined
              }>
              <Image
                alt={studentData.userName}
                src={studentData.userImage}
                width={63}
                height={63}
                style={{ borderRadius: "50%" }}
              />
              <div className="feedback-rating-card-right-section">
                <div className="user-name">{studentData.userName}</div>
                <Tooltip title={studentData.college}>
                  <div className="user-college">{studentData.college}</div>
                </Tooltip>
                <div className="user-education-data">
                  {studentData.educationStatus}
                </div>
                <StarRatingInput rating={studentData.rating} />
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default StudentFeedbackComponent;
