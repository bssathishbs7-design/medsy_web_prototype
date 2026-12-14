"use client";
import React from "react";
import "../styles/scss/components/completionOverviewChart.scss"
import { useTheme } from "./themeContent";
import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line } from "react-chartjs-2";

const CompletionOverviewChart = () => {
  Chart.register(
    LineController,
    LineElement,
    PointElement,
    CategoryScale,
    LinearScale,
    Filler,
    Title,
    Tooltip,
    Legend
  );
  const { theme, toggleTheme } = useTheme();
  const Name = [
    { id: 1, name: 'Technology', },
    { id: 2, name: 'Car Brands', },
    { id: 3, name: 'Airlines', },
  ]
  const labels = Name.map((item) => item.name);
  const data = {
    labels: labels,
    datasets: [
      {
        label: "2022",
        data: [25, 95, 95],
        borderColor: "#FF928A",
        borderWidth: 1,
        fill: true,
        backgroundColor: (context) => {
          const bgColor = [
            "#FF928A4D",
            "#FF928A0D",
          ];
          if (!context.chart.chartArea) {
            return;
          }
          const { ctx, data, chartArea: { top, bottom } } = context.chart;
          const gradientBg = ctx.createLinearGradient(0, top, 0, bottom);
          gradientBg.addColorStop(0.1, bgColor[0])
          gradientBg.addColorStop(1, bgColor[1])
          return gradientBg
        },
        pointBackgroundColor: "#ffffff",
        pointRadius: 3,
      },
      {
        label: "2023",
        data: [63, 73, 75],
        borderColor: "#3CC3DF",
        borderWidth: 1,
        fill: true,
        backgroundColor: (context) => {
          const bgColor = [
            "#3CC3DF4D",
            "#3CC3DF0D",
          ];
          if (!context.chart.chartArea) {
            return;
          }
          const { ctx, data, chartArea: { top, bottom } } = context.chart;
          const gradientBg = ctx.createLinearGradient(0, top, 0, bottom);
          gradientBg.addColorStop(0.1, bgColor[0])
          gradientBg.addColorStop(1, bgColor[1])
          return gradientBg;

        },
        pointBackgroundColor: "#ffffff",
        pointRadius: 3,
      },
      {
        label: "2024",
        data: [83, 42, 27],
        borderColor: "#8979FF",
        borderWidth: 1,
        fill: true,
        backgroundColor: (context) => {
          const bgColor = [
            "#8979FF4D",
            "#8979FF0D",
          ];
          if (!context.chart.chartArea) {
            return;
          }
          const { ctx, data, chartArea: { top, bottom } } = context.chart;
          const gradientBg = ctx.createLinearGradient(0, top, 0, bottom);
          gradientBg.addColorStop(0.1, bgColor[0])
          gradientBg.addColorStop(1, bgColor[1])
          return gradientBg;

        },
        pointBackgroundColor: "#ffffff",
        pointRadius: 3,

      },
    ],
  }

  const config = {
    type: 'line',
    data: data,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          border: {
            dash: [1, 3],
            color: theme === 'dark' ? '#E1E1E1' : '#00001A4D'
          },
          offset: true,
          grid: {
            drawTicks: false,
            offset: true,
            color: theme === 'dark' ? '#E1E1E133' : '#00001A4D'
          },
          ticks: {
            align: "center",
            color: theme === 'dark' ? '#E1E1E1' : '#000000B2',
          }
        },
        y: {
          beginAtZero: true,
          border: {
            dash: [1, 2],
            color: theme === 'dark' ? '#E1E1E133' : '#00001A4D'
          },
          grid: {
            drawTicks: false,
            color: theme === 'dark' ? '#E1E1E133' : '#00001A4D'
          },
          ticks: {
            padding: 3,
            maxTicksLimit: 8,
            color: theme === 'dark' ? '#E1E1E1' : '#000000B2',
          }
        },
      },
      plugins: {
        legend: {
          display: true,
          position: "bottom",
          labels: {
            usePointStyle: true,
            generateLabels: function (chart) {
              const labels = chart.data.datasets.map((dataset, index) => {
                return {
                  text: dataset.label,
                  datasetIndex: index,
                  hidden: !chart.isDatasetVisible(index),
                  pointStyle: new Image(),
                  fontColor: theme === 'dark' ? '#E1E1E1' : '#000000B2',
                };
              });
              labels[0].pointStyle.src = "/assests/svg/completionChart2022legend.svg";
              labels[1].pointStyle.src = "/assests/svg/completionChart2023legend.svg";
              labels[2].pointStyle.src = "/assests/svg/completionChart2024legend.svg";
              return labels;
            },
          },
        },
      },
    },
  }
  return (
    <div className="lessons-completed-chart-main-container">
      {theme ? (
        <Line data={config.data} options={config.options} />
      ) : (
        <></>
      )}
    </div>
  )
}
export default CompletionOverviewChart;