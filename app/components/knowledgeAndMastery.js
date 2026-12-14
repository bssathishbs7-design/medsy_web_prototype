"use client";
import React from "react";
import "../styles/scss/components/knowledgeAndMastery.scss";
import {
  Chart as chartjs,
  ArcElement,
  LinearScale,
  CategoryScale,
  Legend,
  Title,
  Tooltip,
} from "chart.js";
import LinearProgress from "@mui/material/LinearProgress";
import CircularProgress from "@mui/material/CircularProgress";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import goToLocationIcon from "../../public/assests/svg/goToLocationIcon.svg";
import Link from "next/link";
import Image from "next/image";

const KnowledgeAndMastery = () => {
  chartjs.register(
    ArcElement,
    LinearScale,
    CategoryScale,
    Legend,
    Title,
    Tooltip
  );
  const data = {
    datasets: [
      {
        label: "doughnut chart",
        data: [75, 100 - 75],
        backgroundColor: ["#00A575", "#EFF5EF"],
        borderWidth: 0,
      },
    ],
  };
  const config = {
    type: "doughnut",
    data: data,
    options: {
      cutout: "80%",
      responsive: true,
      AspectRatio: 0.3,
      radius: "80%",
    },
  };
  return (
    <div className='knowledge-and-mastery-main-wrapper d-flex-col gap-16 w-100'>
      <div className='analytics-page-heading-name-wrapper'>
        <p className='learning-progress-para'>Knowledge & Mastery</p>
        <div className='go-to-learn-container d-flex gap-8'>
          <Link href={"/"} className='go-to-learn-link'>
            Go to Test
          </Link>
          <Image src={goToLocationIcon} alt='alt' width={16} height={16} />
        </div>
      </div>
      <div className='d-flex gap-16'>
        <div className='Accuracy-main-wrapper d-flex-col gap-8'>
          <p className='progress-bar-para'>Accuracy</p>
          <div className='Progressbar-wrapper  gap-8'>
            <p className='progress-bar-para'>Overall MCQ Accuracy</p>
            <LinearProgress
              className='progress-bars'
              variant='determinate'
              value={20}
            />
          </div>
          <div className='Progressbar-wrapper gap-8'>
            <p className='progress-bar-para'>Overall Test series Accuracy</p>
            <LinearProgress
              className='progress-bars'
              variant='determinate'
              value={20}
            />
          </div>
        </div>
        <div className='performance-overview-doughnut-chart-main-container d-flex-col gap-8'>
          <p className='performance-overview-para'>Performance Overview</p>
          <div className='circular-progressbar-chart d-flex-al gap-8'>
            <Box
              sx={{
                position: "relative",
                display: "inline-flex",
                width: "fit-content",
                top: 16,
                left: 16,
              }}
            >
              <CircularProgress
                className='circular-progressbar'
                variant='determinate'
                value={70}
                size={72}
                thickness={5}
                sx={{
                  borderRadius: "100%",
                  boxShadow: "inset 0 0 0px 9px #EFF5EF",
                  backgroundColor: "transparent",
                  "& .MuiCircularProgress-circle": {
                    strokeLinecap: "round",
                  },
                }}
              />
              <Box
                sx={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Typography
                  variant='caption'
                  component='div'
                  sx={{ fontSize: "12px", color: "#757575" }}
                >
                  {`75%`}
                </Typography>
              </Box>
            </Box>
            <p className=' performance-overview-para score-para'>
              Overall Score
            </p>
          </div>

          {/* <Doughnut className="performance-doughnut-chart" height={104} width={104} data={config.data} options={config.options}/> */}
        </div>
      </div>
    </div>
  );
};
export default KnowledgeAndMastery;
