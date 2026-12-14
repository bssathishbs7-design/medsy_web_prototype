"use client";

import React, { useEffect, useState } from "react";
import "../styles/scss/components/adaptiveLearningCard.scss";
import { useRouter } from "next/navigation";

const AdaptiveLearningCard = ({ adaptiveLearningCount, activeRecallData }) => {
  const router = useRouter();
  const institution = localStorage.getItem("institution");
  const [cardsData, setCardData] = useState([
    { name: "Adaptive Learning", value: 0 },
    { name: "Active Recall", value: 0 },
  ]);

  const handleRoute = (e, index) => {
    e.preventDefault();
    if (index === 0) {
      router.push(`/${institution}/adaptive-learning`);
    } else {
      router.push(`/${institution}/active-recall`);
    }
  };

  useEffect(() => {
    if (adaptiveLearningCount != null && activeRecallData != null) {
      setCardData([
        { name: "Adaptive Learning", value: adaptiveLearningCount },
        { name: "Active Recall", value: activeRecallData },
      ]);
    }
  }, [adaptiveLearningCount, activeRecallData]);
  return (
    <div className="adaptive-learning-cards">
      {cardsData.map((data, index) => (
        <div
          className="adaptive-learning-single-card-wrapper"
          key={index}
          onClick={(e) => handleRoute(e, index)}>
          <div className="adaptive-learning-title">{data.name}</div>
          <div className="adaptive-learning-single-card">
            <div className="adaptive-learning-card-value">{data.value}</div>
            <div className="adaptive-learning-card-name">{data.name}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default AdaptiveLearningCard;
