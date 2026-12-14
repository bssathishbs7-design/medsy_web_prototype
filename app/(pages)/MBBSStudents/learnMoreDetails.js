import * as React from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Modal from "@mui/material/Modal";

import "../../styles/scss/components/learnMoreDetails.scss";

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: "89%",
  bgcolor: "background.paper",
  boxShadow: 24,
};

const MarketingLearnMore = ({ learnMoreModalOpen, setLearnMoreModalOpen }) => {
  const handleLearnMoreClose = () => setLearnMoreModalOpen(false);

  const learnMoreDetails = [
    "NMC Aligned Learning Modules",
    "Adaptive Learning Paths",
    "Cognitive Mastery Analytics",
    "Expert Video Insights",
    "Intellectual Engagement Modules",
    "350+ Test series with 5,000+ Test MCQs",
    "24/7 AI Tutor",
    "Spaced Repetition & Active Recall",
    "3000+ Concepts with 15000+ high-yield images",
    "60+ Subject Exams (19 subjects) with 1,500+ Exam MCQs",
  ];

  return (
    <div>
      <Modal
        open={learnMoreModalOpen}
        onClose={handleLearnMoreClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={style} className="marketing-learn-more-box-wrapper">
          <div className="marketing-learn-more-main-wrapper">
            <Typography className="learn-more-title">
              No matter what you choose, every Medsy plan comes with
            </Typography>

            <div className="learn-more-list-wrapper">
              {learnMoreDetails.map((item, index) => (
                <div key={index} className="learn-more-item">
                  <img
                    src={"/assests/svg/marketingRightIcon.svg"}
                    className="learn-more-check-icon"
                  />
                  <Typography className="learn-more-text">{item}</Typography>
                </div>
              ))}
            </div>

            <button
              onClick={handleLearnMoreClose}
              className="learn-more-close-btn"
            >
              Close
            </button>
          </div>
        </Box>
      </Modal>
    </div>
  );
};
export default MarketingLearnMore;
