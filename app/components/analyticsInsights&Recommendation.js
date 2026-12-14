"use client";
import { React, useState, useRef, useEffect } from "react";
import "../styles/scss/components/analyticsInsightsAndRecommendation.scss";
import Link from "next/link";
import Image from "next/image";
import goToLocationIcon from "../../public/assests/svg/goToLocationIcon.svg";
import Tooltip from "@mui/material/Tooltip";
import Cookies from "js-cookie";
import { usePathname } from "next/navigation";

const InsightsAndRecommendations = () => {
  const data = [
    { id: 1, value: "subtopic 1" },
    { id: 2, value: "subtopic 2 " },
    { id: 3, value: "subtopic 3" },
  ];
  const weakAreaData = [
    { id: 1, value: "topic 1" },
    { id: 2, value: "topic 2" },
    { id: 3, value: "topic 3" },
  ];
  const path = usePathname();
  const cookieCourse = Cookies.get("course");
  const pathnames = path?.split("/").filter((val) => val != "");
  const institution = localStorage?.getItem("institution");
  const url = `/${institution}/learn/${
    cookieCourse ? cookieCourse : pathnames[2]
  }`;

  const checkOverflow = (element) => {
    return element.scrollWidth > element.clientWidth;
  };

  const OverflownText = ({ text }) => {
    const textRef = useRef(null);
    const [isOverflown, setIsOverflown] = useState(false);

    useEffect(() => {
      if (textRef.current) {
        setIsOverflown(checkOverflow(textRef.current));
      }
    }, [text]);

    const content = (
      <p className="insights-lowest-performance-card-para" ref={textRef}>
        {text}
      </p>
    );
    return isOverflown ? (
      <Tooltip title={text} placement="bottom-start">
        {content}
      </Tooltip>
    ) : (
      content
    );
  };

  return (
    <div className="insights-main-wrapper d-flex-col">
      <div className="analytics-page-insights-heading-name-wrapper">
        <p className="learning-progress-para">Insights & Recommendation</p>
        <div className="go-to-learn-container d-flex gap-8">
          <Link href={url} className="go-to-learn-link">
            Go to Learn
          </Link>
          <Image src={goToLocationIcon} alt="alt" width={16} height={16} />
        </div>
      </div>
      <div className=" insights-performance-weak-main-wrapper d-flex gap-16">
        <div className="insights-lowest-performance-wrapper">
          <p className="insights-lowest-performance-para">
            Top 3 Lowest Performance MCQs/Test Series
          </p>
          <div className="insights-lowest-performance-cards-main-wrapper">
            {data.map((item) => (
              <Link href={url}>
                <div className="insights-lowest-performance-card" key={item.id}>
                  <OverflownText text={item.value} />
                  <div className="go-to-learn-container d-flex gap-8">
                    <div className="go-to-learn-link">Learn</div>
                    <Image
                      src={goToLocationIcon}
                      alt="alt"
                      width={16}
                      height={16}
                    />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
        <div className="insights-weak-areas-wrapper">
          <p className="insights-lowest-performance-para">
            Top 3 Weak Areas (topics-wise)
          </p>
          <div className="insights-lowest-performance-cards-main-wrapper">
            {weakAreaData.map((item) => {
              return (
                <Link href={url}>
                  <div
                    className="insights-lowest-performance-card"
                    key={item.id}>
                    <p className="insights-lowest-performance-card-para">
                      {item.value}
                    </p>
                    <div className="go-to-learn-container d-flex gap-8">
                      <div className="go-to-learn-link">Learn</div>
                      <Image
                        src={goToLocationIcon}
                        alt="alt"
                        width={16}
                        height={16}
                      />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
export default InsightsAndRecommendations;
