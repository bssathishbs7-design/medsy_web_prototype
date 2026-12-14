import React from "react";
import Skeleton from "@mui/material/Skeleton";
import "../styles/scss/components/imageVideoSkeleton.scss";

const ImageVideoSkeleton = () => {
  return (
    <div className="skeleton-loader d-flex gap-8 w-100">
      <div className="left-skeleton-loader ">
        <Skeleton variant="rectangular" width={"100%"} height={"100%"} />
      </div>
      <div className="left-skeleton-loader ">
        <Skeleton variant="rectangular" width={"100%"} height={"100%"} />
      </div>
      <div className="left-skeleton-loader ">
        <Skeleton variant="rectangular" width={"100%"} height={"100%"} />
      </div>
      {/* <div className="right-skeleton-loader d-flex-col gap-8">
        <Skeleton variant="rectangular" width={"100%"} height={"100%"} />
        <Skeleton variant="rectangular" width={"100%"} height={"100%"} />
      </div> */}
    </div>
  );
};

export default ImageVideoSkeleton;
