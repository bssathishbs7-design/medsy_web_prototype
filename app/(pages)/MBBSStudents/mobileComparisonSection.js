"use client";

import Image from "next/image";
import "../../styles/scss/components/mobileComparisonSection.scss";
import MobileCTASection from "./mobileCTASection";

const comparisonData = [
  {
    without: "Overloaded by scattered, unfocused notes.",
    with: "AI-curated NMC-aligned modules consolidate subjects.",
  },
  {
    without: "Hours of videos, zero recall.",
    with: "Active recall & spaced repetition ensure lasting memory.",
  },
  {
    without: "Generic learning ignores personal needs.",
    with: "AI adapts paths to strengths and gaps.",
  },
  {
    without: "Late PG preparation",
    with: "PG mindset and skills from day one.",
  },
  {
    without: "Endless planning, zero studying.",
    with: "Save 3–4 hours daily with zero-guesswork smart plans.",
  },
];

const MobileComparisonSection = () => {
  return (
    <div className="marketing-mobile-comparison-container">
      <div className="marketing-comparison-badge">
        <div className="marketing-comparison-badge-text">
          <img src={"/assests/svg/marketingWhyChooseBadge.svg"}></img> Why
          Choose Medsy
        </div>
      </div>

      <div className="marketing-comparison-title">Studying Hard?</div>

      <div className="marketing-comparison-heading">
        May be It’s Time to Study Smart.
        <img
          style={{ position: "relative", top: " -14px" }}
          src={"/assests/svg/marketingStudySmartLiner.svg"}
        ></img>
      </div>

      <div className="comparison-heading">
        With the right system, you can learn faster, remember longer, and stress
        less.
      </div>

      {/* Table Header */}
      <div className="comparison-header">
        <div className="without-header">Without Medsy</div>
        <div className="with-header">With Medsy</div>
      </div>

      {/* Table Rows */}
      {comparisonData.map((item, index) => (
        <div key={index} className="comparison-row">
          <div className="without-col">
            <div className="without-text">{item.without}</div>
            <img
              src={"/assests/svg/marketingWrongIcon.svg"}
              className="cross-icon"
            ></img>
          </div>

          <div className="with-col">
            <div className="with-text">{item.with}</div>
            <img
              src={"/assests/svg/marketingWhyChooseRightIcon.svg"}
              className="check-icon"
            ></img>
          </div>
        </div>
      ))}

      {/* Feature Badges */}
      <div className="feature-badges-wrapper">
        <div className="feature-badges">
          <div
            className="badge"
            style={{ background: "#E8F1C9", color: "#6E8C00", width: "45%" }}
          >
            24/7 AI Support
          </div>
          <div
            className="badge"
            style={{ background: "#DDE7F7", color: "#2C5FB8", width: "55%" }}
          >
            60 + Subject Level Exams
          </div>
        </div>
        <div className="feature-badges">
          <div
            className="badge"
            style={{ background: "#EED7F6", color: "#B246C2", width: "55%" }}
          >
            350+ Topic Level Test Series
          </div>
          <div
            className="badge"
            style={{ background: "#F5E6CC", color: "#B87300", width: "45%" }}
          >
            3000+ Competencies
          </div>
        </div>
      </div>

      <MobileCTASection />
    </div>
  );
};

export default MobileComparisonSection;
