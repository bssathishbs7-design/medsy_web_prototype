"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
// import { usePathname } from "next/navigation";
import Cookies from "js-cookie";

import expandSection from "../../public/assests/svg/expandSection.svg";
import ShortSection from "../../public/assests/svg/shortSection.svg";
import SuggestionIcon from "../../public/assests/svg/suggestionIcon.svg";
import SaveIcon from "../../public/assests/svg/saveIconSelected.svg";

import "../styles/scss/components/lessonNotesCards.scss";

import SuggestionPopUp from "./suggestionPopUp";
import SaveSuccessPopUp from "../components/saveSuccessPopUp";

// import { getSuggestionData } from "../helper/apicalls/common/lessonNotes";
import saveNotesApi, {
  checkSavedNotesStatus,
} from "../helper/apicalls/common/saveNotes";
import { isTokenValid } from "../commonFunction/commonFunction";

const LessonNotesCard = ({
  data,
  studymode,
  suggestionId,
  currentlayer,
  lessonNotedId,
  suggestionData,
}) => {
  const [expandSec, setexpandSec] = useState([]);
  const [suggClickedName, setsuggClickedName] = useState("");
  const [open, setOpen] = useState(false);
  const [singleSuggestionData, setsingleSuggestionData] = useState([]);
  const [savedNotesStatus, setsavedNotesStatus] = useState([]);
  const [savedValue, setsavedValue] = useState("");
  const [successPopupOpen, setsuccessPopupOpen] = useState(false);
  const token = Cookies.get("token");

  const handleClose = () => setOpen(false);

  const shortenSection = (value) => {
    setexpandSec((prev) => prev.filter((val) => val != value));
  };
  const saveNotes = async (selectedvalue) => {
    const alteredValue =
      selectedvalue != "main_content"
        ? selectedvalue?.substring(0, selectedvalue?.length - 1)
        : selectedvalue;
    setsavedValue(alteredValue);

    try {
      const data = {
        Lesson_note: lessonNotedId && lessonNotedId,
        type: "Snapshot",
      };

      const res = await saveNotesApi(data, alteredValue, token);
      if (res.ok) setsuccessPopupOpen(true);
      getSavedNotesStatus();
    } catch (error) {
      console.log(error);
    }
  };

  const getSavedNotesStatus = async () => {
    if (isTokenValid(token)) {
      try {
        const res = await checkSavedNotesStatus(lessonNotedId, token);
        const data = await res.json();
        setsavedNotesStatus(data);
      } catch (error) {
        console.log(error);
      }
    }
  };

  useEffect(() => {
    lessonNotedId && getSavedNotesStatus();
  }, [lessonNotedId]);

  return (
    <>
      {/* {suggestionData?.length > 0 && ( */}
      <SaveSuccessPopUp
        open={successPopupOpen}
        savedValue={savedValue}
        setopen={setsuccessPopupOpen}
      />
      <SuggestionPopUp
        suggestionId={suggestionId}
        currentlayer={currentlayer}
        open={open}
        setOpen={setOpen}
        suggClickedName={suggClickedName}
        lessonNotedId={lessonNotedId}
        handleClose={handleClose}
        suggestionData={singleSuggestionData}
      />
      {/* )} */}
      {data?.notes?.slice(1).map((val, key) => {
        return (
          <div
            key={key}
            className={
              studymode
                ? "lesson-notes-card d-flex-col gap-8 lesson-notes-card-study-mode"
                : "lesson-notes-card d-flex-col gap-8"
            }>
            <>
              <p className="lesson-notes-card-title">
                {Object.keys(val)[0].toString().replace("_", " ")}
              </p>
              {!Array.isArray(Object.values(val)[0]) ? (
                <p className="lesson-notes-card-content">
                  {Object.values(val)[0]}
                </p>
              ) : (
                Array.isArray(Object.values(val)[0]) &&
                Object.values(val)[0]
                  .slice(0, 2)
                  .map((value, key) => (
                    <p className="lesson-notes-card-content" key={key}>
                      {!Array.isArray(Object.values(value)[0]) &&
                        Object.values(value)[0]}
                    </p>
                  ))
              )}

              {expandSec.includes(key) &&
                Array.isArray(Object.values(val)[0]) &&
                Object.values(val)[0]
                  .slice(2)
                  .map((value, key) => (
                    <p className="lesson-notes-card-content" key={key}>
                      {!Array.isArray(Object.values(value)[0]) &&
                        Object.values(value)[0]}
                    </p>
                  ))}
              {expandSec.includes(key) && (
                <p className="lesson-notes-card-content">
                  {!Array.isArray(Object.values(val)[1])
                    ? Object.values(val)[1]
                    : "Lorem ipsum dolorsit amet consectetur adipisicing elit. Pariatur, ullam corrupti totam accusamus laboriosam aspernatur aperiam assumenda saepe asperiores ipsam beatae adipisci impedit sed excepturi labore ex quisquam ab consequatur"}
                </p>
              )}
            </>

            <div className="lesson-notes-card-buttons">
              {!expandSec.includes(key) ? (
                <div
                  className={
                    studymode
                      ? "lesson-notes-card-button lesson-notes-card-button-study-mode cursor-ptr"
                      : "lesson-notes-card-button cursor-ptr"
                  }
                  onClick={() => setexpandSec([...expandSec, key])}>
                  <Image src={expandSection} width={16} height={16} alt="" />
                  <button>Expand this Section</button>
                </div>
              ) : (
                <div
                  className={
                    studymode
                      ? "lesson-notes-card-button lesson-notes-card-button-study-mode cursor-ptr"
                      : "lesson-notes-card-button cursor-ptr"
                  }>
                  <Image src={ShortSection} width={16} height={16} alt="" />
                  <button onClick={() => shortenSection(key)}>Shorten</button>
                </div>
              )}
              {suggestionData?.length == 3 && (
                <div
                  className={
                    studymode
                      ? "lesson-notes-card-button lesson-notes-card-button-study-mode cursor-ptr"
                      : "lesson-notes-card-button cursor-ptr"
                  }
                  onClick={() => {
                    setsingleSuggestionData(
                      suggestionData && suggestionData[key]
                    );
                    setOpen(true);
                  }}>
                  <Image src={SuggestionIcon} width={16} height={16} alt="" />

                  <button>Suggested Questions</button>
                </div>
              )}
              {savedNotesStatus &&
                !Object.values(savedNotesStatus).slice(3)[key] && (
                  <div
                    className={
                      studymode
                        ? "lesson-notes-card-button cursor-ptr lesson-notes-card-button-study-mode"
                        : "lesson-notes-card-button cursor-ptr"
                    }
                    onClick={() => saveNotes(Object.keys(val)[0])}>
                    <Image src={SaveIcon} width={16} height={16} alt="" />
                    <button>Save</button>
                  </div>
                )}
            </div>
          </div>
        );
      })}
    </>
  );
};

export default LessonNotesCard;
