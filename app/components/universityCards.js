"use client";
import dynamic from "next/dynamic";
import React, { useEffect, useState } from "react";
import "../styles/scss/components/universityCards.scss";
import { useRouter } from "next/navigation";
import Image from "next/image";
import MedsyLogo from "../../public/assests/svg/medsyLogo.svg";

const UniversityCards = () => {
  const router = useRouter();
  let institutions = [];

  // if (typeof window !== "undefined") {
  //   const stored = localStorage.getItem("universityArray");
  //   institutions = stored ? JSON?.parse(stored) : [];
  // }

  if (typeof window !== "undefined") {
    const stored = localStorage.getItem("universityArray");

    if (stored && stored !== "undefined" && stored !== "null") {
      try {
        institutions = JSON.parse(stored);
      } catch (err) {
        console.error("JSON Parse Error:", err);
        institutions = [];
      }
    } else {
      institutions = [];
    }
  }

  const [universityCards, setUniversityCards] = useState([]);
  const routeToCourses = (e, key) => {
    e.stopPropagation();
    localStorage.setItem("institution", key);
    router.push(`/universities/${key}`);
  };

  const buildUrl = (route) => {
    const institution = localStorage.getItem("institution") || "medsy";
    return `/${institution}${route}`;
  };

  useEffect(() => {
    setUniversityCards(institutions || []);
  }, []);

  return (
    <div className="university-cards-wrapper">
      <Image
        src={MedsyLogo}
        alt=""
        width={173}
        height={49}
        className="cursor-ptr navbar-text header-logo"
        onClick={() => router.push(buildUrl("/dashboard"))}
      />
      <div className="university-header-text">Universities</div>

      <div className="university-cards-container">
        {universityCards?.map((cardData, index) => {
          return (
            <div
              key={index}
              className="single-university-card"
              onClick={(e) => routeToCourses(e, cardData.key)}>
              <div className="university-name">{cardData.name}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default UniversityCards;
