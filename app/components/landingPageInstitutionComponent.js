"use client";
import { useState, useEffect } from "react";
import "../styles/scss/components/landingPageInstitutionComponent.scss";
import Image from "next/image";
import Link from "next/link";

const LandingPageInstitutionComponent = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [expandedMobile, setExpandedMobile] = useState(0);

  const tabs = [
    {
      id: 0,
      title: "Content Engine",
      subtitle: "Comprehensive,\nCurriculum - Aligned \n Content Engine",
      description:
        "Our platform offers two distinct pathways for curriculum deployment. You can either adopt our pre-built, expert-validated academic content library, which is meticulously mapped to the latest NMC competencies, or leverage our cutting-edge <span class='dark-black-text'>Retrieval Augmented Generation (RAG)</span> engine. Simply upload your institution’s unique course outlines and reference materials, and Medsy.ai’s generative AI will produce high-quality, fully customised learning modules, diagrams, tooltips, curated video references, <span class='dark-black-text'>Intellectual Engagement Modules (IEMs)</span>, test series, and evidence-linked explanations. \n \n Crucially, all generated content remains <span class='dark-black-text'>fully editable</span>, empowering your professors to modify, reorder, or augment content to perfectly align with their teaching objectives and local guidelines.",
      color: "#ffdb7e",
      image: "/assests/gif/contentEngine.gif",
      linearGradient: "linear-gradient(325deg, #FFDE8B -7.63%, #FFFAEC 75%)",
      border: "#FFD76F",
      boxShadow: " 0 22px 147px -37px rgb(185 108 0)",
    },
    {
      id: 1,
      title: "Institutional Dashboard",
      subtitle: "Unified \n Institutional Dashboard",
      description:
        "Gain a holistic,real-time view of your institution's academic health. Our dashboard provides unified student metrics, filterable at any granularity - by year, subject, topic, or individual student. It precisely tracks mastery across four crucial cognitive domains - Direct Comprehension, Critical Thinking, Reasoning Skills, Clinical Understanding \n \n Course completion rates are monitored at every level, providing actionable data for academic planning and timely interventions. This feature also serves as a powerful tool for generating evidence-based reports for <span class='dark-black-text'>NAAC and NIRF accreditation.</span",
      color: "#ffb5c9",
      image: "/assests/gif/institutionalDashboard.gif",
      linearGradient: "linear-gradient(330deg, #FFB5C9 21.21%, #FFEDF2 84.19%)",
      border: "#FF6E95",
      boxShadow: "0 22px 147px -37px rgb(121 16 45)",
    },
    {
      id: 2,
      title: "Faculty & Student Management",
      subtitle: "Integrated \n Faculty & Student \n Management",
      description:
        "Simplify academic administration through a clean, unified interface. Manage all faculty members, their course assignments, and student cohorts with ease. This centralised system reduces administrative overhead and ensures smooth operational workflow.",
      color: "#7feaf6",
      image: "/assests/gif/facultyManagement.gif",
      linearGradient: "linear-gradient(330deg, #9CF5FF 21.68%, #F2FEFF 84.66%)",
      border: "#73F0FF",
      boxShadow: " 0 22px 147px -37px #00707f",
    },
    {
      id: 3,
      title: "Access Control",
      subtitle: "Granular \n Role-Based \n Access Control",
      description:
        "Medsy.ai understands that different roles require different levels of access. Your institution can create custom roles with specific permissions, ensuring that Deans, HODs, and faculty have access to the exact features and data they need to perform their duties effectively and securely.",
      color: "#c3c3ff",
      image: "/assests/gif/accessControl.gif",
      linearGradient: "linear-gradient(330deg, #9E9ECF 21.61%, #F7F2FF 84.59%)",
      border: "#605EA0",
      boxShadow: " 0 22px 147px -37px rgb(9 9 55)",
    },
  ];

  const currentTab = tabs[activeTab];

  const handleTabClick = (index) => {
    setActiveTab(index);
    setExpandedMobile(index);
  };

  const handleMobileToggle = (index) => {
    setExpandedMobile(expandedMobile === index ? -1 : index);
    if (expandedMobile !== index) {
      setActiveTab(index);
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTab((prev) => (prev === 3 ? 0 : prev + 1));
      setExpandedMobile((prev) => (prev === 3 ? 0 : prev + 1));
    }, 40000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="institutional-command-centre">
      <header className="icc-header">
        <h1 className="icc-title">
          The Institutional <span className="highlight">Command Centre</span>
          <Image
            id="desktop-view-element"
            alt="alt"
            className="institution-text-underline-image"
            src={"/assests/svg/institutionUnderlineIcon.svg"}
            width={650}
            height={7}
          />
          <Image
            id="mobile-view-element"
            alt="alt"
            className="institution-text-underline-image"
            src={"/assests/svg/institutionUnderlineIcon.svg"}
            width={280}
            height={10}
          />
        </h1>
        <p className="icc-subtitle">
          Medsy.ai provides administrators and faculty with a powerful suite of
          tools for content management, academic oversight, and operational
          control.
        </p>
      </header>

      <div className="icc-tabs-container">
        <nav className="icc-nav-desktop">
          {tabs.map((tab, index) => (
            <button
              key={index}
              className={`nav-btn ${
                activeTab === index ? `active${index}` : ""
              }`}
              onClick={() => handleTabClick(index)}>
              {tab.title}
            </button>
          ))}
        </nav>

        <div className="icc-nav-mobile">
          {tabs.map((tab, index) => (
            <div
              key={index}
              className={`mobile-accordion-item ${
                expandedMobile === index ? "active" : ""
              }`}>
              <button
                className={`mobile-accordion-btn ${
                  expandedMobile === index ? "active" : ""
                }`}
                style={{
                  background: `${
                    expandedMobile === index ? currentTab.color : "#fff"
                  }`,
                }}
                onClick={() => handleMobileToggle(index)}>
                <span>{tab.title}</span>

                <Image
                  id="mobile-view-element"
                  src={
                    expandedMobile === index
                      ? "/assests/svg/institutionContentUpIcon.svg"
                      : "/assests/svg/institutionContentDownArrowIcon.svg"
                  }
                  alt="dropdown"
                  width={20}
                  height={20}
                />
              </button>
              {expandedMobile === index && (
                <div
                  className="mobile-accordion-content"
                  style={{
                    background: `${tab.linearGradient}`,
                  }}>
                  <div className="accordion-inner">
                    <h3
                      dangerouslySetInnerHTML={{
                        __html: tab.subtitle.replace(/\n/g, "<br/>"),
                      }}
                    />
                    {/* <img src={tab.image} alt={tab.title} /> */}
                    <img
                      id="mobile-view-element"
                      src={tab.image}
                      alt={tab.title}
                      width={312}
                      height={281}
                      style={{
                        border: `1px solid ${tab.border}`,
                        borderRadius: "10px",
                        margin: "20px 0",
                        boxShadow: `${tab.boxShadow}`,
                      }}
                    />
                    <p
                      dangerouslySetInnerHTML={{
                        __html: tab.description.replace(/\n/g, "<br/>"),
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <section
        className="icc-content"
        style={{
          background: `${currentTab.linearGradient}`,
        }}>
        {/* <div className="content-header">
          <button className="close-btn" onClick={() => setActiveTab(0)}>
            <Image
              id="desktop-view-element"
              src={"/assests/svg/institutionContentUpIcon.svg"}
              alt="dropdown"
              width={16}
              height={16}
            /> 
          </button>
        </div> */}
        <div className="content-main">
          <div className="content-text">
            <h2
              className="section-title"
              dangerouslySetInnerHTML={{
                __html: currentTab.subtitle.replace(/\n/g, "<br/>"),
              }}
            />

            <p
              className="section-description"
              dangerouslySetInnerHTML={{
                __html: currentTab.description.replace(/\n/g, "<br/>"),
              }}
            />
          </div>
          <div className="content-image">
            <img
              id="desktop-view-element"
              src={currentTab.image}
              alt={currentTab.title}
              width={537}
              height={380}
              style={{
                border: `1px solid ${currentTab.border}`,
                borderRadius: "10px",
                boxShadow: `${currentTab.boxShadow}`,
              }}
            />

            <img
              id="mobile-view-element"
              src={currentTab.image}
              alt={currentTab.title}
              width={312}
              height={281}
              style={{
                border: `1px solid ${currentTab.border}`,
                borderRadius: "10px",
              }}
            />
            {/* <Image
              id="desktop-view-element"
              src={currentTab.image}
              alt={currentTab.title}
              width={557}
              height={366}
            /> */}
            {/* <Image
              id="mobile-view-element"
              src={currentTab.image}
              alt={currentTab.title}
              width={312}
              height={281}
            /> */}
          </div>
        </div>
      </section>

      <nav className="icc-nav-footer">
        {tabs.map((tab, index) => (
          <button
            key={index}
            className={`footer-nav-btn ${activeTab === index ? "active" : ""}`}
            onClick={() => handleTabClick(index)}>
            {tab.title}
          </button>
        ))}
      </nav>
    </div>
  );
};

export default LandingPageInstitutionComponent;
