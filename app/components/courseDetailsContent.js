"use client";

import React, { useState } from "react";
import "../styles/scss/components/courseDetailsContent.scss";
import Image from "next/image";
import Link from "next/link";
import Button from "@mui/material/Button";

const CourseDetailsContent = () => {
  const tabs = [
    "First Year MBBS",
    "Second Year MBBS",
    "Third Year MBBS",
    "Fourth Year MBBS",
  ];
  const [activeTab, setActiveTab] = useState(0);
  const [selectedCourseIndex, setSelectedCourseIndex] = useState(0);

  const handleTabClick = (e, index) => {
    e.preventDefault();
    setActiveTab(index);
    setCurrentYearSelectedData({
      courses: ["Human Anatomy", "Physiology", "Biochemistry"],
      selectedCourseData: {
        heading: "Human Anatomy",
        content:
          "Human Anatomy explores the structure of the human body, studying organs, tissues, and systems to understand their physical arrangement and organization.",
        image: "/assests/svg/darkBookImg.svg",
      },
      summary: [
        { title: "Total Topics", score: "0000", image: "" },
        { title: "Total Competencies", score: "0000", image: "" },
        { title: "Lesson Notes", score: "0000", image: "" },
        { title: "Short Questions", score: "0000", image: "" },
        { title: "Long Questions", score: "0000", image: "" },
        { title: "Test Series", score: "0000", image: "" },
        { title: "MCQs", score: "0000", image: "" },
        { title: "Total Diagrams", score: "0000", image: "" },
      ],
    });
  };

  const [currentYearSelectedData, setCurrentYearSelectedData] = useState({
    courses: [
      "Human Anatomy",
      "Physiology",
      "Biochemistry",
      "Human Anatomy",
      "Physiology",
      "Biochemistry",
      "Human Anatomy",
      "Physiology",
      "Biochemistry",
      "Human Anatomy",
      "Physiology",
      "Biochemistry",
    ],
    selectedCourseData: {
      heading: "Human Anatomy",
      content:
        "Human Anatomy explores the structure of the human body, studying organs, tissues, and systems to understand their physical arrangement and organization.",
      image: "/assests/svg/darkBookImg.svg",
    },
    summary: [
      { title: "Total Topics", score: "0000", image: "" },
      { title: "Total Competencies", score: "0000", image: "" },
      { title: "Lesson Notes", score: "0000", image: "" },
      { title: "Short Questions", score: "0000", image: "" },
      { title: "Long Questions", score: "0000", image: "" },
      { title: "Test Series", score: "0000", image: "" },
      { title: "MCQs", score: "0000", image: "" },
      { title: "Total Diagrams", score: "0000", image: "" },
    ],
  });

  const handleCourseClick = (index) => {
    setSelectedCourseIndex(index);
  };

  return (
    <div className="course-details-content-container">
      <div className="course-detail-page-btn-wrapper">
        {tabs.map((tab, index) => (
          <div
            className="course-detail-page-btn-sub-wrapper"
            key={index}
            onClick={(e) => handleTabClick(e, index)}>
            <button
              className={`normal-header-tab ${
                activeTab === index ? "active-header-tab" : ""
              }`}>
              {tab}
            </button>
            <span
              className={`tab-indicator ${
                activeTab === index ? "active-indicator" : ""
              }`}
            />
          </div>
        ))}
      </div>
      <div className="course-year-wise-data-container">
        <div className="course-details-content-top-section">
          <div className="course-details-top-left-section">
            {currentYearSelectedData.courses.map((data, index) => (
              <div
                className="single-course-name-section"
                key={index}
                onClick={() => handleCourseClick(index)}>
                <Image
                  alt="alt"
                  src={`${
                    selectedCourseIndex === index
                      ? "/assests/svg/bookImg.svg"
                      : "/assests/svg/darkBookImg.svg"
                  }`}
                  width={21}
                  height={16}
                />
                <div
                  className={`course-name-text ${
                    selectedCourseIndex === index ? "active-course-text" : ""
                  }`}>
                  {data}
                </div>
              </div>
            ))}
          </div>
          <div className="course-details-top-right-section">
            <div className="selected-content-wrapper">
              <div className="selected-course-image-container">
                <Image
                  alt="alt"
                  src={`${currentYearSelectedData.selectedCourseData.image}`}
                  width={111}
                  height={111}
                />
              </div>
              <div className="selected-course-content-container">
                <div className="selected-course-heading">
                  {currentYearSelectedData.selectedCourseData.heading}
                </div>
                <div className="selected-course-content">
                  {currentYearSelectedData.selectedCourseData.content}
                </div>
              </div>
            </div>
            {currentYearSelectedData.courses.length > 5 && (
              <div className="summary-content-container">
                <div className="summary-header">Subject Summary</div>
                <div className="summary-content-wrapper">
                  {currentYearSelectedData.summary.map((data, index) => (
                    <div className="single-summary-card" key={index}>
                      <Image
                        alt="alt"
                        src={"/assests/svg/bookImg.svg"}
                        width={58}
                        height={58}
                      />
                      <div className="summarycard-right-section">
                        <div className="summary-content-text">{data.title}</div>
                        <div className="summary-score">{data.score}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        {currentYearSelectedData.courses.length <= 5 && (
          <div className="summary-content-container">
            <div className="summary-header">Subject Summary</div>
            <div className="summary-content-wrapper">
              {currentYearSelectedData.summary.map((data, index) => (
                <div className="single-summary-card" key={index}>
                  <Image
                    alt="alt"
                    src={"/assests/svg/bookImg.svg"}
                    width={58}
                    height={58}
                  />
                  <div className="summarycard-right-section">
                    <div className="summary-content-text">{data.title}</div>
                    <div className="summary-score">{data.score}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="course-explore-btn-container">
          <Link href={"/signIn"}>
            <Button className="explore-now-btn">Start Learning</Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CourseDetailsContent;
