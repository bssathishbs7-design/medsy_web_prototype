"use client";

import React, { useEffect, useState } from "react";
import "../styles/scss/components/coursePageContent.scss";
import Button from "@mui/material/Button";
import Image from "next/image";
import Link from "next/link";
import { getCourseList } from "../helper/apicalls/signUp";

const CoursePageContent = () => {
  const [activeBtnIndex, setActiveBtnIndex] = useState(0);
  const [leftSectionHoverIndex, setLeftSectionHoverIndex] = useState(null);
  const [rightSectionHoverIndex, setRightSectionHoverIndex] = useState(null);
  const [courseList, setCourseList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const handleBtnClick = (index) => {
    if (index === 0) {
      setActiveBtnIndex(index);
    }
  };

  const [mbbsLeftContentData, setMbbsLeftContentData] = useState([
    {
      image: "/assests/svg/stethoscopeImg.svg",
      hoverImage: "/assests/svg/stethoscopeHoverImg.svg",
      heading: "First Year Subjects",
      content: ["Human Anatomy", "Physiology", "Biochemistry"],
      isOpen: false,
    },
    {
      image: "/assests/svg/brainImg.svg",
      hoverImage: "/assests/svg/brainHoverImg.svg",
      heading: "Second Year Subjects",
      content: ["Pathology", "Pharmacology", "Microbiology"],
      isOpen: false,
    },
    {
      image: "/assests/svg/heartImg.svg",
      hoverImage: "/assests/svg/heartHoverImg.svg",
      heading: "Third Year Subjects",
      content: ["Forensic Medicine & Toxicology", "Community Medicine"],
      isOpen: false,
    },
  ]);

  const [mbbsRightContentData, setMbbsRightContentData] = useState([
    {
      image: "/assests/svg/dnaImg.svg",
      hoverImage: "/assests/svg/dnaHoverImg.svg",
      heading: "Fourth Year Subjects",
      content: [
        "Otolaryngology (ENT)",
        "Ophthalmology",
        "General Medicine",
        "Paediatrics",
        "Psychiatry",
        "General Surgery",
        "Obstetrics and Gynaecology",
        "Orthopaedics",
        "Dermatology Venereology and Leprosy",
        "Anaesthesiology",
        "Radiology",
      ],
      isOpen: true,
    },
  ]);
  const fetchCourseList = async () => {
    setIsLoading(true);
    try {
      const courseData = await getCourseList();
      const data = await courseData.json();
      const uniqueCourses = data.filter(
        (item, index, self) =>
          index === self.findIndex((obj) => obj.name === item.name)
      );
      setCourseList(uniqueCourses);

      return data;
    } catch (error) {
      return error;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCourseList();
  }, []);

  return (
    <div className="course-page-content-container">
      <div className="course-top-btn-container">
        {courseList.length > 0
          ? courseList.map((btnName, index) => (
              <Button
                className={`course-button ${
                  index === activeBtnIndex ? "active-btn" : ""
                }`}
                key={index}
                onClick={() => handleBtnClick(index)}>
                {btnName.name}
              </Button>
            ))
          : null}
      </div>
      <div className="course-mbbs-subject">
        <div className="mbbs-subject-header-text">MBBS Subjects</div>
        <div className="mbbs-subject-single-content-wrapper">
          <div className="mbbs-subject-single-content-left-section">
            {mbbsLeftContentData.map((data, index) => (
              <div
                className="mbbs-single-content"
                key={index}
                onMouseEnter={() => setLeftSectionHoverIndex(index)}
                onMouseLeave={() => setLeftSectionHoverIndex(null)}>
                <div className="mbbs-single-content-top-section">
                  <Image
                    id="desktop-view-element"
                    alt="alt"
                    src={`${
                      leftSectionHoverIndex === index
                        ? data.hoverImage
                        : data.image
                    }`}
                    width={80}
                    height={80}
                  />
                  <Image
                    id="mobile-view-element"
                    alt="alt"
                    src={`${
                      leftSectionHoverIndex === index
                        ? data.hoverImage
                        : data.image
                    }`}
                    width={70}
                    height={70}
                  />
                </div>
                <div className="header-text">{data.heading}</div>
                <div className="mbbs-single-content-bottom-section">
                  {data.content.map((contentData, key) => (
                    <div className="single-content-bottom-wrapper" key={key}>
                      <Image
                        id="desktop-view-element"
                        alt="alt"
                        src={"/assests/svg/bookImg.svg"}
                        width={21}
                        height={16}
                      />
                      <Image
                        id="mobile-view-element"
                        alt="alt"
                        src={"/assests/svg/bookImg.svg"}
                        width={21}
                        height={16}
                      />
                      <div className="single-content-bottom-text">
                        {contentData}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="view-more-btn-container">
                  <Link href={"/yearwise"}>
                    <Button className="view-more-btn">View more</Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
          <div className="mbbs-subject-single-content-right-section">
            {mbbsRightContentData.map((data, index) => (
              <div
                className="right-section-mbbs-single-content"
                key={index}
                onMouseEnter={() => setRightSectionHoverIndex(index)}
                onMouseLeave={() => setRightSectionHoverIndex(null)}>
                <div className="mbbs-single-content-top-section">
                  <Image
                    id="desktop-view-element"
                    alt="alt"
                    src={`${
                      rightSectionHoverIndex === index
                        ? data.hoverImage
                        : data.image
                    }`}
                    width={80}
                    height={80}
                  />
                  <Image
                    id="mobile-view-element"
                    alt="alt"
                    src={`${
                      rightSectionHoverIndex === index
                        ? data.hoverImage
                        : data.image
                    }`}
                    width={70}
                    height={70}
                  />
                  <div className="header-text">{data.heading}</div>
                </div>
                <div
                  className={`mbbs-single-content-bottom-section ${
                    data.isOpen ? "dropdown-opened" : "dropdown-not-opened"
                  }`}>
                  {data.content.map((contentData, key) => (
                    <div className="single-content-bottom-wrapper" key={key}>
                      <Image
                        id="desktop-view-element"
                        alt="alt"
                        src={"/assests/svg/bookImg.svg"}
                        width={21}
                        height={16}
                      />
                      <Image
                        id="mobile-view-element"
                        alt="alt"
                        src={"/assests/svg/bookImg.svg"}
                        width={21}
                        height={16}
                      />
                      <div className="single-content-bottom-text">
                        {contentData}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="view-more-btn-container">
                  <Link href={"/yearwise"}>
                    <Button className="view-more-btn">View more</Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
        {/* <div className="course-explore-btn-container">
          <Link href={"/signIn"}>
            <Button className="explore-now-btn">Start Learning</Button>
          </Link>
        </div> */}
      </div>
    </div>
  );
};
export default CoursePageContent;
