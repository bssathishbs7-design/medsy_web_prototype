"use client";

import { Box, Typography, Stack } from "@mui/material";
import "../styles/scss/components/activeRecallTracking.scss";
import Link from "next/link";

const ActiveRecallTracking = ({ activeRecallData }) => {
  return (
    <Box className="active-recall-tracking-main d-flex-col">
      <Box className="active-recall-tracking-header">
        <Typography className="active-recall-tracking-header-text">
          Active Recall Tracking
        </Typography>
      </Box>

      <Box className="active-recall-tracking-body">
        <Stack
          className={`custom-timeline ${
            activeRecallData?.length === 0 ? "empty-data-container" : ""
          }`}
          spacing={0}
        >
          {activeRecallData?.length ? (
            <>
              {activeRecallData.map((item, index) => (
                <Box key={index} className="custom-timeline-item">
                  <Box className="timeline-separator">
                    <div
                      className={`line-top ${index === 0 ? "invisible" : ""}`}
                    />
                    <div className="timeline-dotted" />
                    <div
                      className={`line-bottom ${
                        index === activeRecallData.length - 1 ? "invisible" : ""
                      }`}
                    />
                  </Box>

                  <Box className="timeline-container">
                    <Box className="timeline-time">{item.time}</Box>
                    <Link href={"/active-recall"}>
                      <Box
                        className={`timeline-status ${
                          item.completed
                            ? "status-completed"
                            : "status-incomplete"
                        }`}
                      >
                        Active Recall{" "}
                        {item.completed ? "completed" : "incomplete"}
                      </Box>
                    </Link>
                  </Box>
                </Box>
              ))}
            </>
          ) : (
            <div className="empty-data-found">No data found</div>
          )}
        </Stack>
      </Box>
    </Box>
  );
};

export default ActiveRecallTracking;
