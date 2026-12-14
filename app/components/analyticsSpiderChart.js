"use client";
import React from "react";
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
import { Radar } from "react-chartjs-2";
import goToLocationIcon from "../../public/assests/svg/goToLocationIcon.svg";
import "../styles/scss/components/analyticsSpiderChart.scss";
import Link from "next/link";
import Image from "next/image";
import { useTheme } from "./themeContent";


const SpiderChart = () => {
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
  const { theme, toggleTheme } = useTheme();
  const data = {
    labels: ["MCQ", "Test Series", "Lessons", "Short Answers", "Long Answers"],
    datasets: [
      {
        label: "Last Week",
        data: [70, 21, 13, 66, 77],
        fill: false,
        borderColor: "#FF928A",
        borderWidth: 1.5,
        pointRadius: 0,
      },
      {
        label: "Overall",
        data: [15, 37, 56, 78, 95],
        fill: false,
        borderColor: "#3CC3DF",
        borderWidth: 1.5,
        pointRadius: 0,
      },
      {
        label: "This Week",
        data: [40, 50, 75, 62, 83],
        fill: false,
        borderColor: "#8979FF",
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
  return (
    <div className='analytics-page-spider-chart-main-container d-flex-col gap-16'>
      <div className='analytics-page-knowledge-heading-name-wrapper'>
        <p className='knowledge-mastery-para'>Knowledge & Mastery</p>
        <div className='go-to-learn-container d-flex gap-8'>
          <Link href={"/"} className='go-to-learn-link'>
            Go to Test
          </Link>
          <Image src={goToLocationIcon} alt='alt' width={16} height={16} />
        </div>
      </div>
      <div className='analytics-chart-score-main-wrapper d-flex gap-16'>
        {theme ? (
          <div className='analytics-page-spider-chart-wrapper d-flex-col gap-8'>
            <p className='performance-overview-para'>Performance OverView</p>
            <Radar
              data={config.data}
              options={config.options}
              className='analytics-radar-chart'
            />
          </div>
        ) : (
          <></>
        )}
        <div className='analytics-page-topic-level-score-main-wrapper d-flex-col gap-8'>
          <p className='topic-level-score-para'>Topic Level Scores</p>
          <div className='topic-level-cards-main-wrapper'>
            <div className='topic-level-cards'>
              <p className='topic-level-card-para'>Subject 1</p>
              <p className='topic-level-card-second-para'>75/100</p>
            </div>
            <div className='topic-level-cards'>
              <p className='topic-level-card-para'>Subject 2</p>
              <p className='topic-level-card-second-para'>75/100</p>
            </div>
            <div className='topic-level-cards'>
              <p className='topic-level-card-para'>Subject 3</p>
              <p className='topic-level-card-second-para'>75/100</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default SpiderChart;
