"use client";

import React, { useEffect, useState } from "react";
import "../styles/scss/components/studentLearningCompanion.scss";
import Image from "next/image";
import { Category } from "@mui/icons-material";
import { color } from "motion";

const StudentLearningCompanion = () => {
  const [activeCard, setActiveCard] = useState(0);
  const category = [
    {
      title: "Direct Comprehension",
      sub: ": Do they know it?",
      score: null,
      icon: "/assests/svg/star1Icon.svg",
      background: "#DFF9FF",
      color: "#13738E",
    },
    {
      title: "Reasoning Skill",
      sub: ": Can they connect it?",
      score: null,
      icon: "/assests/svg/star2Icon.svg",
      color: "#A46308",
      background: "#FBFFCC",
    },
    {
      title: "Critical Thinking",
      sub: ": Can they analyse it?",
      score: "69.5",
      icon: "/assests/svg/star3Icon.svg",
      background: "#FBE3FE",
      color: "#BB08CF",
    },
    {
      title: "Clinical Understanding",
      sub: ": Can they apply it?",
      score: null,
      icon: "/assests/svg/star4Icon.svg",
      color: "#24AD96",
      background: "#E1FFED",
    },
  ];

  const modules = [
    {
      id: 0,
      icon: "/assests/svg/learnModuleIcon.svg",
      hoverIcon: "/assests/svg/learnModuleActiveIcon.svg",
      title: "Learning Modules",
      heading: "Dynamic <br id='desktop-view-element'/> Learning Modules",
      description:
        "We provide competency-based learning modules fully aligned with the NMC curriculum. Each module is an interactive learning experience, enriched with high-resolution diagrams, contextual tooltips, curated video references, and our proprietary <span class='dark-black-text'>Intellectual Engagement Modules (IEMs)</span>, which are designed to foster a deeper conceptual understanding beyond rote memorisation.",
      image: "/assests/gif/learningModules.gif",
    },
    {
      id: 1,
      icon: "/assests/svg/mastryTrackingIcon.svg",
      hoverIcon: "/assests/svg/mastryTrackingActiveIcon.svg",
      title: "Mastery Tracking",
      heading:
        "Mastery Tracking via <br id='desktop-view-element'/> Multi-Level Assessments",
      description:
        "Our platform embeds structured evaluations at every stage of learning. Assessments range from quick MCQs, short answers, IEMs to comprehensive test series and subject exams, delivered at the competency, topic, and subject tiers. This multi-level approach precisely measures a student's grasp of:",
      image: "/assests/gif/masteryTracking.gif",
    },
    {
      id: 2,
      icon: "/assests/svg/clinicalDepthIcon.svg",
      hoverIcon: "/assests/svg/clinicalDepthActiveIcon.svg",
      title: "Clinical Depth Modules",
      heading: "Clinical <br id='desktop-view-element'/> Depth Modules",
      description: `To bridge the gap between theory and practice, these modules, designed around a <span class='dark-black-text'>"Bedside Clinic"</span> and <span class='dark-black-text'>"Predict & Prevent"</span> framework, cultivate ward-ready clinical judgment long before internship begins, building a strong foundation for their future careers.`,
      image: "/assests/gif/clinicalDepth.gif",
    },
    {
      id: 3,
      icon: "/assests/svg/adaptiveLearningImage.svg",
      hoverIcon: "/assests/svg/adaptiveLearningActiveImage.svg",
      title: "Adaptive Learning",
      heading: "Adaptive <br id='desktop-view-element'/> Learning Engine",
      description:
        "At the heart of Medsy.ai is a sophisticated AI that functions as a personal tutor for every student. The Adaptive Learning Engine analyses individual performance data, identifies knowledge gaps, and automatically generates personalised learning modules and assessments to address them.",
      image: "/assests/gif/adaptiveLearning.gif",
    },
    {
      id: 4,
      icon: "/assests/svg/activeRecallImage.svg",
      hoverIcon: "/assests/svg/activeRecallActiveImage.svg",
      title: "Active-Recall",
      heading: "Active <br id='desktop-view-element'/> Recall Scheduler",
      description:
        "To solidify long-term knowledge retention, the Active-Recall Scheduler implements scientifically proven spaced-repetition sessions. This system intelligently schedules reviews and assessments to reinforce learning, ensuring students are well-prepared for both classroom tests and university exams.",
      image: "/assests/gif/activeRecall.gif",
    },
    {
      id: 5,
      icon: "/assests/svg/askAnythingIcon.svg",
      hoverIcon: "/assests/svg/askAnythingActiveIcon.svg",
      title: "Ask Anything AI Assistant",
      heading: '"Ask Anything" AI Assistant',
      description:
        'Elevate your study experience with our integrated AI assistant. Available 24/7 inside each learning module, this context-aware chatbot provides instant explanations for all your academic medical queries. Whether you need to understand a complex concept or define a new term, "Ask Anything" delivers the right information, right when you need it, ensuring a seamless and deeper learning journey.',
      image: "/assests/gif/askAnything.gif",
    },
  ];

  const handleCardClick = (index) => {
    setActiveCard(activeCard === index ? -1 : index);
  };
  useEffect(() => {
    if (typeof window !== "undefined") {
      modules.forEach((tab) => {
        const img = new window.Image();
        img.src = tab.image;
      });
    }
  }, []);

  return (
    <div className="learning-companion">
      <header className="lc-header">
        <div className="lc-header-container">
          <h1 className="lc-header-title">
            The Student's Personalised
            <br />
            <span className="lc-header-highlight">
              Learning <br id="mobile-view-element" /> Companion
            </span>
            <Image
              id="desktop-view-element"
              alt="alt"
              className="compansion-text-underline-image"
              src={"/assests/svg/institutionUnderlineIcon.svg"}
              width={420}
              height={7}
            />
            <Image
              id="mobile-view-element"
              alt="alt"
              className="compansion-text-underline-image"
              src={"/assests/svg/institutionUnderlineIcon.svg"}
              width={230}
              height={10}
            />
          </h1>
          <p className="lc-header-subtitle">
            For students, Medsy.ai transforms learning from a passive process
            into an active, engaging, and deeply personalised journey.
          </p>
        </div>
      </header>

      <div className="lc-main">
        <aside className="lc-sidebar">
          <nav className="lc-nav">
            {modules.map((module, index) => (
              <button
                key={module.id}
                className={`lc-nav-item ${
                  activeCard === index ? "active" : ""
                }`}
                onClick={() => setActiveCard(index)}
              >
                <Image
                  id="desktop-view-element"
                  className={`${
                    activeCard === index ? "active-lc-nav-icon" : "lc-nav-icon"
                  }`}
                  src={
                    activeCard === index
                      ? modules[activeCard]?.hoverIcon
                      : module?.icon
                  }
                  alt={modules[activeCard]?.title}
                  width={20}
                  height={20}
                />
                <Image
                  id="mobile-view-element"
                  className={`${
                    activeCard === index ? "active-lc-nav-icon" : "lc-nav-icon"
                  }`}
                  src={
                    activeCard === index
                      ? modules[activeCard]?.hoverIcon
                      : module?.icon
                  }
                  alt={modules[activeCard].title}
                  width={20}
                  height={20}
                />
                <span className="lc-nav-text">{module.title}</span>
              </button>
            ))}
          </nav>
        </aside>

        <main className="lc-content">
          <div className="lc-desktop-view">
            <div className="lc-card">
              <div className="lc-card-header">
                <h2
                  className="lc-card-title"
                  dangerouslySetInnerHTML={{
                    __html: modules[activeCard]?.heading,
                  }}
                ></h2>
              </div>
              <div className="lc-card-body">
                <p
                  className="lc-card-description"
                  dangerouslySetInnerHTML={{
                    __html: modules[activeCard].description.replace(
                      /\n/g,
                      "<br/>"
                    ),
                  }}
                />
                <div className="lc-card-image-wrapper">
                  <Image
                    id="desktop-view-element"
                    alt="alt"
                    className="compansion-text-underline-image"
                    src={modules[activeCard].image}
                    width={636}
                    height={400}
                  />
                  <Image
                    id="mobile-view-element"
                    alt="alt"
                    className="compansion-text-underline-image"
                    src={modules[activeCard].image}
                    width={300}
                    height={400}
                  />
                </div>
                {activeCard === 1 && (
                  <div className="skill-card-container">
                    {category.map((item, index) => (
                      <div
                        className="skill-card"
                        key={index}
                        style={{
                          background: item.background,
                          border: "unset",
                        }}
                      >
                        <img
                          src={item.icon}
                          alt={item.title}
                          className="skill-icon"
                        />

                        <span
                          className="skill-title"
                          style={{
                            color: item.color,
                          }}
                        >
                          {item.title}
                        </span>
                        <span className="skill-sub">{item.sub}</span>
                        <div className="blur-corner"></div>
                      </div>
                    ))}
                    <div className="mastry-content">
                      Student dashboards clearly display each learner’s current
                      mastery level, while faculty gain in-depth analytics to
                      deliver timely, evidence-based interventions.{" "}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="lc-mobile-view">
            {modules.map((module, index) => (
              <div
                key={module.id}
                className={`lc-accordion-item ${
                  activeCard === index ? "active" : ""
                }`}
              >
                <button
                  className="lc-accordion-header"
                  onClick={() => handleCardClick(index)}
                >
                  <div className="lc-accordion-header-content">
                    <Image
                      id="mobile-view-element"
                      className="lc-accordion-icon"
                      src={
                        activeCard === index
                          ? modules[activeCard].hoverIcon
                          : module.icon
                      }
                      alt={"alt"}
                      width={20}
                      height={20}
                    />
                    <span className="lc-accordion-title">{module.title}</span>
                  </div>
                </button>
                {activeCard === index && (
                  <div className="lc-accordion-content">
                    <h3
                      className="lc-accordion-heading"
                      dangerouslySetInnerHTML={{ __html: module.heading }}
                    ></h3>
                    <div className="lc-accordion-image-wrapper">
                      <img
                        src={module.image}
                        alt={module.heading}
                        className="lc-accordion-image"
                      />
                    </div>
                    <p
                      className="lc-accordion-description"
                      dangerouslySetInnerHTML={{ __html: module.description }}
                    >
                      {/* {module.description} */}
                    </p>
                    {activeCard === 1 && (
                      <div className="skill-card-container">
                        {category.map((item, index) => (
                          <div
                            className="skill-card"
                            key={index}
                            style={{
                              background: item.background,
                              border: "unset",
                            }}
                          >
                            <img
                              src={item.icon}
                              alt={item.title}
                              className="skill-icon"
                            />

                            <span
                              className="skill-title"
                              style={{
                                color: item.color,
                              }}
                            >
                              {item.title}
                            </span>
                            <span className="skill-sub">{item.sub}</span>
                            <div className="blur-corner"></div>
                          </div>
                        ))}
                        <div className="mastry-content">
                          Student dashboards clearly display each learner’s
                          current mastery level, while faculty gain in-depth
                          analytics to deliver timely, evidence-based
                          interventions.{" "}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
};

export default StudentLearningCompanion;
