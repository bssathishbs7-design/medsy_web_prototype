"use client";
import Image from "next/image";
import React, { useEffect, useMemo, useRef, useState } from "react";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { Typography } from "@mui/material";

const corePillarsComponent = ({ corePillars }) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [pillarIndex, setPillarIndex] = useState(0);
  const pillarsLen = corePillars.length;

  const [visibleCount, setVisibleCount] = useState(
    typeof window !== "undefined" && window.innerWidth <= 720 ? 1 : 3
  );

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 720px)");
    const update = () => setVisibleCount(mq.matches ? 1 : 3);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    const maxIndex = Math.max(0, pillarsLen - visibleCount);
    setPillarIndex((i) => Math.min(Math.max(0, i), maxIndex));
  }, [visibleCount, pillarsLen]);

  const maxIndex = Math.max(0, pillarsLen - visibleCount);

  const nextPillar = () => setPillarIndex((i) => Math.min(i + 1, maxIndex));
  const prevPillar = () => setPillarIndex((i) => Math.max(i - 1, 0));

  const percentPerCard = 100 / visibleCount;
  const translatePercent = pillarIndex * percentPerCard;

  return (
    <div className="marketing-pillars-header-wrapper">
      <div className="marketing-pillars-header">
        <div className="marketing-trust-badge">
          {" "}
          <Typography className="marketing-trust-badge-text">
            Features
          </Typography>
        </div>
        <h2
          className="marketing-section-title"
          style={{ display: "block", fontSize: "34px" }}
        >
          <span className="marketing-highlight" style={{ fontSize: "34px" }}>
            {" "}
            One System
          </span>
          . One Solution.
        </h2>
        <h2
          className="marketing-section-title"
          // id="desktop-view-element"
          style={{ fontSize: "34px", justifyContent: "center" }}
        >
          Everything You Need to{" "}
          <div className="underline-div" style={{ alignItems: "center" }}>
            <span className="marketing-highlight" style={{ fontSize: "34px" }}>
              Stay Ahead in MBBS{" "}
            </span>{" "}
            <Image
              id="desktop-view-element"
              alt="alt"
              src={"/assests/svg/346Underline.svg"}
              width={346}
              height={7}
            />
          </div>
        </h2>
        <div id="mobile-view-element">
          <h2
            className="marketing-section-title"
            style={{
              fontSize: "34px",
              justifyContent: "center",
            }}
          >
            Everything You
          </h2>
          <h2
            className="marketing-section-title"
            style={{
              fontSize: "34px",
              justifyContent: "center",
              flexDirection: "row",
            }}
          >
            Need{" "}
            <span className="marketing-highlight" style={{ fontSize: "34px" }}>
              to Stay
            </span>
          </h2>
          <span className="marketing-highlight" style={{ fontSize: "34px" }}>
            Ahead in MBBS{" "}
          </span>{" "}
        </div>
        <div className="marketing-trust-badge badge-description">
          {" "}
          <Typography className="marketing-trust-badge-text ">
            Real features. Real results. Designed to help you learn faster,
            remember longer, and think like a doctor.
          </Typography>
        </div>
      </div>
      <div className="marketing-pillars-carousel">
        <button
          className="marketing-carousel-nav marketing-carousel-prev"
          onClick={prevPillar}
          aria-label="previous pillar"
        >
          <ChevronLeftIcon />
        </button>

        <div
          className="marketing-pillars-carousel-container"
          style={{
            width: "100%",
            maxWidth: 980,
          }}
        >
          <div
            className="marketing-pillars-row"
            style={{
              display: "flex",
              gap: 16,
              transform: `translateX(-${translatePercent}%)`,
              transition: "transform 320ms ease",
              width: `100%`,
            }}
          >
            {corePillars.map((pillar, index) => {
              const isActive = index === pillarIndex;
              const isHovered = hoveredIndex === index;
              return (
                <div
                  key={pillar.title}
                  className={`marketing-pillar-card ${
                    isActive ? "active" : ""
                  }`}
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  onClick={() => setPillarIndex(Math.min(index, maxIndex))}
                  role="button"
                  tabIndex={0}
                  style={{
                    background: isHovered ? pillar.color : pillar.background,
                    border: `2px solid ${pillar.border}`,
                    display: "flex",
                  }}
                >
                  <div
                    className="marketing-pillar-icon"
                    style={{
                      backgroundColor: isHovered ? "#fff" : pillar.color,
                      borderRadius: "50%",
                      height: "75px",
                    }}
                    aria-hidden="true"
                  >
                    <div
                      style={{
                        padding: "20px 20px 18px 20px",
                        borderRadius: "50px",
                      }}
                    >
                      <Image
                        src={isHovered ? pillar.hoverIcon : pillar.icon}
                        alt={pillar.title}
                        width={35}
                        height={35}
                      />
                    </div>
                  </div>

                  <div className="marketing-pillar-body">
                    <div
                      className="marketing-pillar-title"
                      style={{ color: isHovered ? "#fff" : pillar.color }}
                      dangerouslySetInnerHTML={{ __html: pillar.title }}
                    />
                    <div
                      className="marketing-pillar-description"
                      style={{ color: isHovered ? "#fff" : "#121212" }}
                      dangerouslySetInnerHTML={{ __html: pillar.description }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <button
          className="marketing-carousel-nav marketing-carousel-next"
          onClick={nextPillar}
          aria-label="next pillar"
        >
          <ChevronRightIcon />
        </button>
      </div>
    </div>
  );
};

export default corePillarsComponent;
