import dynamic from "next/dynamic";
import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import getPulseData from "../helper/apicalls/common/pulse";
import TimeSpendApi from "../helper/apicalls/common/timeSpend";
import StudyTimeApi from "../helper/apicalls/common/studyTime";
import Cookies from "js-cookie";
import "../styles/scss/components/pulse.scss";
import { isTokenValid } from "../commonFunction/commonFunction";

const Loader = dynamic(() => import("../loading"), { ssr: false });

const Pulse = ({ currentlayer, pulseId }) => {
  const [pulseData, setpulseData] = useState(null);
  const [isLoading, setisLoading] = useState(false);
  const pathname = usePathname();
  const currpath = pathname.split("/").filter((v) => v != "");
  const token = Cookies.get("token");

  const getpulseData = async () => {
    setisLoading(true);
    try {
      const res = await getPulseData(
        currpath[currpath.length - 1],
        currentlayer,
        token
      );
      const data = await res.json();

      setpulseData(data);
    } catch (error) {
      console.log(error);
    } finally {
      setisLoading(false);
    }
  };
  useEffect(() => {
    getpulseData();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      !pulseId[0]?.dependent &&
        TimeSpendApi(
          currpath[currpath?.length - 1],
          currentlayer,
          // pulseId && pulseId[0]?.id,
          token
        );
    }, 120000);

    return () => {
      clearInterval(interval);
    };
  }, []);
  useEffect(() => {
    const studytimefunc = setInterval(() => {
      try {
        isTokenValid(token) && StudyTimeApi(token);
      } catch (err) {
        console.log(err);
      }
    }, 120000);

    return () => {
      clearInterval(studytimefunc);
    };
  }, []);

  return (
    <div className="pulse-main-container ">
      <div className="clinical-thinking-question-container d-flex-col gap-16">
        {pulseData &&
          Object.entries(pulseData?.pulse[0]["Critical-thinking-question"]).map(
            ([category, questions], indx) => (
              <div
                className="clinical-thinking-question-main-container"
                key={indx}>
                <p className="clinical-thinking-question-title">{category}</p>
                {questions.map((value, i) => (
                  <div
                    className="clinical-thinking-question-content-container d-flex-col gap-8"
                    key={i}>
                    <p className="clinical-thinking-question-question-container">
                      {i + 1}. {value?.question}
                    </p>
                    <p className="clinical-thinking-question-answer-container">
                      <span className="side-heading">Answer:</span>{" "}
                      <span className="side-content">{value?.answer}</span>
                    </p>
                    <p className="clinical-thinking-question-application-question-container">
                      <span className="side-heading">Application:</span>{" "}
                      <span className="side-content">{value?.application}</span>
                    </p>
                  </div>
                ))}
              </div>
            )
          )}
      </div>
      {isLoading && <Loader />}
    </div>
  );
};

export default Pulse;
