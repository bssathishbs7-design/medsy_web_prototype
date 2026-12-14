import React from "react";
import "../styles/scss/components/functionTagChart.scss";
import { PolarArea } from "react-chartjs-2";
import {
  Chart as ChartJS,
  RadialLinearScale,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(RadialLinearScale, ArcElement, Tooltip, Legend);

const valueTextPlugin = {
  id: "valueTextPlugin",
  afterDraw(chart) {
    const { ctx, scales } = chart;
    const rScale = scales.r;
    const meta = chart.getDatasetMeta(0);
    const data = chart.data.datasets[0].data;

    let zeroOrder = 0;

    meta.data.forEach((arc, index) => {
      const value = data[index];
      const angle = (arc.startAngle + arc.endAngle) / 2;

      let x;
      let y;

      if (value === 0) {
        const offset = 10 + zeroOrder * 12;
        x = rScale.xCenter + Math.cos(angle) * offset;
        y = rScale.yCenter + Math.sin(angle) * offset;
        zeroOrder++;
      } else {
        const radius = (arc.innerRadius + arc.outerRadius) / 2;
        x = arc.x + Math.cos(angle) * radius;
        y = arc.y + Math.sin(angle) * radius;
      }

      ctx.save();
      ctx.font = value === 0 ? "600 11px Segoe UI" : "600 12px Segoe UI";
      ctx.fillStyle = value === 0 ? "#E74C3C" : "#FFFFFF";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${value}%`, x, y);
      ctx.restore();
    });
  },
};

const colors = [
  "#EACC2C",
  "#8ED8B7",
  "#69B8F4",
  "#BECFF6",
  "#C899F4",
  "#6B8CEF",
];

const FunctionTagsChart = ({ functionChartData }) => {
  if (!functionChartData || !functionChartData.data) {
    return <div>No data available</div>;
  }

  const { data: chartData, title } = functionChartData;

  const labels = chartData.map((item) => item.name);
  const values = chartData.map((item) => item.value);

  const dynamicColors = chartData.map(
    (_, index) => colors[index % colors.length]
  );

  const polarChartData = {
    labels,
    datasets: [
      {
        data: values,
        backgroundColor: dynamicColors,
        borderWidth: 0,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      r: {
        min: 0,
        max: 100,
        ticks: {
          stepSize: 20,
          showLabelBackdrop: false,
          callback: (v) => (v === 0 ? "" : v),
        },
        grid: { color: "#BFC5C8" },
        angleLines: { color: "#BFC5C8" },
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        enabled: false,
        external: (context) => {
          let tooltipEl = document.getElementById("polar-tooltip");

          if (!tooltipEl) {
            tooltipEl = document.createElement("div");
            tooltipEl.id = "polar-tooltip";
            tooltipEl.style.position = "absolute";
            tooltipEl.style.background = "#000";
            tooltipEl.style.color = "#fff";
            tooltipEl.style.padding = "6px 10px";
            tooltipEl.style.borderRadius = "6px";
            tooltipEl.style.fontSize = "12px";
            tooltipEl.style.pointerEvents = "none";
            tooltipEl.style.zIndex = "9999";
            document.body.appendChild(tooltipEl);
          }

          const tooltip = context.tooltip;

          if (tooltip.opacity === 0) {
            tooltipEl.style.opacity = 0;
            return;
          }

          const item = tooltip.dataPoints[0];
          tooltipEl.innerHTML = `
          <strong>${item.label}</strong><br/>
          ${item.raw}%
        `;

          const rect = context.chart.canvas.getBoundingClientRect();
          tooltipEl.style.opacity = 1;
          tooltipEl.style.left =
            rect.left + window.pageXOffset + tooltip.caretX + "px";
          tooltipEl.style.top =
            rect.top + window.pageYOffset + tooltip.caretY + "px";
        },
      },
    },
  };

  return (
    <div className="function-tags-container">
      <h3 className="chart-title">{"Cognitive Functions"}</h3>

      <div className="chart-layout">
        <div className="chart-wrapper">
          <PolarArea
            data={polarChartData}
            options={options}
            plugins={[valueTextPlugin]}
          />
        </div>

        <div className="custom-legend">
          {labels.map((label, i) => (
            <div key={label} className="legend-item">
              <span
                className="legend-dot"
                style={{ backgroundColor: dynamicColors[i] }}
              />
              <span className="legend-text">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FunctionTagsChart;
