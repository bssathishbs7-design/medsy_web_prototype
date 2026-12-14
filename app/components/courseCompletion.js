import "../styles/scss/components/courseCompletion.scss";
import LinearProgress from "@mui/material/LinearProgress";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(
  BarElement,
  CategoryScale,
  LinearScale,
  Title,
  Tooltip,
  Legend
);

const CourseCompletion = ({ OverallScore, data }) => {
  // const calculatePercentage = (completed, total) => {
  //   console.log(completed, total);
  //   return (completed / total) * 100;
  // };
  const percentage = OverallScore?.percentage;

  const chartData = data?.map((subject) => {
    const total = subject?.subject_layer_count + subject?.subject_page_count;
    const completed =
      subject?.subject_layer_completed + subject?.subject_page_completed;
    return {
      name: subject?.subject_name,
      progress: subject?.percentage,
    };
  });

  // const labels = chartData?.map((item) => item?.name);
  // const progressValues = chartData?.map((item) => item?.progress);

  // const barData = {
  //   labels,
  //   datasets: [
  //     {
  //       data: progressValues,
  //       backgroundColor: "#33b791",
  //       borderRadius: 0,
  //       barThickness: 20,
  //     },
  //   ],
  // };

  // const options = {
  //   responsive: true,
  //   maintainAspectRatio: false,
  //   scales: {
  //     x: {
  //       position: "bottom",
  //       ticks: {
  //         font: { size: 13 },
  //         color: "#333",
  //         callback: function (value) {
  //           const label = this.getLabelForValue(value);
  //           return label.length > 15 ? label.slice(0, 15) + "…" : label;
  //         },
  //       },
  //       grid: {
  //         drawTicks: false,
  //         drawOnChartArea: true,
  //         drawBorder: false,
  //         color: "#ddd",
  //       },
  //     },
  //     y: {
  //       position: "left",
  //       min: 0,
  //       max: 100,
  //       grid: {
  //         display: false,
  //         drawTicks: false,
  //         drawBorder: false,
  //       },
  //       ticks: {
  //         font: { size: 13 },
  //         color: "#333",
  //         callback: function (value) {
  //           return `${value}`;
  //         },
  //       },
  //     },
  //   },
  //   plugins: {
  //     legend: { display: false },
  //     tooltip: { enabled: true },
  //     labelTooltip: true,
  //   },
  //   layout: {
  //     padding: { top: 10, bottom: 10, left: 0, right: 10 },
  //   },
  // };

  const labels = chartData?.map((item) => item?.name);
  const progressValues = chartData?.map((item) => item?.progress);

  const barData = {
    labels,
    datasets: [
      {
        data: progressValues,
        backgroundColor: "#33b791",
        borderRadius: 0,
        barThickness: 20,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        ticks: {
          font: { size: 13 },
          color: "#333",
          maxRotation: 0,
          minRotation: 0,
          callback: function (value) {
            const label = this.getLabelForValue(value);
            return label.length > 12 ? label.slice(0, 12) + "…" : label;
          },
        },
        grid: {
          drawTicks: false,
          drawBorder: false,
          color: "#ddd",
        },
      },
      y: {
        min: 0,
        max: 100,
        ticks: {
          font: { size: 13 },
          color: "#333",
          callback: (value) => `${value}`,
        },
        grid: {
          display: false,
        },
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: { enabled: true },
    },
    layout: {
      padding: { top: 10, bottom: 10, left: 10, right: 10 },
    },
  };

  const optionsWithoutYTicks = {
    ...options,
    scales: {
      ...options.scales,
      y: {
        ...options.scales.y,
        ticks: { display: false },
        grid: { display: false },
      },
    },
  };

  const customLabelTooltip = {
    id: "labelTooltip",
    afterEvent(chart, args) {
      const { event } = args;
      if (!event) return;

      const xScale = chart.scales.x;
      const canvas = chart.canvas;
      const rect = canvas.getBoundingClientRect();
      const xTicks = xScale.ticks;
      const xPos = event.x;
      const yPos = event.y;

      const ctx = chart.ctx;
      const fontSize = xScale.options.ticks.font?.size || 13;
      ctx.font = `${fontSize}px sans-serif`;

      const labelAreaHeight = 20;
      const labelAreaTop = xScale.bottom - labelAreaHeight;
      const labelAreaBottom = xScale.bottom;

      if (yPos < labelAreaTop || yPos > labelAreaBottom) {
        const tooltip = document.getElementById("label-tooltip");
        if (tooltip) tooltip.style.opacity = 0;
        return;
      }

      const index = xTicks.findIndex((tick, i) => {
        const label = chart.data.labels[i];
        const isTruncated = label?.length > 15;
        if (!label || !isTruncated) return false;

        const displayText = label.slice(0, 15) + "…";
        const textWidth = ctx.measureText(displayText).width;

        const tickCenter = xScale.getPixelForTick(i);
        const textLeft = tickCenter - textWidth / 2;
        const textRight = tickCenter + textWidth / 2;

        return xPos >= textLeft && xPos <= textRight;
      });

      const tooltipEl =
        document.getElementById("label-tooltip") || createTooltip();

      if (index >= 0 && event.type === "mousemove") {
        const fullLabel = chart.data.labels[index] || "";
        tooltipEl.innerText = fullLabel;
        tooltipEl.style.opacity = 1;
        tooltipEl.style.left = rect.left + event.x + 10 + "px";
        tooltipEl.style.top = rect.top + event.y + 10 + "px";
      } else {
        tooltipEl.style.opacity = 0;
      }

      if (!customLabelTooltip._listenersAdded) {
        addGlobalTooltipListeners(chart);
        customLabelTooltip._listenersAdded = true;
      }

      function createTooltip() {
        const el = document.createElement("div");
        el.id = "label-tooltip";
        el.style.position = "fixed";
        el.style.background = "rgba(0, 0, 0, 0.8)";
        el.style.color = "white";
        el.style.padding = "6px 10px";
        el.style.borderRadius = "4px";
        el.style.pointerEvents = "none";
        el.style.transition = "all 0.1s ease";
        el.style.fontSize = "12px";
        el.style.maxWidth = "200px";
        el.style.whiteSpace = "normal";
        el.style.wordWrap = "break-word";
        el.style.zIndex = "1000";
        el.style.opacity = 0;
        document.body.appendChild(el);
        return el;
      }

      function addGlobalTooltipListeners(chartInstance) {
        const hideTooltip = () => {
          const tooltip = document.getElementById("label-tooltip");
          if (tooltip) tooltip.style.opacity = 0;
        };

        document.addEventListener("click", hideTooltip);
        document.addEventListener("touchstart", hideTooltip);
        window.addEventListener("scroll", hideTooltip, true);

        document.addEventListener("mousemove", (e) => {
          const chartArea = chartInstance.canvas?.getBoundingClientRect();
          if (!chartArea) return;
          const outside =
            e.clientX < chartArea.left ||
            e.clientX > chartArea.right ||
            e.clientY < chartArea.top ||
            e.clientY > chartArea.bottom;
          if (outside) hideTooltip();
        });

        document.addEventListener("touchmove", (e) => {
          const touch = e.touches[0];
          const chartArea = chartInstance.canvas?.getBoundingClientRect();
          if (!chartArea || !touch) return;
          const outside =
            touch.clientX < chartArea.left ||
            touch.clientX > chartArea.right ||
            touch.clientY < chartArea.top ||
            touch.clientY > chartArea.bottom;
          if (outside) hideTooltip();
        });
      }
    },
  };

  return (
    <div className="course-completion-main d-flex-col">
      <div className="course-completion-header">
        <span className="course-completion-header-text">
          Course Completion %
        </span>
      </div>
      <div className="course-completion-body d-flex-col gap-8">
        <div className="course-completion-body-top">
          <div className="course-completion-top d-flex">
            <span className="course-completion-top-overall-text">
              Overall Progress
            </span>
            <span className="course-completion-top-text">
              {percentage == 0 || NaN ? 0 : percentage}%
            </span>
          </div>
          <div className="course-completion-bottom">
            <LinearProgress
              className="course-progress-bars"
              variant="determinate"
              value={percentage}
            />
          </div>
        </div>

        {/* <div
          className="course-completion-body-bottom"
          style={{ height: "300px" }}>
          <Bar
            data={barData}
            options={options}
            plugins={[customLabelTooltip]}
          />
        </div> */}

        {/* <div
          className="course-completion-body-bottom"
          style={{
            height: "300px",
            overflowX: "auto",
          }}>
          <div
            style={{
              minWidth: `${barData.labels.length * 120}px`,
              height: "100%",
            }}>
            <Bar
              data={barData}
              options={options}
              plugins={[customLabelTooltip]}
            />
          </div>
        </div> */}
        {/* 
        <div style={{ overflowX: "auto", flex: 1 }}>
          <div
            style={{
              minWidth: `${barData.labels.length * 120}px`,
              height: "100%",
            }}>
            <Bar
              data={barData}
              options={options}
              plugins={[customLabelTooltip]}
            />
          </div>
        </div> */}

        <div style={{ display: "flex", height: "300px" }}>
          <div
            style={{
              width: "50px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              paddingTop: "20px",
              paddingBottom: "20px",
              fontSize: "13px",
              color: "#333",
            }}>
            {[
              "100",
              "90",
              "80",
              "70",
              "60",
              "50",
              "40",
              "30",
              "20",
              "10",
              "0",
            ].map((value) => (
              <div key={value} style={{ textAlign: "right" }}>
                {value}
              </div>
            ))}
          </div>

          <div style={{ overflowX: "auto", flex: 1 }}>
            <div
              style={{
                minWidth: `${barData.labels.length * 120}px`,
                height: "100%",
              }}>
              <Bar
                data={barData}
                options={optionsWithoutYTicks}
                plugins={[customLabelTooltip]}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseCompletion;
