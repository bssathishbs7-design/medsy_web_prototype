"use client";

import dynamic from "next/dynamic";
import React, { useEffect, useState } from "react";
import "../styles/scss/components/activeRecallWrapper.scss";
import Link from "next/link";
import Cookies from "js-cookie";
import Image from "next/image";
import goToLocationIcon from "../../public/assests/svg/goToLocationIcon.svg";
import getActiveRecallData from "../helper/apicalls/activeRecall";
import Tooltip from "@mui/material/Tooltip";
import { useRouter } from "next/navigation";
const Loader = dynamic(() => import("../../app/loading.js"));

const ActiveRecallWrapper = () => {
  const [activeRecallData, setActiveRecallData] = useState();
  const token = Cookies.get("token");
  const id = Cookies.get("course");
  const router = useRouter();

  const institution = localStorage.getItem("institution");
  let isLoading = false;

  const getActiveRecallDataFun = async () => {
    isLoading = true;
    try {
      const res = await getActiveRecallData(id, token);
      let data = await res.json();
      setActiveRecallData(data);
    } catch (error) {
      return error;
    } finally {
      isLoading = false;
    }
  };

  const handleTryNowClick = (val, link) => {
    const now = new Date();
    const expiryDate = new Date(now.getTime() + 10 * 1000);
    // Cookies.set("sequence", sequence, {
    //   expires: expiryDate,
    // });
    Cookies.set("pageId", val[`${val.layer}_page`]);
    router.push(`/${institution}/learn${link}`);
  };

  useEffect(() => {
    getActiveRecallDataFun();
  }, []);

  return (
    <>
      {isLoading && <Loader />}
      <div className="active-recall-cards">
        {activeRecallData?.length ? (
          activeRecallData?.map((data, index) => (
            <div className="active-recall-single-card" key={index}>
              <Tooltip
                classes={{ tooltip: "active-recall-tooltip" }}
                title={
                  <span
                    style={{
                      fontSize: "14px",
                      color: "#000",
                      backgroundColor: "#fff",
                      display: "inline-block",
                      padding: "8px",
                      borderRadius: "4px",
                      border: "1px solid black",
                    }}>
                    {/* {[
                      `${data.year?.name} › `,
                      `${data.subject?.name} › `,
                      `${data.layer1?.name} › `,
                      `${data.layer2?.name} ${data.layer3?.name ? " › " : ""} `,
                      data.layer3?.name,
                    ]} */}
                    {[
                      data.year?.name,
                      data.subject?.name,
                      data.layer1?.name,
                      data.layer2?.name,
                      data.layer3?.name,
                    ]
                      .filter(Boolean)
                      .join(" › ")}
                  </span>
                }
                arrow
                componentsProps={{
                  tooltip: {
                    sx: {
                      backgroundColor: "#333",
                      color: "#fff",
                      fontSize: "14px",
                      padding: "6px 10px",
                      borderRadius: "6px",
                    },
                  },
                  arrow: {
                    sx: {
                      color: "#333",
                    },
                  },
                }}>
                <div className="active-recall-breadcrumb">
                  {data.year?.name && (
                    <span className="breadcrumb-item">{data.year.name}</span>
                  )}
                  {data.subject?.name && (
                    <>
                      <span className="breadcrumb-separator">›</span>
                      <span className="breadcrumb-item">
                        {data.subject.name}
                      </span>
                    </>
                  )}
                  {data.layer1?.name && (
                    <>
                      <span className="breadcrumb-separator">›</span>
                      <span className="breadcrumb-item">
                        {data.layer1.name}
                      </span>
                    </>
                  )}
                  {data.layer2?.name && (
                    <>
                      <span className="breadcrumb-separator">›</span>
                      <span className="breadcrumb-item">
                        {data.layer2.name}
                      </span>
                    </>
                  )}
                  {data.layer3?.name && (
                    <>
                      <span className="breadcrumb-separator">›</span>
                      <span className="breadcrumb-item">
                        {data.layer3.name}
                      </span>
                    </>
                  )}
                </div>
              </Tooltip>

              <div className="active-recall-btn-wrapper">
                <button className="active-recall-btn">{data.layer_name}</button>
              </div>
              <div className="active-recall-card-header-text">
                {data[`${data.layer}`]?.name}
              </div>
              {/* <div className="active-recall-date">{data.updated_at}</div> */}
              <div className="active-recall-learning-bottom">
                <div className="active-recall-learning-bottom-right-section">
                  {!data.completed ? (
                    <div className="active-recall-active-text">Active</div>
                  ) : (
                    <div className="active-recall-completed-text">
                      Completed
                    </div>
                  )}
                </div>
                <div
                  className="go-to-learn-container d-flex gap-8"
                  role="button"
                  onClick={() => handleTryNowClick(data, data.link)}
                  onKeyDown={(e) =>
                    e.key === "Enter" && handleTryNowClick(data, data.link)
                  }>
                  <Link
                    href={`/${institution}/learn${data.link}`}
                    className="go-to-learn-link">
                    Try Now
                  </Link>
                  <Image
                    src={goToLocationIcon}
                    alt="alt"
                    width={16}
                    height={16}
                  />
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="empty-data-text">No data available</div>
        )}
      </div>
    </>
  );
};

export default ActiveRecallWrapper;
