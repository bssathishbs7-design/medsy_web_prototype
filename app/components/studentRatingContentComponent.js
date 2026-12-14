"use client";

import React, { useRef, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import "../styles/scss/components/studentRatingContentComponent.scss";
import Image from "next/image";

const StarRatingInput = dynamic(() => import("../components/starRatingInput"), {
  ssr: false,
});

const Tooltip = dynamic(
  () => import("@mui/material").then((mod) => mod.Tooltip),
  {
    ssr: false,
  }
);

const StudentRatingContentComponent = () => {
  const scrollRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [cardWidth, setCardWidth] = useState(473);

  const cards = [
    {
      rating: 3,
      userImage: "/assests/svg/feedbackGivenPerson3.svg",
      userName: "T. Abdul Majeed Arshad",
      college: "Sree Balaji Medical College And Hospital",
      educationStatus: "4th Year MBBS",
      content:
        "Medsy completely changed my study approach. I went from struggling with Pathology to scoring 85% in my recent exam. The adaptive learning really works!",
    },
    {
      rating: 5,
      userImage: "/assests/svg/feedbackGivenPerson3.svg",
      userName: "H. Arshad",
      college: "Bhaarath Medical College And Hospital",
      educationStatus: "4th Year MBBS",
      content:
        "The performance analytics show me exactly where I stand. I can see my weak areas and track improvement over time. It's like having a personal coach.",
    },
    {
      rating: 5,
      userImage: "/assests/svg/feedbackGivenPerson3.svg",
      userName: "A. Kumar",
      college: "Kallakurichi Government Medical College Hospital",
      educationStatus: "2nd Year MBBS",
      content:
        "Clinical case integration helped me connect theory to practice from day one. I feel more prepared for my clinical years already.",
    },
    {
      rating: 4,
      userImage: "/assests/svg/feedbackGivenPerson3.svg",
      userName: "G. Karan",
      college: "Sri Manakula Vinayagar Medical College",
      educationStatus: "3rd Year MBBS",
      content:
        "The smart notes feature is incredible.All subjects in one place, beautifully organized. I save 4 hours daily that I used to waste searching for resources",
    },
  ];

  const duplicatedCards = [...cards, ...cards, ...cards];

  useEffect(() => {
    const updateWidth = () => {
      const width = window.innerWidth;
      if (width <= 480) {
        setCardWidth(width - 52);
      } else {
        setCardWidth(473);
      }
    };

    updateWidth();

    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  const scrollToIndex = (index) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollTo({
      left: index * cardWidth,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    const cardsPerSet = cards.length;
    const setWidth = cardWidth * cardsPerSet;

    container.scrollLeft = 0;

    const onScroll = () => {
      const index = Math.round(container.scrollLeft / cardWidth) % cardsPerSet;
      setCurrentIndex(index);
    };

    container.addEventListener("scroll", onScroll);

    const interval = setInterval(() => {
      const newScrollLeft = container.scrollLeft + cardWidth;

      if (newScrollLeft >= setWidth * 2) {
        container.style.scrollBehavior = "auto";
        container.scrollLeft = container.scrollLeft - setWidth;
        requestAnimationFrame(() => {
          container.style.scrollBehavior = "smooth";
        });
      } else {
        container.scrollLeft = newScrollLeft;
      }
    }, 3000);

    return () => {
      container.removeEventListener("scroll", onScroll);
      clearInterval(interval);
    };
  }, [cardWidth]);

  return (
    <div className="slider-container" style={{ overflowX: "hidden" }}>
      <div
        className="student-about-medsy-left-section"
        ref={scrollRef}
        style={{
          display: "flex",
          overflowX: "scroll",
          scrollBehavior: "smooth",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
          scrollSnapType: "x mandatory",
          padding: "8px",
        }}>
        {duplicatedCards.map((data, index) => (
          <div
            className="medsy-feedback-card"
            key={index}
            style={{
              flex: `0 0 ${cardWidth}px`,
              width: `${cardWidth}px`,
              minWidth: `${cardWidth}px`,
              boxSizing: "border-box",
              padding: "16px",
              scrollSnapAlign: "center",
              position: "relative",
              backgroundColor: "#fff",
              boxShadow: "0px 2px 6.2px rgba(0, 0, 0, 0.13)",
              borderRadius: "8px",
            }}>
            <Image
              alt="quote"
              src="/assests/svg/downQuotationImg.svg"
              width={37}
              height={28}
            />
            <div className="student-about-medsy-content-wrapper">
              <div className="student-about-medsy-content">{data.content}</div>
            </div>
            <div className="up-quotation-image-wrapper">
              <Image
                alt="quote"
                className="up-quotation-image"
                src="/assests/svg/upQuotationImg.svg"
                width={37}
                height={28}
              />
            </div>
            <div className="left-section-feedback-cards">
              <div className="single-feedback-rating-card">
                <div className="feedback-rating-card-left-section">
                  <Image
                    alt="user"
                    src={data.userImage}
                    width={63}
                    height={63}
                  />
                </div>
                <div className="feedback-rating-card-right-section">
                  <div className="user-name">{data.userName}</div>
                  <Tooltip title={data.college}>
                    <div className="user-college">{data.college}</div>
                  </Tooltip>
                  <div className="user-education-data">
                    {data.educationStatus}
                  </div>
                  <StarRatingInput rating={data.rating} />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div
        className="dotted-indicator-container"
        style={{ textAlign: "center", marginTop: 16 }}>
        {cards.map((_, i) => (
          <span
            key={i}
            onClick={() => scrollToIndex(i)}
            style={{
              display: "inline-block",
              width: 9,
              height: 9,
              margin: "0 3.5px",
              borderRadius: "50%",
              backgroundColor: currentIndex === i ? "#696969" : "#D9D9D9",
              cursor: "pointer",
              transition: "background-color 0.3s",
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default StudentRatingContentComponent;
