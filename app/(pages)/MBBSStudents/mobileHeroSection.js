"use client";

import { useState } from "react";
import { Typography } from "@mui/material";
import Image from "next/image";
import "../../styles/scss/components/mobileHeroSection.scss";
import AutoCarousel from "../../components/commonAutoScroll";
import MobileCTASection from "./mobileCTASection";

const features = [
  {
    title: "Adaptive Learning Paths",
    icon: "/assests/svg/adaptiveImage.svg",
    bg: "#FDD8E0",
    border: "#FFE1E7",
  },
  {
    title: "NMC Aligned - Learning Modules",
    icon: "/assests/svg/nmcImage.svg",
    bg: "#FFEFCE",
    border: "#FFEFCE",
  },
  {
    title: "Intellectual Engagement Modules",
    icon: "/assests/svg/intellectualImage.svg",
    bg: "#E3F4BA",
    border: "#E3F4BA",
  },
  {
    title: "24/7 AI Tutor Access",
    icon: "/assests/svg/aiTutorImage.svg",
    bg: "#C1F8E9",
    border: "#C1F8E9",
  },
];

const featureTwo = [
  {
    title: "Spaced Repetition and Active Recall",
    icon: "/assests/svg/spacedRepetitionActiveRecall.svg",
    bg: "#D5E4FF",
    border: "#D5E4FF",
  },
  {
    title: "Mastery Analytics",
    icon: "/assests/svg/masteryAnalytics.svg",
    bg: "#C3F7FB",
    border: "#C3F7FB",
  },
  {
    title: "Expert Video Insights",
    icon: "/assests/svg/expertImage.svg",
    bg: "#E6E4FF",
    border: "#E6E4FF",
  },
  {
    title: "Progressive PG Preparation",
    icon: "/assests/svg/progressiveImage.svg",
    bg: "#F5E2FE",
    border: "#F5E2FE",
  },
];

const MobileHeroSection = () => {
  const [openVideo, setOpenVideo] = useState(false);
  return (
    <section className="mobile-marketing-hero-section">
      <div className="marketing-hero-content">
        <div className="marketing-hero-wrapper">
          <div className="marketing-trust-badge">
            <Typography className="marketing-trust-badge-text">
              <img src={"/assests/svg/marketingRightTickIcon.svg"}></img>
              Trusted by 10,000+ MBBS students
            </Typography>
          </div>
          <div className="marketing-heading">
            <Typography className="marketing-heading-text">
              <span className="heading-text-one">One</span>{" "}
              <span className="heading-text-system">System.</span> {" "}
              <span className="heading-text-2one"> One </span>{" "}
              <span className="heading-text-solution">Solution</span>{" "}
              <span className="heading-text-for-mbbs">for MBBS.</span>
            </Typography>
          </div>
          <div className="marketing-sub-heading">
            <Typography className="marketing-sub-heading-text">
              India’s first NMC-aligned,{" "}
              <span style={{ whiteSpace: "nowrap" }}>AI-enabled</span> learning
              partner, Built exclusively for MBBS students.
            </Typography>
          </div>
        </div>
        {/* <AutoCarousel /> */}

        <div className="marketing-hero-section-carousel">
          <AutoCarousel
            items={features.map((item, index) => (
              <div
                key={index}
                className="feature-card"
                style={{ border: `1px solid ${item.border}` }}
              >
                <div
                  className="feature-image-wrapper"
                  style={{ background: item.bg }}
                >
                  <Image
                    src={item.icon}
                    alt={item.title}
                    width={28}
                    height={28}
                  />
                </div>
                <div className="feature-title">{item.title}</div>
              </div>
            ))}
            slidesToShow={1.2}
            infinite={true}
            autoplay={true}
            speed={4000}
            autoplaySpeed={0}
            cssEase="linear"
          />
        </div>

        <div className="marketing-hero-section-carousel">
          <AutoCarousel
            items={featureTwo.map((item, index) => (
              <div
                key={index}
                className="feature-card"
                style={{ border: `1px solid ${item.border}` }}
              >
                <div
                  className="feature-image-wrapper"
                  style={{ background: item.bg }}
                >
                  <Image
                    src={item.icon}
                    alt={item.title}
                    width={28}
                    height={28}
                  />
                </div>
                <div className="feature-title">{item.title}</div>
              </div>
            ))}
            slidesToShow={1.2}
            infinite={true}
            autoplay={true}
            speed={4000}
            autoplaySpeed={0}
            cssEase="linear"
            reverse={true}
          />
        </div>

        <MobileCTASection />
      </div>
    </section>
  );
};

export default MobileHeroSection;
