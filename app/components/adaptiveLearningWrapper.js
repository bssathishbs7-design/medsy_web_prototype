"use client";

import dynamic from "next/dynamic";
import React, { useEffect, useState } from "react";
import "../styles/scss/components/adaptiveLearningWrapper.scss";
import Link from "next/link";
import Cookies from "js-cookie";
import Image from "next/image";
import goToLocationIcon from "../../public/assests/svg/goToLocationIcon.svg";
import getAdaptiveLearningData from "../helper/apicalls/adaptiveLearning";
import Tooltip from "@mui/material/Tooltip";
import { useRouter } from "next/navigation";

const Loader = dynamic(() => import("../../app/loading.js"));

const AdaptiveLearningWrapper = () => {
  const [adaptiveLearningCards, setAdaptiveLearningCards] = useState();
  const token = Cookies.get("token");
  const id = Cookies.get("course");
  let isLoading = false;
  const router = useRouter();
  const institution = localStorage.getItem("institution");

  const getActiveRecallDataFun = async () => {
    isLoading = true;
    try {
      const res = await getAdaptiveLearningData(id, token);
      let data = await res.json();
      setAdaptiveLearningCards(data);
    } catch (error) {
      return error;
    } finally {
      isLoading = false;
    }
  };

  const handleTryNowClick = (val, link) => {
    const now = new Date();
    const expiryDate = new Date(now.getTime() + 10 * 1000);
    console.log("expiryDate", val);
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
      <div className="adaptive-learning-page-cards">
        {adaptiveLearningCards?.length ? (
          adaptiveLearningCards?.map((data, index) => (
            <div className="adaptive-learning-single-card" key={index}>
              <Tooltip
                classes={{ tooltip: "adaptive-learning-tooltip" }}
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
                <div className="adaptive-learning-breadcrumb">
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
              <div className="adaptive-learning-btn-wrapper">
                <button className="adaptive-learning-btn">
                  {data.layer_name}
                </button>
              </div>
              <div className="adaptive-learning-card-header-text">
                {data[`${data.layer}`]?.name}
              </div>

              <div className="adaptive-learning-bottom">
                <div className="adaptive-learning-bottom-right-section">
                  {!data.completed ? (
                    <div className="adaptive-learning-active-text">Active</div>
                  ) : (
                    <div className="adaptive-learning-completed-text">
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
          <div className="empty-data-text">No data found</div>
        )}
      </div>
    </>
  );
};

export default AdaptiveLearningWrapper;
