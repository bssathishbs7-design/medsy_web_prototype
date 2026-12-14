"use client";
import React, { useState } from "react";
import dynamic from "next/dynamic";
const UpComingCard = dynamic(()=>import("./upComingCard"));
import "../styles/scss/components/upComingCards.scss";
import ViewAllIcon from "../../public/assests/svg/newNoteSelected.svg";
import Image from "next/image";

const UpComingCards = ({ dashboardData }) => {
  const [isViewAll, setisViewAll] = useState(false);
  return (
    <div className='upcoming-cards-main-container d-flex-col gap-16'>
      <span className='upcoming-cards-title'>Upcoming SubTopics</span>
      {!isViewAll ? (
        <div className='upcoming-cards-container d-flex-col gap-8'>
          {dashboardData?.length > 0 &&
            dashboardData[0]?.upcoming_topics
              ?.slice(0, 4)
              .map((val, key) => <UpComingCard key={key} val={val} />)}
        </div>
      ) : (
        <div className='upcoming-cards-container-full d-flex-col gap-8'>
          {dashboardData?.length > 0 &&
            dashboardData[0]?.upcoming_topics?.map((val, key) => (
              <UpComingCard key={key} val={val} />
            ))}
        </div>
      )}
      <div className='view-all-btn-container d-flex cursor-ptr'>
        <Image src={ViewAllIcon} alt='alt' width={16} height={16} />
        <button
          className='view-all-btn cursor-ptr'
          onClick={() => setisViewAll((prev) => !prev)}
        >
          View all
        </button>
      </div>
    </div>
  );
};

export default UpComingCards;
