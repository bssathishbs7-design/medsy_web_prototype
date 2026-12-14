import React, { useState } from "react";
import dynamic from "next/dynamic";
import "../styles/scss/components/progressionScore.scss";
import { Doughnut } from "react-chartjs-2";
import {
  Chart as chartjs,
  ArcElement,
  LinearScale,
  CategoryScale,
  Legend,
  Title,
  Tooltip,
} from "chart.js";
const CommonDropdown = dynamic(
  () => import("../helper/common/commonDropDown"),
  { ssr: false }
);

const ProgressionScore = ({ dashboard, masteryScore }) => {
  chartjs.register(
    ArcElement,
    LinearScale,
    CategoryScale,
    Legend,
    Title,
    Tooltip
  );

  console.log("test", dashboard, masteryScore);
  const [selectedSubject, setSelectedSubject] = useState("overall");

  // const subjectOptions = Object.values(masteryScore?.subjects || {}).map(
  //   (subject) => {
  //     return {
  //       key: subject.subject,
  //       name: subject.subject,
  //     };
  //   }
  // );

  // let subjectOptions = [];
  // for (var key in masteryScore?.subjects) {
  //   if (masteryScore?.subjects?.hasOwnProperty(key)) {
  //     subjectOptions.push({
  //       key: masteryScore.subjects[key].subject,
  //       name: masteryScore.subjects[key].subject,
  //       id: key,
  //     });
  //   }
  // }

  let subjectOptions = [];

  // if (masteryScore?.subjects && typeof masteryScore.subjects === "object") {
  //   for (const key in masteryScore.subjects) {
  //     if (Object.prototype.hasOwnProperty.call(masteryScore.subjects, key)) {
  //       subjectOptions.push({
  //         key: masteryScore.subjects[key].subject,
  //         name: masteryScore.subjects[key].subject,
  //         id: key,
  //       });
  //     }
  //   }
  // }

  if (masteryScore?.subjects && typeof masteryScore.subjects === "object") {
    for (const key in masteryScore.subjects) {
      const subjectItem = masteryScore.subjects[key];
      if (
        subjectItem &&
        Object.prototype?.hasOwnProperty?.call(masteryScore.subjects, key)
      ) {
        subjectOptions.push({
          key: subjectItem.subject,
          name: subjectItem.subject,
          id: key,
        });
      }
    }
  }

  subjectOptions?.unshift({
    key: "overall",
    name: "Overall",
    id: "overall",
  });

  const handleSubjectSelect = (subjectKey) => {
    console.log("subjectKey", subjectKey);
    setSelectedSubject(subjectKey);
  };

  const selectedData =
    selectedSubject === "overall"
      ? masteryScore?.overall
      : masteryScore?.subjects[selectedSubject];

  const dashboardData = {
    datasets: [
      {
        data: [dashboard?.percentage || 0, 100 - (dashboard?.percentage || 0)],
        backgroundColor: ["#00A575", "#DBE4E6"],
        borderWidth: 0,
        circumference: 230,
        rotation: 245,
      },
    ],
  };

  const dashboardConfig = {
    type: "doughnut",
    data: dashboardData,
    options: {
      cutout: "95%",
      responsive: true,
      maintainAspectRatio: false,
      AspectRatio: 0.3,
      radius: "80%",
    },
  };

  const masteryData = {
    datasets: [
      {
        data: [
          selectedData?.percentage || 0,
          100 - (selectedData?.percentage || 0),
        ],
        backgroundColor: ["#00A575", "#DBE4E6"],
        borderWidth: 0,
        circumference: 230,
        rotation: 245,
      },
    ],
  };

  const masteryConfig = {
    type: "doughnut",
    data: masteryData,
    options: {
      cutout: "95%",
      responsive: true,
      maintainAspectRatio: false,
      AspectRatio: 0.3,
      radius: "80%",
    },
  };

  console.log("selectedData", selectedData, masteryData);

  return (
    <div className="progression-score-main d-flex-col">
      <div className="progression-score-header">
        <span className="progression-score-header-text">
          Progression Score (weighted average)
        </span>
      </div>
      <div className="progression-score-body d-flex-col gap-8">
        {!dashboard && (
          <div className="progression-score-body-top">
            <CommonDropdown
              value={selectedSubject}
              options={subjectOptions}
              onChange={(e) => handleSubjectSelect(e.target.value)}
              placeholder="Select Subject"
              optionLabelKey="name"
              optionValueKey="key"
              isIdbasedSelection={true}
            />
          </div>
        )}
        <div className="progression-score-body-bottom">
          <Doughnut
            className="doughnut-chart"
            data={
              selectedSubject === "overall"
                ? dashboardConfig.data
                : masteryConfig.data
            }
            options={
              selectedSubject === "overall"
                ? dashboardConfig.options
                : masteryConfig.options
            }
          />
          <div className="progression-score-container d-flex-col">
            <span className="progression-your-score-text">
              Your Progression score
            </span>
            <span className="progression-your-mark-text">
              {dashboard?.length > 0
                ? dashboard?.percentage || 0
                : selectedData?.percentage || 0}{" "}
              %
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProgressionScore;
