"use client";

import React from "react";
import "../styles/scss/components/ctcCardComponents.scss";
import Image from "next/image";
import ToolTipAndLink from "./toolTipAndLink";

const CtcCardComponents = ({ data }) => {
  return (
    <div className="dashboard-ctc-single-card-wrapper">
      <div className="dashboard-ctc-single-card">
        <Image
          alt=""
          src="/assests/svg/ctcComponentCardImg.svg"
          width={57}
          height={56}
        />
        <div className="card-right-section">
          <div className="ctc-component-name">
            <ToolTipAndLink value={data.name} />
          </div>
          <div className="ctc-compoenent-count">
            {data?.total_count !== undefined
              ? data?.total_count
              : data?.completed_count}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CtcCardComponents;
