"use client";
import dynamic from "next/dynamic";
import React, { useEffect, useState } from "react";
import "../styles/scss/components/institutionCards.scss";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import {
  getInstitutionCourseList,
  getInstitutionList,
} from "../helper/apicalls/signUp";
// import Loader from "../../../medsy-web-frontend/app/loading";
import MedsyLogo from "../../public/assests/svg/medsyLogo.svg";

const InstitutionCards = () => {
  const router = useRouter();
  const path = usePathname();
  const pathnames = path?.split("/").filter((val) => val != "");
  const univercityKey = pathnames[1];
  const [isLoading, setIsLoading] = useState(false);
  const [institutionCards, setInstitutionCards] = useState([]);
  const routeToCourses = (e, key) => {
    e.stopPropagation();
    localStorage.setItem("institution", key);
    router.push(`/universities/${univercityKey}/${key}`);
  };

  const handleRouteToUniversities = () => {
    router.push("/universities");
  };

  const getInstitutionListFunc = async () => {
    try {
      setIsLoading(true);
      const res = await getInstitutionList(univercityKey);
      const data = await res.json();
      let institutions;
      if (typeof window !== "undefined") {
        institutions = JSON.parse(localStorage.getItem("institutionArray"));
      }
      const filterData = data.filter((newData) =>
        institutions.includes(newData.key)
      );
      setInstitutionCards(filterData);
      setIsLoading(false);
    } catch (error) {
      setIsLoading(false);
      return error;
    }
  };

  const buildUrl = (route) => {
    const institution = localStorage.getItem("institution") || "medsy";
    return `/${institution}${route}`;
  };

  useEffect(() => {
    getInstitutionListFunc();
  }, []);

  return (
    <>
      {/* {isLoading && <Loader />} */}
      <div className="insitution-cards-wrapper">
        <Image
          src={MedsyLogo}
          alt=""
          width={173}
          height={49}
          className="cursor-ptr navbar-text header-logo"
          onClick={() => router.push(buildUrl("/dashboard"))}
        />
        <div
          className="institution-header-text"
          onClick={handleRouteToUniversities}>
          <Image
            alt=""
            src="/assests/svg/backIcon.svg"
            height={24}
            width={24}
          />
          Institutions
        </div>

        <div className="insitution-cards-container">
          {institutionCards?.map((cardData, index) => {
            return (
              <div
                key={index}
                className="single-institution-card"
                onClick={(e) => routeToCourses(e, cardData.key)}>
                <div className="institution-name">{cardData.name}</div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};

export default InstitutionCards;
