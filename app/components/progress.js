"use client";

import dynamic from "next/dynamic";
import "../styles/scss/components/progress.scss";

const LinearProgress = dynamic(() => import("@mui/material/LinearProgress"), { ssr: false });
import {styled} from "@mui/material/styles";

import { linearProgressClasses } from "@mui/material/LinearProgress";


const Progress = () => {
  const BorderLinearProgress = styled(LinearProgress)(({ theme }) => ({
    height: 12,
    borderRadius: 5,
    [`&.${linearProgressClasses.colorPrimary}`]: {
      backgroundColor: theme.palette.grey[200],
      ...theme.applyStyles("dark", {
        backgroundColor: theme.palette.grey[800],
      }),
    },
    [`& .${linearProgressClasses.bar}`]: {
      borderRadius: 5,
      backgroundColor: "#00A575",
      ...theme.applyStyles("dark", {
        backgroundColor: "#00A575",
      }),
    },
  }));
  const progressData = [
    { topic: "Topic", value: 50 },
    { topic: "Topic", value: 70 },
    { topic: "Topic", value: 30 },
  ]
  return (
    <div className="progress-main-container d-flex-col gap-16">
      <span className="progress-header">Progress</span>
      <div className="progress-container d-flex-col">
        {progressData.length>0?progressData.map((data, index) => {
          return (
            <div key={index} className="progress-bar-container ">
              <span className="progress-bar-title">{data?.topic}</span>
              <BorderLinearProgress className="progress-bars" variant="determinate" value={data?.value} />
            </div>
          )
        }):(
          <div>
            <p className="no-progress-bar-para">No data available for now</p>
          </div>
        )}
        
        {/* <div className="progress-bar-container ">
          <span className="progress-bar-title">Topic</span>
          <BorderLinearProgress variant="determinate" value={50} />
        </div>
        <div className="progress-bar-container">
          <span className="progress-bar-title">Topic</span>

          <BorderLinearProgress variant="determinate" value={70} />
        </div>

        <div className="progress-bar-container">
          <span className="progress-bar-title">Topic</span>

          <BorderLinearProgress variant="determinate" value={30} />
        </div> */}
        <button className="go-to-competative-btn">Go to Competitive</button>
      </div>
    </div>
  );
};

export default Progress;
