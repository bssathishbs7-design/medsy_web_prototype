import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import "../styles/scss/components/totalTimeSpent.scss";

const Bar = dynamic(() => import("react-chartjs-2").then((mod) => mod.Bar), {
  ssr: false,
});

import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  BarElement,
  CategoryScale,
  LinearScale,
  Title,
  Tooltip,
  Legend
);

const CommonDropdown = dynamic(
  () => import("../helper/common/commonDropDown"),
  { ssr: false }
);

const TotalTimeSpent = ({ data, totalTime, subject }) => {
  const [selectedSubject, setSelectedSubject] = useState("Overall");
  const [selectedSubjectData, setSelectedSubjectData] = useState();

  const handleSubjectSelect = (currentData) => {
    setSelectedSubject(currentData);
    let subjectData;

    if (currentData.toLowerCase() === "overall") {
      subjectData = {
        id: "Overall",
        key: "Overall",
        subject_name: "Overall",
        total_time_minutes: totalTime,
        weekly_study_data: data,
      };
    } else {
      subjectData = subject?.find(
        (item) => item?.key.toLowerCase() === currentData.toLowerCase()
      );
    }

    setSelectedSubjectData(subjectData);
  };

  useEffect(() => {
    if (totalTime && data) {
      setSelectedSubjectData({
        id: "Overall",
        key: "Overall",
        subject_name: "Overall",
        total_time_minutes: totalTime,
        weekly_study_data: data,
      });
    }
  }, [totalTime, data]);

  const labels = selectedSubject
    ? selectedSubjectData?.weekly_study_data?.map((item) => item?.date)
    : data?.weekly_study_data?.map((item) => item?.date);

  const dataValues = selectedSubject
    ? selectedSubjectData?.weekly_study_data?.map((item) => item?.hours)
    : data?.weekly_study_data?.map((item) => item?.hours);

  const formatDuration = (minutes) => {
    if (minutes < 60) {
      return `${minutes} Minute${minutes === 1 ? "" : "s"}`;
    }
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (mins === 0) {
      return `${hrs} Hour${hrs === 1 ? "" : "s"}`;
    }
    return `${hrs} Hour${hrs === 1 ? "" : "s"} ${mins} Minute${
      mins === 1 ? "" : "s"
    }`;
  };

  const formattedTime = formatDuration(
    selectedSubject !== "Overall"
      ? selectedSubjectData?.total_time_minutes
      : totalTime
  );

  const data1 = {
    labels,
    datasets: [
      {
        label: "Time Spent (mins)",
        data: dataValues,
        backgroundColor: "#33b791",
        borderRadius: 0,
        barThickness: 35,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        border: {
          dash: [4, 4],
          lineWidth: 1,
          drawTicks: false,
        },
        offset: true,
        grid: {
          color: "rgba(0, 0, 0, 0.1)",
        },
        ticks: {
          color: "#333",
          font: {
            size: 13,
          },
        },
      },
      y: {
        border: {
          dash: [4, 4],
          lineWidth: 1,
          drawTicks: false,
        },
        grid: {
          color: "rgba(0, 0, 0, 0.1)",
        },
        ticks: {
          beginAtZero: true,
          color: "#333",
          stepSize: 25,
          min: 0,
          max: 100,
        },
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: { enabled: true },
    },
  };

  let subjectOptions = [
    {
      key: "Overall",
      name: "Overall",
      id: "Overall",
    },
    ...(Array.isArray(subject)
      ? subject.map((subject) => ({
          key: subject?.subject_name,
          name: subject?.subject_name,
          id: subject?.key,
        }))
      : []),
  ];

  return (
    <div className="total-time-spent-main d-flex-col">
      <div className="total-time-spent-header">
        <span className="total-time-spent-header-text">
          Total Time Spent (mins)
        </span>
      </div>

      <div className="total-time-spent-body d-flex-col gap-8">
        <div className="total-time-spent-body-select d-flex-col">
          <p className="total-time-spent-body-select-text m-0">Subject</p>
          <CommonDropdown
            value={selectedSubject}
            options={subjectOptions}
            onChange={(e) => handleSubjectSelect(e.target.value)}
            placeholder="Select Subject"
            optionLabelKey="name"
            optionValueKey="key"
            isIdbasedSelection={true}
          />
        </div>

        <div className="total-time-spent-body-top d-flex">
          <span className="total-time-text">Total time spent</span>
          <span className="total-time-date-text cursor-ptr">
            {formattedTime === 0 ? 0 : formattedTime}
          </span>
        </div>

        <div
          className="total-time-spent-body-bottom"
          style={{ height: "300px", overflowX: "auto" }}>
          <div
            style={{
              width: `${labels?.length * 80}px`,
              minWidth: "600px",
              height: "100%",
            }}>
            <Bar data={data1} options={options} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default TotalTimeSpent;
