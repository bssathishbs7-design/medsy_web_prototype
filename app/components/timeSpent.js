"use client"
import React, { useState, useEffect } from "react";
import "../styles/scss/components/timeSpent.scss";
const TimeSpent = ({analyticsData}) => {
  const [timeHr, setTimeHr] = useState(
    {
      total_time: null,
      longest_time: null,
      best_study: null,
      avg_time: null
    },
  )

  useEffect(() => {
    if (analyticsData) {
      setTimeHr({
        total_time:convertMinutesToHours(analyticsData?.total_time),
        longest_time:convertMinutesToHours(analyticsData?.longest_time),
        avg_time:convertMinutesToHours(analyticsData?.avg_time ),
        best_study:analyticsData?.best_study_time,
      })
    }
  }, [analyticsData])

  const convertMinutesToHours = (minutes) => {
    if (!minutes) return "0 mins";
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    return hours > 0 ? `${hours} Hours ${mins} mins` : `${mins} mins`;
  };

  const data = [
    { label: "Total Study Time", value: timeHr?.total_time },
    { label: "Average time per lesson", value: timeHr?.avg_time },
    { label: "Longest Session", value: timeHr?.longest_time },
    { label: "Best study time", value: timeHr?.best_study || 'Afternoon (12PM to 6PM)'},
  ];

  return (
    <div className='timespent-main-wrapper'>
      <p className='time-spent-para'>Time Spent</p>
      <div className='time-spent-cards-main-wrapper'>
        {data.map((item, key) => {
          return (
            <div className='time-spent-cards' key={key}>
              <p className='timespent-card-para'>{item.label}</p>
              <p className='timespent-card-second-para'>{item.value}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
export default TimeSpent;
