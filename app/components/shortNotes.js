import React, { useEffect, useState } from "react";
import "../styles/scss/components/shortNotes.scss";
import dynamic from "next/dynamic";
const Loader = dynamic(() => import("../loading"));
import getShortNotesData from "../helper/apicalls/common/shortNotes";
import { usePathname } from "next/navigation";
import TimeSpendApi from "../helper/apicalls/common/timeSpend";
import StudyTimeApi from "../helper/apicalls/common/studyTime";

import Cookies from "js-cookie";
import { isTokenValid } from "../commonFunction/commonFunction";

const ShortNotes = ({ shortNotesValue, currentlayer, shortnotesId }) => {
  const token = Cookies.get("token");

  const pathname = usePathname();
  const currpath = pathname.split("/").filter((v) => v != "");
  const [shortNotesData, setshortNotesData] = useState(null);

  const [isLoading, setisLoading] = useState(false);

  const getshortNotesData = async () => {
    setisLoading(true);
    try {
      const res = await getShortNotesData(
        currpath[currpath.length - 1],
        shortNotesValue,
        currentlayer,
        token
      );
      const data = await res.json();

      setshortNotesData(data);
    } catch (error) {
      console.log(error);
    } finally {
      setisLoading(false);
    }
  };

  useEffect(() => {
    shortNotesValue && getshortNotesData();
  }, [shortNotesValue]);

  useEffect(() => {
    const interval = setInterval(() => {
      !shortnotesId[0]?.dependent &&
        TimeSpendApi(
          currpath[currpath?.length - 1],
          currentlayer,
          // shortnotesId && shortnotesId[0]?.id,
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
    <>
      <div className="short-notes-main-container d-flex-col gap-16">
        <div className="short-notes-main-title">
          Short Notes <span>(</span> {shortNotesValue} <span>)</span>
        </div>
        {shortNotesData?.short_notes?.map((val, key) => {
          return (
            <div className="short-notes-container" key={key}>
              <div className="short-notes-question-container">
                {val?.question}
              </div>
              <div className="short-notes-answer-container">
                <div className="short-notes-answer-key-point-container  d-flex-col gap-16">
                  <div className="short-notes-answer-key-point-title-container">
                    {Object.keys(val?.answer[0]).toString().replace("_", " ")}
                  </div>
                  <div className="short-notes-answer-key-point-content-container ">
                    {val?.answer[0]?.key_point?.replace("_", " ")}
                  </div>
                </div>

                <div className="short-notes-answer-explanation-container d-flex-col gap-16">
                  <div className="short-notes-answer-explanation-title-container">
                    {Object.keys(val?.answer[1])}
                  </div>
                  {val?.answer[1]?.explanation?.map((value, indx) => {
                    return (
                      <div
                        className="short-notes-answer-explanation-content-container"
                        key={indx}>
                        {indx + 1}. {value?.content}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {isLoading && <Loader />}
    </>
  );
};

export default ShortNotes;
