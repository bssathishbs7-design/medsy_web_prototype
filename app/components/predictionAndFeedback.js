import React from "react";
import "../styles/scss/components/predictionAndFeedback.scss";
import AlertIcon from "../../public/assests/svg/alertIcon.svg";
import CompletedICon from "../../public/assests/svg/completedIcon.svg";
import Image from "next/image";

const PredictionAndFeedback = () => {
  return (
    <div className='prediction-feedback-main d-flex'>
      <div className='prediction-feedback-left d-flex-col'>
        <div className='prediction-feedback-header'>
          <span className='prediction-feedback-header-text'>
            Risk Prediction Alerts
          </span>
        </div>
        <div className='prediction-feedback-body d-flex gap-8'>
          <div className='prediction-feedback-body-left'>
            <Image alt='alt' src={AlertIcon} width={32} height={32} />
          </div>
          <div className='prediction-feedback-body-right'>
            <span className='prediction-feedback-text'>
              You should focus more on the xyz topic.
            </span>
          </div>
        </div>
      </div>
      <div className='prediction-feedback-right d-flex-col'>
        <div className='prediction-feedback-header'>
          <span className='prediction-feedback-header-text'>
            Motivational Feedback
          </span>
        </div>
        <div className='prediction-feedback-body d-flex gap-8 '>
          <div className='prediction-feedback-body-left'>
            <Image alt='alt' src={CompletedICon} width={32} height={32} />
          </div>
          <div className='prediction-feedback-body-right'>
            <span className='prediction-feedback-text'>
              You have completed all the lessons that’s assigned for you.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PredictionAndFeedback;
