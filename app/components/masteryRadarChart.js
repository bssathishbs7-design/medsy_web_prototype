import React, { useState } from "react";
import dynamic from "next/dynamic";
import "../styles/scss/components/masteryRadarChart.scss";

const Radar = dynamic(() => import("react-chartjs-2").then((mod) => mod.Radar));
const CommonDropdown = dynamic(() => import("../helper/common/commonDropDown"));

import {
  Chart as chartjs,
  LinearScale,
  PointElement,
  LineElement,
  CategoryScale,
  Tooltip,
  Title,
  Legend,
  RadialLinearScale,
} from "chart.js";

import { useTheme } from "./themeContent";

const MasteryRadarChart = ({ mcq = {}, testSeries = {} }) => {
  chartjs.register(
    LinearScale,
    CategoryScale,
    RadialLinearScale,
    LineElement,
    PointElement,
    Tooltip,
    Title,
    Legend
  );

  const { theme } = useTheme();

  const [selectedSubject, setSelectedSubject] = useState("overall");

  const subjectOptions = Object.values(mcq.subjects || {}).map((subject) => ({
    key: subject.subject,
    name: subject.subject,
  }));

  subjectOptions?.unshift({
    key: "overall",
    name: "Overall",
  });

  const selectedMcqData =
    selectedSubject === "overall"
      ? mcq?.overall
      : mcq?.subjects[selectedSubject];
  const selectedTestSeriesData =
    selectedSubject === "overall"
      ? testSeries?.overall
      : testSeries?.subjects[selectedSubject];

  const mcqPercentage =
    selectedMcqData?.quesions > 0
      ? (selectedMcqData?.marks / selectedMcqData?.quesions) * 100
      : 0;
  const testSeriesPercentage =
    selectedTestSeriesData?.quesions > 0
      ? (selectedTestSeriesData?.marks / selectedTestSeriesData?.quesions) * 100
      : 0;

  const data = {
    labels: ["MCQ", "Test Series", "Lessons", "Short Answers", "Long Answers"],
    datasets: [
      {
        label: "Overall",
        data: [mcqPercentage, testSeriesPercentage],
        fill: false,
        borderColor: "#3CC3DF",
        borderWidth: 1.5,
        pointRadius: 0,
      },
    ],
  };

  const config = {
    type: "radar",
    data: data,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        r: {
          ticks: {
            beginAtZero: true,
            maxTicksLimit: 6,
            stepSize: 25,
            color: theme === "dark" ? "#E1E1E1" : "#000000B2",
            backdropColor: "transparent",
          },
          pointLabels: {
            color: theme === "dark" ? "#E1E1E1" : "#000000B2",
          },
          grid: {
            color: theme === "dark" ? "#686868" : "#00001A26",
          },
          angleLines: {
            color: theme === "dark" ? "#686868" : "#00001A26",
          },
        },
      },
      plugins: {
        legend: {
          display: true,
          position: "bottom",
          labels: {
            usePointStyle: true,
            pointStyle: "dot",
            boxHeight: 4,
            boxWidth: 4,
            color: theme === "dark" ? "#E1E1E1" : "#000000B2",
          },
        },
      },
    },
  };

  if (!data || !data.datasets || !data.datasets.length) {
    return <div> No data available</div>;
  }

  const handleSubjectSelect = (subjectKey) => {
    setSelectedSubject(subjectKey);
  };

  return (
    <div className="mastery-radar-chart-main d-flex-col">
      <div className="mastery-radar-chart-header">
        <span className="mastery-radar-chart-header-text">
          Mastery Radar Chart
        </span>
      </div>
      <div className="mastery-radar-chart-body d-flex-col gap-8">
        <div className="mastery-radar-chart-body-top">
          <span className="mastery-radar-chart-body-text">
            Mastery Overview
          </span>
          <CommonDropdown
            value={selectedSubject}
            options={subjectOptions}
            onChange={(e) => handleSubjectSelect(e.target.value)}
            placeholder="Select Subject"
            optionLabelKey="name"
            optionValueKey="key"
          />
        </div>
        <div className="mastery-radar-chart-body-bottom">
          <Radar
            data={config.data}
            options={config.options}
            className="analytics-radar-chart"
          />
        </div>
      </div>
    </div>
  );
};

export default MasteryRadarChart;
