import React from "react";
import "../styles/scss/components/newProgressScore.scss";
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

chartjs.register(
  ArcElement,
  LinearScale,
  CategoryScale,
  Legend,
  Title,
  Tooltip
);

const NewProgressScore = ({ masteryScore = 0, innerChartText }) => {
  const isHoT = innerChartText?.toLowerCase().includes("hot");
  const isLoT = innerChartText?.toLowerCase().includes("lot");

  const progressColor = isHoT ? "#00D09E" : isLoT ? "#EACC2C" : "#00A575";

  const percentage = Number(masteryScore) || 0;

  const chartData = {
    datasets: [
      {
        data: [percentage, 100 - percentage],
        backgroundColor: [progressColor, "#DBE4E6"],
        borderWidth: 0,
        circumference: 180,
        rotation: 270,
      },
    ],
  };

  // const chartOptions = {
  //   cutout: "80%",
  //   responsive: true,
  //   maintainAspectRatio: false,
  //   radius: "90%",
  //   plugins: {
  //     legend: { display: false },
  //     tooltip: { enabled: false },
  //   },
  // };

  const chartOptions = {
    cutout: "80%",
    responsive: true,
    maintainAspectRatio: false,
    radius: "90%",
    plugins: {
      legend: { display: false },
      tooltip: {
        enabled: true,
        callbacks: {
          label: (context) => {
            const value = context.raw;
            return `${value}%`;
          },
          labelColor: (context) => {
            return {
              borderColor: context.dataset.backgroundColor[context.dataIndex],
              backgroundColor:
                context.dataset.backgroundColor[context.dataIndex],
            };
          },
        },
      },
    },
  };

  return (
    <div className="progression-score-main d-flex-col">
      <div className="progression-score-body d-flex-col gap-8">
        <div className="progression-score-body-bottom">
          <Doughnut
            className="doughnut-chart"
            data={chartData}
            options={chartOptions}
          />

          <div className="progression-score-container d-flex-col">
            <span className="progression-your-score-text">
              {innerChartText}
            </span>
            <span
              className="progression-your-mark-text"
              style={{ color: progressColor }}>
              {percentage} %
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewProgressScore;
