"use client";

import React, { useEffect, useRef, useState } from "react";
import "../styles/scss/components/lessonNotes.scss";

import LessonNotesCard from "./lessonNotesCards";
import GetImagesComponent from "./getImages";
import FillInTheBlanksComponent from "./fillInTheBlanks";
import ConversationalAnalysis from "./conversationalAnalysis";
import SingleMcq from "./SingleMcq";
import GetVideos from "./getVideos";
import LessonNotesChat from "../components/lessonNotesChatConversation";

import {
  getLessonNotesData,
  getSuggestionData,
} from "../helper/apicalls/common/lessonNotes";
import Tooltip from "@mui/material/Tooltip";
import Cookies from "js-cookie";
import Loader from "../loading";
import { usePathname } from "next/navigation";

const LessonNotes = ({
  studymode,
  conversationalId,
  fillupsId,
  currentlayer,
  singleMcqId,
  getImagesId,
  getVideosId,
  suggestionId,
  setlessonNotedId,
  lessonNotedId,
  chatId,
  setchatData,
  chatData,
  isChatLoading,
}) => {
  const [isLoading, setisLoading] = useState(false);
  const [lessonNotesData, setlessonNotesData] = useState(null);
  const pathname = usePathname();
  const currpath = pathname.split("/").filter((v) => v != "");
  const [suggestionData, setsuggestionData] = useState([]);
  const [isOverflow, setisOverflow] = useState(false);
  const elementRef = useRef();
  const containerRef = useRef();
  const token = Cookies.get("token");
  const getLessonNotesdata = async (layer) => {
    setisLoading(true);
    try {
      const res = await getLessonNotesData(layer, currentlayer, token);
      const data = await res.json();
      if (data) {
        setlessonNotesData(data);
        setlessonNotedId(data && data?.id);
      }
    } catch (error) {
      return error;
    } finally {
      setisLoading(false);
    }
  };
  const getsuggestionData = async (key, layer, componentId, value) => {
    try {
      const data = {
        Lesson_note: lessonNotedId && lessonNotedId,
        content: value,
      };
      const res = await getSuggestionData(key, layer, componentId, data, token);
      const resData = await res.json();
      return resData;
    } catch (error) {
      console.log(error);
    }
  };
  const getAllSuggestionDatas = async () => {
    try {
      const [introSuggestionData, mainSuggestionData, summarySuggesrtionData] =
        await Promise.all([
          getsuggestionData(
            currpath && currpath[currpath?.length - 1],
            currentlayer,
            suggestionId[0]?.id,
            "introduction",
            token
          ),
          getsuggestionData(
            currpath && currpath[currpath?.length - 1],
            currentlayer,
            suggestionId[0]?.id,
            "main_content",
            token
          ),
          getsuggestionData(
            currpath && currpath[currpath?.length - 1],
            currentlayer,
            suggestionId[0]?.id,
            "summary",
            token
          ),
        ]);

      if (introSuggestionData && mainSuggestionData && summarySuggesrtionData) {
        setsuggestionData((prev) => [
          ...prev,
          introSuggestionData,
          mainSuggestionData,
          summarySuggesrtionData,
        ]);
      }
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    suggestionId && lessonNotedId && getAllSuggestionDatas();
  }, [suggestionId, lessonNotedId]);

  useEffect(() => {
    getLessonNotesdata(currpath[currpath?.length - 1]);
  }, []);
  const checkOverflow = () => {
    if (elementRef.current) {
      setisOverflow(
        elementRef.current.scrollHeight > elementRef.current.clientHeight
      );
    }
  };
  useEffect(() => {
    checkOverflow();
  }, [elementRef.current, currpath]);

  useEffect(() => {
    containerRef.current.scrollTo({
      top: containerRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [chatData]);

  return (
    <>
      <div
        className={
          studymode
            ? "lesson-notes-container  d-flex-col-gap lesson-notes-contioner-study-mode"
            : "lesson-notes-container d-flex-col-gap"
        }>
        <div
          className={
            studymode
              ? "lesson-notes-header lesson-notes-header-study-mode cursor-ptr"
              : "lesson-notes-header cursor-ptr"
          }>
          <Tooltip
            title={
              isOverflow &&
              lessonNotesData?.notes &&
              lessonNotesData?.notes[0]?.learn
            }>
            <p className="lesson-notes-seo-content" ref={elementRef}>
              {lessonNotesData?.notes && lessonNotesData?.notes[0]?.learn}
            </p>
          </Tooltip>
        </div>

        <div
          className={
            studymode
              ? "lesson-notes-cards-container d-flex-gap-col lesson-notes-cards-container-study-mode"
              : "lesson-notes-cards-container d-flex-gap-col"
          }
          ref={containerRef}>
          <LessonNotesCard
            data={lessonNotesData}
            studymode={studymode}
            suggestionId={suggestionId}
            currentlayer={currentlayer}
            lessonNotedId={lessonNotedId}
            suggestionData={suggestionData}
          />
          <GetImagesComponent
            currentlayer={currentlayer}
            getImagesId={getImagesId}
          />
          <GetVideos currentlayer={currentlayer} getVideosId={getVideosId} />
          <FillInTheBlanksComponent
            fillupsId={fillupsId}
            currentlayer={currentlayer}
          />
          <SingleMcq currentlayer={currentlayer} singleMcqId={singleMcqId} />
          <ConversationalAnalysis conversationalId={conversationalId} />
          {/* {chatData?.length > 0 && (
            <LessonNotesChat
              chatData={chatData}
              isChatLoading={isChatLoading}
            />
          )} */}
        </div>
      </div>
      {isLoading && <Loader />}
    </>
  );
};

export default LessonNotes;
