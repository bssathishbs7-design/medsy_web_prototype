"use client";

import React, { useState } from "react";
import "../styles/scss/components/createdQuestions.scss";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import Image from "next/image";
import toggleIcon from "../../public/assests/svg/dropdownIcon.svg";
import correctAnswerIcon from "../../public/assests/svg/questionCorrectAnswerIcon.svg";

const CreatedQuestions = ({
  data,
  isViewPage = false,
  isAnalyticsPage,
  isSingleUser,
  onClose,
}) => {
  const [expandedQuestions, setExpandedQuestions] = useState([1]);
  const [isShowInfoPopup, setIsShowInfoPopup] = useState(false);
  const [infoClickedIndex, setInfoClickedIndex] = useState({
    sectionIndex: null,
    questionIndex: null,
    subQuestionIndex: null,
    questionId: null,
    isSubQuestion: false,
  });

  const [isShowEditConfiremationPopup, setIsShowEditConfiremationPopup] =
    useState(false);
  const [isShowDeleteConfiremationPopup, setIsShowDeleteConfiremationPopup] =
    useState(false);
  const [
    isShowDeleteSectionConfiremationPopup,
    setIsShowDeleteSectionConfiremationPopup,
  ] = useState(false);
  const [
    isShowSectionEditInticationPopup,
    setIsShowSectionEditInticationPopup,
  ] = useState(false);
  const [editSectionIndex, setEditSectionIndex] = useState(null);
  const [
    isShowEditSectionConfiremationPopup,
    setIsShowEditSectionConfiremationPopup,
  ] = useState(false);

  const [editQuestionData, setEditQuestionData] = useState({
    sectionIndex: "",
    questionId: "",
    questionOptions: [],
  });
  const [deleteItem, setItemToDelete] = useState(null);
  const [deleteSectionItem, setDeleteSectionItem] = useState(null);
  const handleEditCancel = () => {
    setIsShowEditConfiremationPopup(false);
    setEditQuestionData({
      sectionIndex: "",
      questionId: "",
      questionOptions: [],
    });
  };

  const handleSectionDeleteCancel = () => {
    setIsShowDeleteSectionConfiremationPopup(false);
  };

  const handleSectionIndicatorPopupClose = () => {
    setIsShowSectionEditInticationPopup(false);
  };

  const handleSectionEditCancel = () => {
    setIsShowEditSectionConfiremationPopup(false);
    setDeleteSectionItem(null);
  };

  const handleDeleteCancel = () => {
    setIsShowDeleteConfiremationPopup(false);
    setItemToDelete(null);
  };

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const toggleQuestion = (questionId) => {
    if (expandedQuestions.includes(questionId)) {
      setExpandedQuestions(expandedQuestions.filter((id) => id !== questionId));
    } else {
      setExpandedQuestions([...expandedQuestions, questionId]);
    }
  };

  const handleEditSection = (e, index) => {
    setIsShowEditSectionConfiremationPopup(true);
    setEditSectionIndex(index);
  };

  const handleDeleteSection = (e, sectionIndex) => {
    e.preventDefault();
    setIsShowDeleteSectionConfiremationPopup(true);
    setDeleteSectionItem(sectionIndex);
  };

  const handleEditQuestion = (id, options, sectionIndex) => {
    setEditQuestionData({
      sectionIndex,
      questionId: id,
      questionOptions: options,
    });
    setIsShowEditConfiremationPopup(true);
  };

  const handleInfoClick = (
    sectionIndex,
    questionIndex,
    subQuestionIndex = null,
    questionId,
    questionData,
    isSubQuestion = false
  ) => {
    setInfoClickedIndex({
      sectionIndex,
      questionIndex,
      subQuestionIndex,
      questionId,
      isSubQuestion,
    });
    setIsShowInfoPopup(true);
  };

  const handleCloseInfoPopup = () => {
    setIsShowInfoPopup(false);
    setInfoClickedIndex({
      sectionIndex: null,
      questionIndex: null,
      subQuestionIndex: null,
      questionId: null,
      isSubQuestion: false,
    });
  };

  const getCurrentQuestionData = () => {
    if (
      infoClickedIndex.sectionIndex === null ||
      infoClickedIndex.questionIndex === null ||
      !data[infoClickedIndex.sectionIndex]
    )
      return null;

    const section = data[infoClickedIndex.sectionIndex];
    const question = section.questions[infoClickedIndex.questionIndex];

    if (
      infoClickedIndex.isSubQuestion &&
      infoClickedIndex.subQuestionIndex !== null
    ) {
      return (
        question.questionData?.sub_questions?.[
          infoClickedIndex.subQuestionIndex
        ]?.question || null
      );
    } else {
      return question.questionData || null;
    }
  };

  const shouldShowPopupForButton = (
    sectionIndex,
    questionIndex,
    subQuestionIndex = null
  ) => {
    return (
      isShowInfoPopup &&
      infoClickedIndex.sectionIndex === sectionIndex &&
      infoClickedIndex.questionIndex === questionIndex &&
      infoClickedIndex.subQuestionIndex === subQuestionIndex
    );
  };

  const renderQuestionAnswer = (question) => {
    if (!expandedQuestions.includes(question.id)) {
      return null;
    }

    if (
      question.question_type === "mcq" ||
      question.questionData?.question_type === "mcq"
    ) {
      return (
        <div className="question-body">
          <div className="options-grid">
            {question.options?.map((option) => (
              <div
                key={option.id}
                className={`option-box ${option.isCorrect ? "correct" : ""}`}>
                <span className="option-text">
                  ({option.id}) {option.text || "(No text provided)"}
                </span>
                {option.isCorrect && (
                  <div className="check-mark">
                    <Image src={correctAnswerIcon} alt="Correct" />
                  </div>
                )}
              </div>
            ))}
          </div>
          {question?.options?.length > 0 && (
            <div className="answer-explanation-section">
              <div className="answer-explanation-header">
                Answer Key & Explanation :{" "}
                <span className="answer-text">
                  {question?.explanation || "No Answer Provided"}
                </span>
              </div>
              <div className="author-chip">Author : {question.author}</div>
            </div>
          )}
        </div>
      );
    } else if (
      question.question_type === "descriptive" ||
      question.questionData?.question_type === "descriptive"
    ) {
      return (
        <div className="question-body">
          <div className="answer-explanation-section discriptive-explanation-section">
            <div className="answer-explanation-header">
              Answer Key & Explanation :
            </div>
            <div className="descriptive-answer">
              {question.explanation || "No Answer Provided"}
            </div>
            <div className="author-chip">Author : {question.author}</div>
          </div>
        </div>
      );
    }

    return null;
  };

  const filtered = data?.filter(
    (section) => section.sectionTitle && section.sectionTitle.trim() !== ""
  );

  let questionCounter = 0;

  return (
    <div className="created-question">
      {filtered?.map((section, sectionIndex) =>
        section.questions.length > 0 ? (
          <div key={sectionIndex} className="section-wrapper">
            <div className="section-header">
              <span className="section-title">
                {section.sectionTitle || ""}
              </span>
              <div className="section-actions">
                {!isViewPage && (
                  <button
                    className="btn-icon btn-add"
                    onClick={(e) => handleEditSection(e, sectionIndex)}>
                    Add
                  </button>
                )}

                {!isViewPage && (
                  <button
                    className="btn-icon btn-edit"
                    onClick={() =>
                      setIsShowSectionEditInticationPopup(true)
                    }></button>
                )}

                {!isAnalyticsPage && (
                  <div className="section-marks-text">{`Section Total = ${
                    section.sectionMarks || 0
                  } Marks`}</div>
                )}
              </div>
            </div>

            {section.questions.map((question, index) => {
              questionCounter++;
              const questionNumber = questionCounter;

              return (
                <div
                  key={question.id || index}
                  className={`question-card-wrapper ${
                    question.questionData.question_type === "mcq"
                      ? "mcq-card"
                      : "descriptive-card"
                  }`}>
                  <div className="question-card">
                    <div className="question-header">
                      <span className="question-text">
                        <span className="question-number">
                          {questionNumber}.
                        </span>{" "}
                        {question.text || ""}
                      </span>
                      {question?.imageUrl && (
                        <div
                          className="view-image-text"
                          onClick={() =>
                            window.open(question.imageUrl, "_blank")
                          }>
                          View Image
                        </div>
                      )}
                      <div className="question-actions">
                        {question.questionData?.question_type &&
                          !isAnalyticsPage &&
                          question.subQuestions?.length === 0 && (
                            <button
                              className={`btn-toggle ${
                                expandedQuestions.includes(question.id)
                                  ? "expanded"
                                  : ""
                              }`}
                              onClick={() => toggleQuestion(question.id)}>
                              <Image src={toggleIcon} alt="Toggle" />
                            </button>
                          )}

                        <div className="info-button-wrapper"></div>
                        {isAnalyticsPage &&
                        !isSingleUser &&
                        question.questionData.sub_questions.length === 0 ? (
                          <div className="lot-threshold-details">
                            <div className="mcq-threshold-value">
                              {question?.options.length > 0 &&
                              question.questionData.sub_questions.length === 0
                                ? `${Math.round(
                                    question?.analytics?.class_average
                                      ?.student_count *
                                      question?.analytics?.class_average
                                        ?.average_marks
                                  )}/${
                                    question?.analytics?.class_average
                                      ?.student_count
                                  } Corrected`
                                : question.questionData.sub_questions.length ===
                                  0
                                ? `Class Avg : ${question?.analytics?.class_average?.average_marks}/${question?.analytics?.class_average?.max_marks}`
                                : null}
                            </div>
                            {question.questionData.sub_questions.length ===
                              0 && (
                              <div className="lot-value">
                                LoA : {question?.analytics?.attainment?.level}
                              </div>
                            )}
                          </div>
                        ) : isAnalyticsPage &&
                          isSingleUser &&
                          question.questionData.sub_questions.length === 0 ? (
                          <div className="single-user-lot-threshold-details">
                            <div
                              className={`${
                                question?.analytics?.attained
                                  ? "correct-question-text"
                                  : "incorrect-question-text"
                              }`}>
                              {question?.analytics?.attained
                                ? "Correct"
                                : "In Correct"}
                            </div>
                            <div
                              className={`${
                                question?.analytics?.attained
                                  ? "threshold-achieved-text"
                                  : "threshold-not-achieved-text"
                              }`}>
                              {question?.analytics?.attained
                                ? "Threshold Achieved"
                                : "Threshold Not Achieved"}
                            </div>
                          </div>
                        ) : null}
                        {!isViewPage && (
                          <button
                            className="btn-icon btn-edit"
                            onClick={() =>
                              handleEditQuestion(
                                question.id,
                                question.options,
                                sectionIndex
                              )
                            }></button>
                        )}
                      </div>
                    </div>

                    {renderQuestionAnswer(question)}

                    {question.subQuestions?.length > 0 && (
                      <div className="sub-questions-wrapper">
                        {question.subQuestions.map((sub, sIndex) => {
                          const subQuestionNumber = sIndex + 1;
                          return (
                            <div
                              key={sub.id || sIndex}
                              className="question-card sub-q">
                              <div className="question-header">
                                <span className="question-text">
                                  <span className="question-number">
                                    {subQuestionNumber}.
                                  </span>{" "}
                                  {sub.text}
                                </span>
                                {sub?.image_url && (
                                  <div
                                    className="view-image-text"
                                    onClick={() =>
                                      window.open(sub.image_url, "_blank")
                                    }>
                                    View Image
                                  </div>
                                )}
                                <div className="question-actions">
                                  {(sub.question_type ||
                                    sub.questionData?.question_type) &&
                                    !isAnalyticsPage && (
                                      <button
                                        className={`btn-toggle ${
                                          expandedQuestions.includes(sub.id)
                                            ? "expanded"
                                            : ""
                                        }`}
                                        onClick={() => toggleQuestion(sub.id)}>
                                        <Image src={toggleIcon} alt="Toggle" />
                                      </button>
                                    )}

                                  {isAnalyticsPage && !isSingleUser ? (
                                    <div className="lot-threshold-details">
                                      <div className="mcq-threshold-value">
                                        {`Class Avg : ${sub?.analytics?.class_average?.average_marks}/${sub?.analytics?.class_average?.max_marks}`}
                                      </div>
                                      <div className="lot-value">
                                        LoA :{" "}
                                        {sub?.analytics?.attainment?.level}
                                      </div>
                                    </div>
                                  ) : isAnalyticsPage && isSingleUser ? (
                                    <div className="single-user-lot-threshold-details">
                                      <div
                                        className={`${
                                          sub?.analytics?.attained
                                            ? "correct-question-text"
                                            : "incorrect-question-text"
                                        }`}>
                                        {sub?.analytics?.attained
                                          ? "Correct"
                                          : "In Correct"}
                                      </div>
                                      <div
                                        className={`${
                                          sub?.analytics?.attained
                                            ? "threshold-achieved-text"
                                            : "threshold-not-achieved-text"
                                        }`}>
                                        {sub?.analytics?.attained
                                          ? "Threshold Achieved"
                                          : "Threshold Not Achieved"}
                                      </div>
                                    </div>
                                  ) : null}
                                  {!isViewPage && (
                                    <button
                                      className="btn-icon btn-edit"
                                      onClick={() =>
                                        handleEditQuestion(
                                          question.id,
                                          question.options,
                                          sectionIndex
                                        )
                                      }></button>
                                  )}
                                </div>
                              </div>
                              {renderQuestionAnswer(sub)}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : null
      )}

      {isViewPage && !isAnalyticsPage && (
        <div className="close-btn-wrapper">
          <button className="close-btn" onClick={() => onClose?.()}>
            Close
          </button>
        </div>
      )}
    </div>
  );
};

export default CreatedQuestions;
