import React, { useEffect, useRef, useState } from "react";
import "../styles/scss/components/previewQuestionPaper.scss";
import { Modal } from "@mui/material";
import CreatedQuestions from "./createdQuestions";
import backScreenIcon from "../../public/assests/svg/backScreenIcon.svg";
import Image from "next/image";
import { getSingleAssessmentData } from "../helper/apicalls/components/assessment";
import Cookies from "js-cookie";
import Loader from "../loading";

const modalStyle = {
  position: "absolute",
  top: "0%",
  left: "0%",
  width: "100%",
  height: "100%",
  bgcolor: "background.paper",
  boxShadow: 24,
  p: 2,
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  alignItems: "center",
  outline: "none",
};

const PreviewQuestionPaper = ({ open, onClose, previewAssessmentId }) => {
  const token = Cookies.get("token");
  const popupRef = useRef(null);
  const [isLoading, setIsLoading] = useState(false);
  const [headerData, setHeaderData] = useState({
    name: "",
    description: "",
    duration: "",
    totalMarks: "00",
    mcqs: "00",
    descriptive: "00",
    total_questions: "00",
    type: "Hybrid(MCQ + Descriptive)",
  });
  const [questionData, setQuestionData] = useState([]);

  function minutesToDuration(totalMinutes) {
    if (!totalMinutes) return "00:00";
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const h = String(hours).padStart(2, "0");
    const m = String(minutes).padStart(2, "0");

    return `${h}:${m}`;
  }

  const getSingleAssessmentDataFunc = async (action) => {
    try {
      setIsLoading(true);
      const res = await getSingleAssessmentData(token, previewAssessmentId);
      setIsLoading(false);
      const transformApiData = (apiData) => {
        const params = new URLSearchParams(location.search);
        const questionId = params.get("questionId");
        const sectionIndexFromUrl = params.get("sectionIndex");

        let editSectionIndex = -1;

        if (sectionIndexFromUrl !== null) {
          editSectionIndex = Number(sectionIndexFromUrl);
        } else if (questionId) {
          apiData.forEach((sec, index) => {
            const found = sec.questions.some(
              (q) => q.question_id?.id == questionId
            );
            if (found) editSectionIndex = index;
          });
        }

        let transformed = apiData
          .filter(
            (section) =>
              section.questions.length > 0 &&
              section.section_name &&
              section.section_name.trim() !== ""
          )
          .map((section, index) => ({
            sectionTitle: section.section_name,
            sectionMarks: section.total_marks,
            isEditing: index === editSectionIndex,
            questions: section.questions.map((q) => {
              const mainQ = q.question_id;

              const optionsArray = mainQ.options
                ? Object.keys(mainQ.options).map((key) => ({
                    id: key,
                    text: mainQ.options[key],
                    isCorrect: mainQ.answer === key,
                    showCheck: false,
                  }))
                : [];

              const subQuestions =
                Array.isArray(mainQ.sub_questions) &&
                mainQ.sub_questions?.length > 0
                  ? mainQ.sub_questions.map((sub) => ({
                      ...sub.question,
                      id: sub.question.id,
                      text: sub.question.question,
                      marks: sub.question.mark,
                      question_type: sub.question.question_type,
                      sequence: sub.sequence,
                      topic: sub.question.layer2,
                      competency: sub.question.layer3,
                      author: sub.question.author,
                      explanation: sub.question.explanation,
                    }))
                  : [];

              return {
                id: mainQ.id,
                text: mainQ.question,
                frameId: `id_Frame_${mainQ.id}`,
                options: optionsArray,
                marks: q.marks,
                subQuestions,
                questionData: mainQ,
                imageUrl: mainQ.image_url,
                author: mainQ.author,
                explanation: mainQ.explanation,
              };
            }),
          }));

        if (action === "create-section" || action === "initial_get") {
          transformed = transformed.map((s) => ({ ...s, isEditing: false }));
          transformed.push({
            sectionTitle: "",
            sectionMarks: "",
            isEditing: true,
            questions: [],
          });

          const newIndex = transformed.length - 1;
          const url = new URL(window.location.href);
          url.searchParams.set("sectionIndex", newIndex);
          url.searchParams.delete("questionId");
          window.history.replaceState({}, "", url.toString());

          return transformed;
        }

        if (editSectionIndex === -1) {
          transformed.push({
            sectionTitle: "",
            sectionMarks: "",
            isEditing: true,
            questions: [],
          });
        }

        return transformed;
      };

      const currentResponse = res?.data?.assessment;
      const transformedData = transformApiData(currentResponse.sections);

      if (transformedData.length > 0) {
        setQuestionData(transformedData);
      }

      setHeaderData((prev) => ({
        ...prev,
        name: currentResponse.name,
        duration: minutesToDuration(currentResponse.duration),
        totalMarks: (currentResponse.total_marks || 0)
          .toString()
          .padStart(2, "0"),
        mcqs: (currentResponse.mcq || 0).toString().padStart(2, "0"),
        descriptive: (currentResponse.descriptive || 0)
          .toString()
          .padStart(2, "0"),
        total_questions: (currentResponse.tot_questions || 0)
          .toString()
          .padStart(2, "0"),
        type:
          currentResponse?.test_type?.toLowerCase() === "mcq"
            ? "MCQ"
            : currentResponse?.test_type?.toLowerCase() === "descriptive"
            ? "Descriptive"
            : "Hybrid(MCQ + Descriptive)",
      }));
    } catch (error) {
      console.log(error);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getSingleAssessmentDataFunc();
  }, []);

  return (
    <>
      {isLoading && <Loader />}
      <Modal
        open={open}
        onClose={onClose}
        ref={popupRef}
        className="question-preview-popup"
        sx={modalStyle}>
        <div className="question-preview-container">
          <div className="back-btn-container">
            <button className="backBtn" onClick={onClose}>
              <Image className="backArrow" src={backScreenIcon} /> Back to the
              Screen
            </button>

            <h1 className="page-title">Preview Question Paper</h1>
          </div>
          <div className="question-preview-header-section">
            <div className="assessment-header">
              <div className="assessment-header-top">
                <h1 className="assessment-name">
                  Assessment Name : {headerData.name}
                </h1>
                {/* <img
                src={closeIcon}
                alt="close"
                className="close-icon"
                onClick={onClose}
                style={{ cursor: "pointer" }}
              /> */}
              </div>

              <div className="assessment-stats">
                <div className="stat-item type-label">
                  <span className="stat-label">
                    Type :{" "}
                    <span className="stat-value stat-warning">
                      {headerData.type}
                    </span>
                  </span>
                </div>
                <div className="stat-item duration-label">
                  <span className="stat-label">
                    Duration :{" "}
                    <span className="stat-value">{headerData.duration}</span>
                  </span>
                </div>
                <div className="stat-item total-mark-label">
                  <span className="stat-label">
                    Total Marks :{" "}
                    <span className="stat-value">{headerData.totalMarks}</span>
                  </span>
                </div>
                {(headerData.type === "Hybrid(MCQ + Descriptive)" ||
                  headerData.type === "MCQ") && (
                  <div className="stat-item mcq-label">
                    <span className="stat-label">
                      MCQ :{" "}
                      <span className="stat-value">{headerData.mcqs}</span>
                    </span>
                  </div>
                )}
                {(headerData.type === "Hybrid(MCQ + Descriptive)" ||
                  headerData.type === "Descriptive") && (
                  <div className="stat-item descriptive-label">
                    <span className="stat-label">
                      Descriptive :{" "}
                      <span className="stat-value">
                        {headerData.descriptive}
                      </span>
                    </span>
                  </div>
                )}
                <div className="stat-item total-question-label">
                  <span className="stat-label">
                    Total Question :{" "}
                    <span className="stat-value">
                      {headerData.total_questions}
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div className="question-preview-body">
            <CreatedQuestions
              data={questionData}
              headerText={"Preview Question Paper"}
              isViewPage={true}
              onClose={onClose}
            />
          </div>
        </div>
      </Modal>
    </>
  );
};

export default PreviewQuestionPaper;
