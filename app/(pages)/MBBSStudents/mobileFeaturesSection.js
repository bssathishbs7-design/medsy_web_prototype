"use client";

import { useState } from "react";
import Image from "next/image";
import "../../styles/scss/components/mobileFeaturesSection.scss";
import MobileCTASection from "./mobileCTASection";

const featuresData = [
  {
    title: "Adaptive Learning Path",
    description:
      "Study plans that change as you learn. Spend less time on what you know; master your weak spots with targeted resources and instant adjustments.",
    activeIcon: "/assests/svg/marketingAdaptiveLearningSelected.svg",
    inactiveIcon: "/assests/svg/marketingAdaptiveLearning.svg",
    headerBg: "#AD6CCC",
    descriptionBg: "#FBF1FF",
    textColor: "#fff",
  },
  {
    title: "NMC Aligned Learning Modules",
    description:
      "All 3,000+ concepts in one place, NMC - aligned and doctor verified. Includes 15,000+ clinical images, diagrams, and flowcharts - never waste time juggling PDFs and multiple apps.",
    activeIcon: "/assests/svg/marketingLearningModulesSelected.svg",
    inactiveIcon: "/assests/svg/marketingLearningModules.svg",
    headerBg: "#ECA200",
    descriptionBg: "#FFFAF0",
    textColor: "#fff",
  },
  {
    title: "Spaced Repetition & Active Recall",
    description:
      "Built-in MCQs and smart reminders ensure up to 70% better retention. No more frantic last - minute mugging - learn it for life.",
    activeIcon: "/assests/svg/marketingActiveRecallSelected.svg",
    inactiveIcon: "/assests/svg/marketingActiveRecall.svg",
    headerBg: "#A0CD1B",
    descriptionBg: "#F7FFE1",
    textColor: "#fff",
  },
  {
    title: "24/7 AI Tutor",
    description:
      "Get answers fast - anytime, even at 2 AM. Instant support like having a senior or professor on call - always accurate, always there.",
    activeIcon: "/assests/svg/marketingAiTutorSelected.svg",
    inactiveIcon: "/assests/svg/marketingAiTutor.svg",
    headerBg: "#DF6B00",
    descriptionBg: "#FFF5EB",
    textColor: "#fff",
  },
  {
    title: "Cognitive Mastery Analytics",
    description:
      "Track what you truly understand - so you know exactly where to improve, topic by topic. Get real-time insight into your direct comprehension, critical thinking, reasoning skills, and clinical understanding by topic.",
    activeIcon: "/assests/svg/marketingAnalyticsSelected.svg",
    inactiveIcon: "/assests/svg/marketingAnalytics.svg",
    headerBg: "#39C29D",
    descriptionBg: "#E7FFF9",
    textColor: "#fff",
  },
  {
    title: "Clinical Case Integration",
    description:
      "Every topic comes alive through real patient scenarios. Connect theory to clinical decision-making from Day 1.",
    activeIcon: "/assests/svg/marketingClinicalSelected.svg",
    inactiveIcon: "/assests/svg/marketingClinical.svg",
    headerBg: "#0DDAE9",
    descriptionBg: "#E9FEFF",
    textColor: "#fff",
  },
  {
    title: "Intellectual Engagement Modules",
    description:
      "Turn passive reading into active learning. Practice with Assertion & Reasoning, True/False, Match the Following, and Justify questions - so you don’t just remember, you understand. Think like a doctor.",
    activeIcon: "/assests/svg/marketingIntellectualSelected.svg",
    inactiveIcon: "/assests/svg/marketingIntellectual.svg",
    headerBg: "#ED5A89",
    descriptionBg: "#FFF2F6",
    textColor: "#fff",
  },
  {
    title: "Exams & Test Series",
    description:
      "This isn’t just practice. It’s exam prep that actually prepares you. Access 60+ subject exams, 350+ test series, 7,500+ MCQs and instant feedback to learn from every mistake.",
    activeIcon: "/assests/svg/marketingExamsSelected.svg",
    inactiveIcon: "/assests/svg/marketingExams.svg",
    headerBg: "#5E6FF4",
    descriptionBg: "#ECEEFF",
    textColor: "#fff",
  },
  {
    title: "Expert Video Insights",
    description:
      "Curated playlists of the best medical educators - embedded topic-wise inside Medsy. Multiple teaching styles, deeper clarity, zero search time. No distractions, just focused learning.",
    activeIcon: "/assests/svg/marketingExpertSelected.svg",
    inactiveIcon: "/assests/svg/marketingExpert.svg",
    headerBg: "#FB5A5A",
    descriptionBg: "#FFEBEB",
    textColor: "#fff",
  },
];

const MobileFeaturesSection = () => {
  const [openIndex, setOpenIndex] = useState(0);

  const toggleFeature = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="marketing-mobile-features-container">
      <div className="marketing-feature-badge">
        <div className="marketing-feature-badge-text">
          <img src={"/assests/svg/marketingFeatureBadgeIcon.svg"}></img>
          Features
        </div>
      </div>

      <div className="marketing-feature-heading">
        <span>Real Features.</span> Real Results.
      </div>

      <div className="mobile-features-heading">
        Designed to help you learn faster, remember longer, and think like a
        doctor.
      </div>

      <div className="features-wrapper">
        {featuresData.map((feature, index) => {
          const isActive = openIndex === index;

          return (
            <div key={index} className={!isActive && "feature-item"}>
              {/* Header */}
              <div
                className="feature-header"
                onClick={() => toggleFeature(index)}
                style={
                  isActive
                    ? {
                        background: feature.headerBg,
                        color: feature.textColor,
                      }
                    : {}
                }
              >
                <div className="feature-left">
                  <Image
                    src={isActive ? feature.activeIcon : feature.inactiveIcon}
                    alt={feature.title}
                    width={20}
                    height={20}
                  />
                  <span
                    style={{
                      color: isActive ? "#FFFFFF" : "#000000",
                    }}
                  >
                    {feature.title}
                  </span>
                </div>

                <img
                  src={
                    isActive
                      ? "/assests/svg/marketingUpIcon.svg"
                      : "/assests/svg/marketingDownIcon.svg"
                  }
                  className={"arrow"}
                ></img>
              </div>

              {/* Description */}
              {isActive && (
                <div
                  className="feature-description"
                  style={{
                    background: feature.descriptionBg,
                  }}
                >
                  {feature.description}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <MobileCTASection />
    </div>
  );
};

export default MobileFeaturesSection;
