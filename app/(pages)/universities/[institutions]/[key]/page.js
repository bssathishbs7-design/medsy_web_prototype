"use client";

import dynamic from "next/dynamic";
import "../../../../styles/scss/courses.scss";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
const Loader = dynamic(() => import("../../../../loading"));
import { getInstitutionCourseList } from "../../../../helper/apicalls/signUp";
import Cookies from "js-cookie";
import MedsyLogo from "../../../../../public/assests/svg/medsyLogo.svg";

const CourseDatas = () => {
  const path = usePathname();
  const pathnames = path?.split("/").filter((val) => val != "");
  const key = pathnames[2];
  const router = useRouter();
  const [courseCards, setCourseCards] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleRouteToInstitution = () => {
    router.push(`/universities/${pathnames[1]}`);
  };
  const getCourseData = async (params) => {
    try {
      setIsLoading(true);
      const res = await getInstitutionCourseList(params);
      const data = await res.json();
      setCourseCards(data);
      setIsLoading(false);
    } catch (error) {
      setIsLoading(false);
      return error;
    }
  };

  const handleCourseClick = (e, key) => {
    e.preventDefault();
    Cookies.set("course", key);
    const institution = localStorage.getItem("institution");
    router.push(`/${institution}/dashboard`);
  };

  const buildUrl = (route) => {
    const institution = localStorage.getItem("institution") || "medsy";
    return `/${institution}${route}`;
  };

  useEffect(() => {
    getCourseData(key);
  }, []);

  return (
    <>
      {isLoading && <Loader />}
      <div className="course-cards-wrapper">
        <Image
          src={MedsyLogo}
          alt=""
          width={173}
          height={49}
          className="cursor-ptr navbar-text header-logo"
          onClick={() => router.push(buildUrl("/dashboard"))}
        />
        <div className="course-header-text" onClick={handleRouteToInstitution}>
          <Image
            alt=""
            src="/assests/svg/backIcon.svg"
            height={24}
            width={24}
          />
          Courses
        </div>

        <div className="course-cards-container">
          {courseCards.length > 0 ? (
            <>
              {courseCards?.map((cardData, index) => {
                return (
                  <div
                    className="single-course-card"
                    key={index}
                    onClick={(e) => handleCourseClick(e, cardData?.key)}>
                    <div className="course-name">{cardData.name}</div>
                  </div>
                );
              })}
            </>
          ) : (
            <div className="no-course-available-text">No Course Available</div>
          )}
        </div>
      </div>
    </>
  );
};

export default CourseDatas;
