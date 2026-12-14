// "use client";

// import "../styles/scss/components/topicEngagement.scss";
// import { Chart as ChartJS, ArcElement, Tooltip, Legend, Title } from "chart.js";
// import { useEffect, useState } from "react";
// import { Doughnut } from "react-chartjs-2";

// ChartJS.register(ArcElement, Tooltip, Legend, Title);

// const TopicEngagement = ({ data }) => {
//   const [isMobile, setIsMobile] = useState(
//     typeof window !== "undefined" && window.innerWidth < 768
//   );
//   if (data?.length === 0 || data === null || undefined) {
//     return (
//       <div className="topic-engagement-main d-flex-col">
//         <div className="topic-engagement-header">
//           <span className="topic-engagement-header-text">Topic Engagement</span>
//         </div>
//         <div className="topic-engagement-body d-flex-col gap-8">
//           <div className="topic-engagement-body-top"></div>
//           <div
//             className="topic-engagement-body-bottom d-flex-al w-100"
//             style={{ height: "350px", justifyContent: "center" }}>
//             <div className="no-data-message" style={{ textAlign: "center" }}>
//               No Data Available
//             </div>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   const labels = data?.map((item) => item?.topic_name);
//   const dataValues = data?.map((item) => item?.percentage);

//   const data1 = {
//     labels: labels,
//     datasets: [
//       {
//         label: "Topic Engagement",
//         data: dataValues,
//         backgroundColor: [
//           "#8e7ef0",
//           "#ff9999",
//           "#47c9e5",
//           "#ffbd59",
//           "#5e88f0",
//           "#70d399",
//           "#9f65d1",
//           "#1cb8da",
//           "#3483eb",
//         ],
//         borderWidth: 0,
//         radius: "40%",
//         cutout: "60%",
//         circumference: 360,
//       },
//     ],
//   };

//   const variableRadiusPlugin = {
//     id: "variableRadius",
//     beforeDraw: (chart) => {
//       const dataset = chart?.data?.datasets[0];
//       const meta = chart?.getDatasetMeta(0);
//       const maxVal = 90;
//       const minRadius = 10;

//       meta.data.forEach((arc, i) => {
//         const value = dataset?.data[i];

//         if (!arc.$originalOuterRadius) {
//           arc.$originalOuterRadius = arc.outerRadius;
//         }

//         const baseRadius = arc?.$originalOuterRadius;
//         const scaledRadius = (baseRadius * value) / maxVal;

//         arc.outerRadius = Math.max(scaledRadius, minRadius) + 40;
//       });
//     },
//   };

//   const options = {
//     responsive: true,
//     maintainAspectRatio: false,
//     animation: {
//       animateRotate: false,
//       animateScale: false,
//     },
//     plugins: {
//       legend: {
//         position: isMobile ? "bottom" : "right",
//         labels: {
//           usePointStyle: true,
//           padding: 15,
//           boxWidth: 10,
//           font: {
//             weight: "400",
//             size: 12,
//           },
//         },
//       },
//       tooltip: {
//         enabled: true,
//       },
//     },
//   };

//   useEffect(() => {
//     const handleResize = () =>
//       setIsMobile(typeof window !== "undefined" && window.innerWidth < 768);
//     window.addEventListener("resize", handleResize);
//     return () => window.removeEventListener("resize", handleResize);
//   }, []);

//   return (
//     <div className="topic-engagement-main d-flex-col">
//       <div className="topic-engagement-header">
//         <span className="topic-engagement-header-text">Topic Engagement</span>
//       </div>
//       <div className="topic-engagement-body d-flex-col gap-8">
//         <div className="topic-engagement-body-top"></div>
//         <div
//           className="topic-engagement-body-bottom"
//           style={{ height: "350px", position: "relative" }}>
//           <Doughnut
//             data={data1}
//             options={options}
//             plugins={[variableRadiusPlugin]}
//           />
//         </div>
//       </div>
//     </div>
//   );
// };

// export default TopicEngagement;

"use client";

import "../styles/scss/components/topicEngagement.scss";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, Title } from "chart.js";
import { useEffect, useState } from "react";
import { Doughnut } from "react-chartjs-2";

ChartJS.register(ArcElement, Tooltip, Legend, Title);

const TopicEngagement = ({ data }) => {
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" && window.innerWidth < 768
  );

  useEffect(() => {
    const handleResize = () =>
      setIsMobile(typeof window !== "undefined" && window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Move this condition AFTER all hooks
  const noData = !Array.isArray(data) || data.length === 0;

  if (noData) {
    return (
      <div className="topic-engagement-main d-flex-col">
        <div className="topic-engagement-header">
          <span className="topic-engagement-header-text">Topic Engagement</span>
        </div>
        <div className="topic-engagement-body d-flex-col gap-8">
          <div className="topic-engagement-body-top"></div>
          <div
            className="topic-engagement-body-bottom d-flex-al w-100"
            style={{ height: "350px", justifyContent: "center" }}>
            <div className="no-data-message" style={{ textAlign: "center" }}>
              No Data Available
            </div>
          </div>
        </div>
      </div>
    );
  }

  const labels = data.map((item) => item.topic_name);
  const dataValues = data.map((item) => item.percentage);

  const data1 = {
    labels: labels,
    datasets: [
      {
        label: "Topic Engagement",
        data: dataValues,
        backgroundColor: [
          "#8e7ef0",
          "#ff9999",
          "#47c9e5",
          "#ffbd59",
          "#5e88f0",
          "#70d399",
          "#9f65d1",
          "#1cb8da",
          "#3483eb",
        ],
        borderWidth: 0,
        radius: "40%",
        cutout: "60%",
        circumference: 360,
      },
    ],
  };

  const variableRadiusPlugin = {
    id: "variableRadius",
    beforeDraw: (chart) => {
      const dataset = chart?.data?.datasets[0];
      const meta = chart?.getDatasetMeta(0);
      const maxVal = 90;
      const minRadius = 10;

      meta.data.forEach((arc, i) => {
        const value = dataset?.data[i];

        if (!arc.$originalOuterRadius) {
          arc.$originalOuterRadius = arc.outerRadius;
        }

        const baseRadius = arc?.$originalOuterRadius;
        const scaledRadius = (baseRadius * value) / maxVal;

        arc.outerRadius = Math.max(scaledRadius, minRadius) + 40;
      });
    },
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      animateRotate: false,
      animateScale: false,
    },
    plugins: {
      legend: {
        position: isMobile ? "bottom" : "right",
        labels: {
          usePointStyle: true,
          padding: 15,
          boxWidth: 10,
          font: {
            weight: "400",
            size: 12,
          },
        },
      },
      tooltip: {
        enabled: true,
      },
    },
  };

  return (
    <div className="topic-engagement-main d-flex-col">
      <div className="topic-engagement-header">
        <span className="topic-engagement-header-text">Topic Engagement</span>
      </div>
      <div className="topic-engagement-body d-flex-col gap-8">
        <div className="topic-engagement-body-top"></div>
        <div
          className="topic-engagement-body-bottom"
          style={{ height: "350px", position: "relative" }}>
          <Doughnut
            data={data1}
            options={options}
            plugins={[variableRadiusPlugin]}
          />
        </div>
      </div>
    </div>
  );
};

export default TopicEngagement;
