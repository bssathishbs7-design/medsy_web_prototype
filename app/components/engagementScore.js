import React, { useState, useEffect } from "react";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import "../styles/scss/components/engagementScore.scss";
import dynamic from "next/dynamic";

const CommonDropdown = dynamic(() => import("../helper/common/commonDropDown"));

ChartJS.register(ArcElement, Tooltip, Legend);

const EngagementScore = ({ data, subject }) => {
  const [selectedSubject, setSelectedSubject] = useState("overall");
  const [selectedSubjectData, setSelectedSubjectData] = useState();

  const handleSubjectSelect = (currentData) => {
    setSelectedSubject(currentData);
    const subjectData = subject?.find(
      (item) => item?.key.toLowerCase() === currentData.toLowerCase()
    );
    setSelectedSubjectData(subjectData);
  };

  const chart =
    selectedSubject !== "overall" ? selectedSubjectData : data[0] || {};

  const labels = chart
    ? Object.keys(chart).filter(
        (key) =>
          key !== "total_count" &&
          key !== "subject_name" &&
          key !== "key" &&
          key !== "test_series_count"
      )
    : [];

  const values = labels.map((label) => chart[label]);

  const updatedLabels = labels
    .filter((label) => label !== "test_series_count")
    .map((label) => {
      let formatted = label
        ?.replace(/_count$/, "")
        .replace(/_/g, " ")
        .replace(/\b\w/g, (char) => char?.toUpperCase());

      switch (formatted) {
        case "Content Page":
          return "Explore and Engage";
        case "Ctc Page":
          return "IEM Components - Intellectual Engagement Modules";
        case "Mcq":
          return "MCQs and Test Series";
        case "Exam":
          return "EXAM";
        default:
          return formatted;
      }
    });

  const chartData = {
    labels: updatedLabels,
    datasets: [
      {
        data: values,
        backgroundColor: ["#A78BFA", "#FB7185", "#22D3EE", "#FDBA74"],
        borderWidth: 0,
      },
    ],
  };

  const options = {
    cutout: "70%",
    plugins: {
      legend: {
        position: "right",
        labels: {
          usePointStyle: true,
          pointStyle: "circle",
          textAlign: "left",
          font: {
            size: 12,
          },
          generateLabels: (chart) => {
            const original =
              ChartJS.overrides.doughnut.plugins.legend.labels.generateLabels;
            const labelsOriginal = original(chart);

            return labelsOriginal.map((label) => {
              const text = label.text;
              const maxCharsPerLine = 25;
              const words = text.split(" ");
              let line = "";
              let lines = [];

              words.forEach((word) => {
                if ((line + word).length > maxCharsPerLine) {
                  lines.push(line.trim());
                  line = word + " ";
                } else {
                  line += word + " ";
                }
              });
              if (line) lines.push(line.trim());

              return {
                ...label,
                text: lines,
              };
            });
          },
        },
      },
      tooltip: {
        enabled: true,
      },
    },
    responsive: true,
    maintainAspectRatio: false,
  };

  const subjectOptions = [
    { key: "Overall", name: "Overall", id: "overall" },
    ...subject?.map((item) => ({
      key: item?.subject_name,
      name: item?.subject_name,
      id: item?.key,
    })),
  ];

  useEffect(() => {
    if (data) {
      setSelectedSubjectData(data);
    }
  }, [data]);

  return (
    <div className="engagement-score-main d-flex-col">
      <div className="engagement-score-header">
        <span className="engagement-score-header-text">Engagement Score</span>
      </div>
      <div className="engagement-score-body d-flex-col gap-8">
        <div className="engagement-score-body-top">
          <div className="engagement-score-select d-flex-col">
            <p className="engagement-score-select-text m-0">Subject</p>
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
        </div>
        <div className="engagement-score-body-bottom chart-wrapper">
          {chartData?.datasets?.[0]?.data?.length > 0 &&
          chartData.datasets[0].data.some((val) => val > 0) ? (
            <Doughnut data={chartData} options={options} />
          ) : (
            <div className="no-data-text">
              No data available for the selected subject
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EngagementScore;
