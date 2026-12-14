import React from "react";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const data = {
  labels: ["Direct", "Assertion", "Reasoning", "Clinical"],
  datasets: [
    {
      label: "Correct",
      data: [40, 25, 70, 30],
      backgroundColor: "#33b791",
      stack: "Stack 0",
    },
    {
      label: "Wrong",
      data: [60, 75, 30, 40],
      backgroundColor: "#ff4d4f",
      stack: "Stack 0",
    },
  ],
};

const options = {
  responsive: true,
  plugins: {
    tooltip: {
      mode: "nearest",
      intersect: true,
      callbacks: {
        label: (ctx) => `${ctx.dataset.label}: ${ctx.raw}`,
      },
    },
    legend: {
      position: "top",
    },
  },
  interaction: {
    mode: "nearest",
    intersect: true,
  },
  scales: {
    x: {
      stacked: true,
    },
    y: {
      stacked: true,
      ticks: {
        callback: (value) => `${value}`,
      },
    },
  },
};

const StackedChartJS = () => {
  return <Bar data={data} options={options} />;
};

export default StackedChartJS;
