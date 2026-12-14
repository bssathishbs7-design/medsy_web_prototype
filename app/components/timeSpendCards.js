"use client";
import React from "react";
import "../styles/scss/components/timeSpendCards.scss";
import TimeSpendIcon from "../../public/assests/svg/timeSpend.svg";
import TopicsCompletedIcon from "../../public/assests/svg/topicsCompleted.svg";
import CurrentScoreIcon from "../../public/assests/svg/currentScore.svg";
import Image from "next/image";
import dynamic from "next/dynamic";
const convertTime = dynamic(() =>
  import("../helper/common/timeConvertion").then(mod => mod.convertTime)
);
const TimeSpendCards = ({ dashboardData }) => {
  return (
    <div className='time-spend-cards-container d-flex gap-16'>
      <div className='time-spend-card d-flex gap-8'>
        <div className='time-spend-card-icon-container'>
          <Image src={TimeSpendIcon} alt='alt' width={32} height={32} />
        </div>
        <div className='time-spend-card-content-container d-flex-col gap-8'>
          <span className='time-spend-title'>Total Time Spend</span>
          <span className='time-spend-count'>
            {dashboardData && convertTime(dashboardData[0]?.total_time)}
          </span>
        </div>
      </div>
      <div className='time-spend-card d-flex gap-8'>
        <div className='time-spend-card-icon-container'>
          <Image src={TopicsCompletedIcon} alt='alt' width={32} height={32} />
        </div>
        <div className='time-spend-card-content-container d-flex-col gap-8'>
          <span className='time-spend-title'>Topics Completed</span>
          <span className='time-spend-count'>
            {dashboardData && dashboardData[0]?.topics_completed}
          </span>
        </div>
      </div>
      <div className='time-spend-card d-flex gap-8'>
        <div className='time-spend-card-icon-container'>
          <Image src={CurrentScoreIcon} alt='alt' width={32} height={32} />
        </div>
        <div className='time-spend-card-content-container d-flex-col gap-8'>
          <span className='time-spend-title'>Current Score</span>
          <span className='time-spend-count'>
            {dashboardData && dashboardData[0]?.score}
          </span>
        </div>
      </div>
    </div>
  );
};

export default TimeSpendCards;
