import React from "react";
import "../styles/scss/components/cognitiveLevelChart.scss";
import { Radar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

const CognitiveLevelChart = ({ chartData }) => {
  const apiData = chartData?.data || [];

  const labels = apiData?.map((item) => item.subject);
  const values = apiData?.map((item) => item.score);

  const data = {
    labels: labels,
    datasets: [
      {
        data: values,
        backgroundColor: "rgba(0, 165, 117, 0.2)",
        borderColor: "#00A575",
        borderWidth: 2,
        pointBackgroundColor: "#00A575",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 0,
        fill: true,
      },
    ],
  };

  const options = {
    maintainAspectRatio: false,
    scales: {
      r: {
        suggestedMin: 0,
        suggestedMax: 100,
        ticks: {
          stepSize: 20,
          backdropColor: "transparent",
        },
      },
    },
    plugins: {
      legend: { display: false },
    },
  };

  return (
    <div
      className="cognitive-chart-container"
      style={{
        height: "320px",
        width: "100%",
        position: "relative",
      }}>
      <div className="cognitive-level-text">
        Cognitive Levels - Blooms Taxonomy{" "}
      </div>
      <Radar data={data} options={options} />
    </div>
  );
};

export default CognitiveLevelChart;
