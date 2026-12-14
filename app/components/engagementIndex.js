import React, { useRef, useEffect } from "react";
import { Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  RadialLinearScale,
} from "chart.js";
import "../styles/scss/components/engagementIndex.scss";

ChartJS.register(ArcElement, Tooltip, Legend, RadialLinearScale);

const chartData = [
  { label: "Quizzes", value: 45 },
  { label: "Diagram", value: 33 },
  { label: "Videos", value: 73 },
];

const EngagementIndex = () => {
  const chartRef = useRef(null);

  const generateChart = (percentage) => {
    return {
      datasets: [
        {
          data: [percentage, 100 - percentage],
          backgroundColor: ["#059669", "#E5E7EB"],
          borderWidth: 0,
          cutout: "80%",
          rotation: -90,
          circumference: 360,
        },
      ],
    };
  };

  const chartOptions = {
    plugins: {
      tooltip: { enabled: false },
      legend: { display: false },
    },
    elements: {
      arc: {
        borderWidth: 0,
      },
    },
    animation: {
      onComplete: function () {
        const chart = chartRef.current?.chartInstance;

        if (chart) {
          const ctx = chart.ctx;
          const centerX = chart.width / 2;
          const centerY = chart.height / 2;
          const radius = chart.width / 2;

          const clockAngles = [0, 30, 60, 90, 120, 150];
          const clockLength = 10;

          ctx.strokeStyle = "black";
          ctx.lineWidth = 2;
          ctx.zIndex = 1000;

          clockAngles.forEach((angle) => {
            const radian = (angle * Math.PI) / 180;
            const xStart = centerX + radius * 0.65 * Math.cos(radian);
            const yStart = centerY + radius * 0.65 * Math.sin(radian);
            const xEnd = centerX + radius * 0.75 * Math.cos(radian);
            const yEnd = centerY + radius * 0.75 * Math.sin(radian);

            ctx.beginPath();
            ctx.moveTo(xStart, yStart);
            ctx.lineTo(xEnd, yEnd);
            ctx.stroke();
          });
        }
      },
    },
  };

  return (
    <div className='engagement-index-main d-flex-col'>
      <div className='engagement-index-header'>
        <span className='engagement-index-header-text'>Engagement Index</span>
      </div>
      <div className='engagement-index-body d-flex-col gap-8'>
        <div className='engagement-index-body-top'></div>
        <div className='engagement-index-body-bottom'>
          {chartData.map((item, index) => (
            <div className={`circular-chart chart-${index}`} key={index}>
              <Doughnut
                ref={chartRef}
                data={generateChart(item.value)}
                options={chartOptions}
              />
              <div className='chart-center-text'>{item.value}%</div>
              <div className='chart-label'>{item.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default EngagementIndex;
