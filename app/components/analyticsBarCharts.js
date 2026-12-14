"use client";
import React from "react";
import { Chart as chartjs, BarElement, CategoryScale, LinearScale, Tooltip, Legend, Title } from 'chart.js'
import { Bar } from 'react-chartjs-2'
import { useTheme } from "./themeContent";
import "../styles/scss/components/dashboardLessonCompletionBarChart.scss"

const DashboardBarChart = () => {
  chartjs.register(
    BarElement,
    CategoryScale,
    LinearScale,
    Tooltip,
    Legend,
    Title,
  )
  const { theme, toggleTheme } = useTheme()
  const data = {
    labels: ["completion"],
    datasets: [
      {
        label: "Others' Average",
        data: [64.92],
        backgroundColor: "#8979FF90",
        borderColor: "#8979FF",
        borderWidth: { top: 5, right: 0, bottom: 0, left: 0 },
      },
      {
        label: "You",
        data: [18.79],
        backgroundColor: "#FF928A90",
        borderColor: "#FF928A",
        borderWidth: { top: 5, right: 0, bottom: 0, left: 0 },
      },

    ]
  }
  const shadowPlugin = {
    id: "barShadow",
    beforeDatasetsDraw(chart) {
      const { ctx, scales } = chart;
      ctx.save();

      chart.data.datasets.forEach((dataset, index) => {
        const meta = chart.getDatasetMeta(index);
        if (!meta.hidden) {
          meta.data.forEach((bar, i) => {
            const barValue = dataset.data[i];
            const totalHeight = scales.y.getPixelForValue(0) - scales.y.getPixelForValue(100);
            const barHeight = scales.y.getPixelForValue(0) - bar.y;
            const shadowHeight = totalHeight - barHeight;

            ctx.fillStyle = "#D6DBED66";
            ctx.fillRect(bar.x - bar.width / 2, bar.y - shadowHeight, bar.width, shadowHeight);
          });
        }
      });

      ctx.restore();
    },
  };
  const scoreLabelPlugin = {
    id: "scoreLabels",
    afterDatasetsDraw(chart) {
      const { ctx, scales } = chart;
      ctx.save();
      ctx.textAlign = "center";
      ctx.font = "12px";

      chart.data.datasets.forEach((dataset, index) => {
        const meta = chart.getDatasetMeta(index);
        if (!meta.hidden) {
          meta.data.forEach((bar, i) => {
            const value = dataset.data[i];
            const x = bar.x;
            const y = bar.y + 15;
            ctx.fillStyle = theme === 'dark' ? '#E1E1E1' : '#000000B2';
            ctx.fillText(value, x, y);
          });
        }
      });

      ctx.restore();
    },
  };


  const config = {
    type: 'bar',
    data: data,
    options: {
      categoryPercentage: 0.6,
      barPercentage: 0.9,
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          border: {
            dash: [4, 4],
            lineWidth: 1,
            drawTicks: false,
            color:theme === 'dark'? '#E1E1E1' : '#00001A4D'
          },
          offset: true,
          grid: {
            drawTicks: false,
            offset: true,
            lineWidth: 1,
            tickBorderDash: [4, 4],
            color:theme === 'dark'? '#E1E1E133' : '#00001A4D'
          },
          ticks: {
            align: "center",
            color:theme=== 'dark'? '#E1E1E1':'#000000B2',
          }
        },
        y: {
          suggestedMax: 100,
          beginAtZero: true,
          border: {
            lineWidth: 1,
            dash: [3, 3],
            color:theme === 'dark'? '#E1E1E133' : '#00001A4D'
          },
          grid: {
            drawTicks: false,
            color:theme === 'dark'? '#E1E1E133' : '#00001A4D'
          },
          ticks: {
            Padding: 5,
            stepSize: 25,
            maxTicksLimit: 6,
            color:theme=== 'dark'? '#E1E1E1':'#000000B2',
          }
        },
      },
      plugins: {
        legend: {
          display: true,
          position: "bottom",
          labels: {
            usePointStyle: true,
            pointStyle: 'rect',
            color:theme=== 'dark'? '#E1E1E1':'#000000B2',
          },
        },
      },
    },
  }


  return (
    <div className="dashboard-lessons-completed-bar-chart-main-container" >
      {theme ? (
        <Bar
          className="bar-chart-container"
          data={config.data}
          options={config.options}
          plugins={[shadowPlugin, scoreLabelPlugin]}
          height={0} width={0}
        />
      ) : (
        <></>
      )}

    </div >
  );
}
export default DashboardBarChart;