"use client";

import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import getLongQuestionData from "../helper/apicalls/common/longQuestion";
import "../styles/scss/components/longQuestion.scss";
import TimeSpendApi from "../helper/apicalls/common/timeSpend";
import Cookies from "js-cookie";
import StudyTimeApi from "../helper/apicalls/common/studyTime";
import { isTokenValid } from "../commonFunction/commonFunction";

const Loader = dynamic(() => import("../loading"), { ssr: false });

const LongQuestion = ({ currentlayer, longQuestionId }) => {
  const pathname = usePathname();
  const currpath = pathname.split("/").filter((v) => v != "");
  const [longQuestionData, setlongQuestionData] = useState(null);
  const token = Cookies.get("token");

  const [isLoading, setisLoading] = useState(false);
  const getlongquestionData = async () => {
    setisLoading(true);
    try {
      const res = await getLongQuestionData(
        currpath[currpath.length - 1],
        currentlayer,
        token
      );
      const data = await res.json();

      setlongQuestionData(data);
    } catch (error) {
      console.log(error);
    } finally {
      setisLoading(false);
    }
  };
  useEffect(() => {
    getlongquestionData();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      !longQuestionId[0]?.dependent &&
        TimeSpendApi(
          currpath[currpath?.length - 1],
          currentlayer,
          longQuestionId && longQuestionId[0]?.id,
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
    <div className="long-question-main-container d-flex-col gap-16">
      <div className="long-question-main-title-container">
        <span>Long Question</span>
      </div>
      {longQuestionData?.long_questions?.map((item, indx) => (
        <div className="long-question-container" key={indx}>
          <div className="long-question-main-question-container">
            <span>
              {indx + 1}. {item?.main_question}
            </span>
          </div>

          <div className="long-question-question-answer-container d-flex-col ">
            {item?.questions?.map((val, key) => (
              <div
                className="all-mark-question-answer-container d-flex-col gap-16 "
                key={key}>
                <div className="question-container">
                  {key + 1}. {val?.question}
                </div>
                {typeof val?.answer == "string" ? (
                  <div className="answer-container d-flex-col gap-16">
                    {val?.answer}
                  </div>
                ) : (
                  <div className="answer-container d-flex-col gap-16">
                    {val?.answer?.diagram_to_draw && (
                      <div className="diagram-to-draw-container d-flex ">
                        <div className="diagram-to-draw-title-container capitalize">
                          {Object.keys(val?.answer)[0]
                            .toString()
                            .replaceAll("_", " ")}
                        </div>
                        <span className="diagram-to-draw-content-container">
                          : {val?.answer?.diagram_to_draw}
                        </span>
                      </div>
                    )}

                    {val?.answer?.points &&
                      val?.answer?.points?.map((value, i) => (
                        <div className="points-container" key={i}>
                          {Object.values(value)[0]}
                        </div>
                      ))}
                    {val?.answer?.clinical_consequences &&
                      val?.answer?.clinical_consequences?.map((value, i) => (
                        <div
                          className="clinical-consequences-container"
                          key={i}>
                          {Object.values(value)[0]}
                        </div>
                      ))}
                    {val?.answer?.management_strategies &&
                      val?.answer?.management_strategies?.map((value, i) => (
                        <div
                          className="management-strategies-container"
                          key={i}>
                          {Object.values(value)[0]}
                        </div>
                      ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

      {isLoading && <Loader />}
    </div>
  );
};

export default LongQuestion;
