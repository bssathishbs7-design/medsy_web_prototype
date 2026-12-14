"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import "../../styles/scss/doapStudentImage.scss";
import DoapSubmitPopup from "./DoapSubmitPopup";
import Cookies from "js-cookie";
import DoapSubmitSuccessPopup from "./DoapSubmitSuccessPopup";
import SkillAssessmentPopup from "./skillassessmentpopup";
import ScaffoldedQuestion from "./scaffoldedquestion";
import {
  getDoapActivityQuestionsByActivityId,
  submitActivityexam,
} from "../../helper/apicalls/components/doap";
import {
  computeStudentActivityTotalMarks,
  formatMaxMarkDisplay,
} from "./doapMarksUtils";
import {
  COGNITIVE_DOMAIN_KEYS,
  AFFECTIVE_DOMAIN_KEYS,
  PSYCHOMOTOR_DOMAIN_KEYS,
  resolveDomainTag,
} from "./doapDomainTags";
import { isActivityCertEligible } from "./doapCertEligible";
import dynamic from "next/dynamic";

const Loader = dynamic(() => import("../../../app/loading.js"));

const toQuestionHtml = (text) => {
  if (text === null || text === undefined) return "No question text available";
  const raw = String(text).trim();
  if (!raw) return "No question text available";
  const hasHtml = /<[^>]+>/.test(raw);
  return hasHtml ? raw : raw.replace(/\n/g, "<br />");
};

const getOptionLabel = (index) => {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  if (index < alphabet.length) return alphabet[index];
  const first = Math.floor(index / alphabet.length) - 1;
  const second = index % alphabet.length;
  return `${alphabet[first]}${alphabet[second]}`;
};

const DoapImageActivity = ({ onBack, activity }) => {
  const router = useRouter();
  const [answers, setAnswers] = useState({});
  const [openSubmitPopup, setOpenSubmitPopup] = useState(false);
  const [openSuccessPopup, setOpenSuccessPopup] = useState(false);
  const [openRulesPopup, setOpenRulesPopup] = useState(false);
  const [activityData, setActivityData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showScaffolded, setShowScaffolded] = useState(false);
  const [scaffoldedAnswers, setScaffoldedAnswers] = useState({});
  const [selectedImage, setSelectedImage] = useState(null);
  const [countdown, setCountdown] = useState(3);
  const timerRef = useRef(null);
  const isSubmittedRef = useRef(false);
  const autoSaveSentRef = useRef(false);
  const tabSwitchAutoSubmitRef = useRef(false);
  const tabSwitchMessageShownRef = useRef(false);

  const token = Cookies.get("token");

  // Get activityId from URL params
  const queryParams =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search)
      : null;
  const activityId = queryParams?.get("activityId");

  console.log(activityId, "Activity ID from URL");

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  const getActivityquestionApi = async () => {
    if (!activityId) {
      setError("No activity ID found");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await getDoapActivityQuestionsByActivityId(
        activityId,
        token
      );
      console.log("API Response:", response);

      let data = await response.json();
      console.log(data, "data");

      // Handle the API response based on your actual data structure
      if (data?.data) {
        setActivityData(data.data);
      } else if (data) {
        setActivityData(data);
      } else {
        setError("No data received from API");
      }

      setLoading(false);
    } catch (error) {
      console.error("Error fetching activity questions:", error);
      setError(error.message || "Failed to load activity details");
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activityId) {
      getActivityquestionApi();
    }
  }, [activityId]);

  useEffect(() => {
    if (!activityData?.questions?.length) return;
    setCurrentQuestionIndex(0);
    setAnswers({});
    setScaffoldedAnswers({});
    setShowScaffolded(false);
  }, [activityData?.activity_id, activityData?.questions?.length]);

  const buildAnswersPayload = () => {
    const formAnswers = (activityData?.questions || []).map((_, i) => answers[i] || "");
    const scaffoldedQs = activityData?.scaffolded_questions || activityData?.scaffoldedQuestions || [];
    const scaffoldedArr = scaffoldedQs.map((_, i) => scaffoldedAnswers[i] || "");
    return [...formAnswers, ...scaffoldedArr];
  };

  const autoSaveAttempt = async () => {
    if (autoSaveSentRef.current) return;
    if (!activityId || !token) return;
    if (!activityData?.questions?.length) return;
    if (openSuccessPopup) return;

    autoSaveSentRef.current = true;
    try {
      await submitActivityexam(token, {
        assignment_id: activityId,
        answers: buildAnswersPayload(),
      });
    } catch (_) {}
  };

  useEffect(() => {
    if (typeof window === "undefined") return;

    window.history.pushState(null, "", window.location.href);

    const handlePageHide = () => autoSaveAttempt();

    const handleBeforeUnload = (e) => {
      if (openSuccessPopup || isSubmittedRef.current) return;
      e.preventDefault();
      e.returnValue = "";
    };

    const handlePopState = () => {
      if (openSuccessPopup || isSubmittedRef.current) return;
      const okToLeave = window.confirm(
        "You have an active assessment. Leaving now will auto-submit your current answers. Do you want to continue?"
      );
      if (!okToLeave) {
        window.history.pushState(null, "", window.location.href);
        return;
      }
      window.history.pushState(null, "", window.location.href);
      autoSaveAttempt();
      const institution = localStorage.getItem("institution");
      router.push(`/${institution}/doapstudent?t=${Date.now()}`);
    };

    const handleVisibilityChange = async () => {
      if (openSuccessPopup) return;

      if (document.visibilityState === "hidden") {
        if (isSubmittedRef.current || tabSwitchAutoSubmitRef.current) return;
        tabSwitchAutoSubmitRef.current = true;
        await autoSaveAttempt();
        isSubmittedRef.current = true;
        return;
      }

      if (
        document.visibilityState === "visible" &&
        tabSwitchAutoSubmitRef.current &&
        !tabSwitchMessageShownRef.current
      ) {
        tabSwitchMessageShownRef.current = true;
        alert("You switched tabs. This test was automatically submitted.");
        const institution = localStorage.getItem("institution");
        router.push(`/${institution}/doapstudent?t=${Date.now()}`);
      }
    };

    window.addEventListener("pagehide", handlePageHide);
    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("popstate", handlePopState);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      window.removeEventListener("pagehide", handlePageHide);
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("popstate", handlePopState);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [activityId, token, activityData?.questions?.length, answers, openSuccessPopup]);

  const handleAnswerChange = (index, value) => {
    setAnswers((prev) => ({ ...prev, [index]: value }));
  };

  const normalizeQuestionType = (question) => {
    const raw =
      question?.question_type ??
      question?.questionType ??
      question?.type ??
      question?.format ??
      "";

    if (typeof raw === "number") {
      // Common numeric mappings from APIs
      // 1: MCQ, 2: True/False, 3: Fillups, 4: Descriptive
      if (raw === 1) return "mcq";
      if (raw === 2) return "trueorfalse";
      if (raw === 3) return "fillups";
      if (raw === 4) return "descriptive";
    }

    return String(raw).toLowerCase().trim();
  };

  const getOptions = (question) => {
    const options = question?.options ?? question?.choices ?? question?.answers;
    if (Array.isArray(options)) return options;
    return null;
  };

  const looksLikeTrueFalseOptions = (options) => {
    if (!Array.isArray(options) || options.length !== 2) return false;
    const labels = options
      .map((opt) =>
        String(opt?.label ?? opt?.text ?? opt?.option ?? opt?.value ?? opt).toLowerCase().trim()
      )
      .sort();
    return labels[0] === "false" && labels[1] === "true";
  };

  const getQuestionTypeLabel = (question) => {
    const type = normalizeQuestionType(question);
    const options = getOptions(question);

    if (type.includes("true") || type.includes("false") || type.includes("tof")) {
      return "True or False";
    }
    if (type.includes("fill")) {
      return "Fill In The Blanks";
    }
    if (type.includes("desc") || type.includes("long") || type.includes("essay")) {
      return "Descriptive Question";
    }
    if (type.includes("mcq") || type.includes("multiple")) {
      return "MCQ (Multiple Choice Question)";
    }

    // Heuristic fallback when API doesn't provide a type
    if (looksLikeTrueFalseOptions(options)) return "True or False";
    if (Array.isArray(options) && options.length) return "MCQ (Multiple Choice Question)";

    return "Skill Question";
  };

  const isAnswerFilled = (value) => {
    if (value === 0) return true;
    if (value === null || value === undefined) return false;
    if (typeof value === "string") return value.trim() !== "";
    return true;
  };

  const handleConfirmSubmit = async () => {
    try {
      setSubmitting(true);

      const payload = {
        assignment_id: activityId,
        answers: buildAnswersPayload(),
      };

      const response = await submitActivityexam(token, payload);

      isSubmittedRef.current = true;
      setSubmitting(false);
      setOpenSubmitPopup(false);

      // Reset countdown and open success popup
      setCountdown(3);
      setOpenSuccessPopup(true);

      // Start auto-close timer
      startAutoCloseTimer();
    } catch (error) {
      console.error("Error submitting answers:", error);
      setSubmitting(false);
      setOpenSubmitPopup(false);
      // You might want to show an error message here
      alert(error.message || "Failed to submit answers. Please try again.");
    }
  };

  const startAutoCloseTimer = () => {
    // Clear any existing timer
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    // Start new countdown timer
    timerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          // Time's up - close popup and navigate
          clearInterval(timerRef.current);
          handleSuccessClose();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSuccessClose = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    // Hard navigation bypasses all JS popstate/beforeunload guards reliably
    if (typeof window !== "undefined") {
      window.location.href = `${window.location.pathname}?t=${Date.now()}`;
    }
  };

  const handleManualClose = () => {
    handleSuccessClose();
  };

  const handleImageClick = (imageUrl) => {
    setSelectedImage(imageUrl);
    // Prevent body scrolling when popup is open
    document.body.style.overflow = "hidden";
  };

  const handleCloseImagePopup = () => {
    setSelectedImage(null);
    // Restore body scrolling
    document.body.style.overflow = "unset";
  };

  const handleBackgroundClick = (e) => {
    // Close popup when clicking on the background overlay
    if (e.target === e.currentTarget) {
      handleCloseImagePopup();
    }
  };

  // Handle escape key press
  useEffect(() => {
    const handleEscKey = (e) => {
      if (e.key === "Escape" && selectedImage) {
        handleCloseImagePopup();
      }
    };

    window.addEventListener("keydown", handleEscKey);

    return () => {
      window.removeEventListener("keydown", handleEscKey);
      // Ensure body overflow is restored when component unmounts
      document.body.style.overflow = "unset";
    };
  }, [selectedImage]);

  const questions = activityData?.questions || [];
  const scaffoldedQuestions =
    activityData?.scaffolded_questions ||
    activityData?.scaffoldedQuestions ||
    [];
  const stripHtml = (str) =>
    str ? String(str).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() : str;

  const normalizeScaffoldedItem = (item) => {
    if (!item || typeof item !== "object") return item;
    const text = stripHtml(item.text || item.question_text || item.questionText || "");
    const markValue =
      item.marks ?? item.mark ?? item.max_mark ?? item.maxMark ?? item.max_marks ?? item.maxMarks ?? null;
    const optionsObj = item.options;
    const optionsArray = Array.isArray(optionsObj)
      ? optionsObj
      : optionsObj && typeof optionsObj === "object"
        ? Object.entries(optionsObj).map(([key, value]) => ({
            id: String(key),
            value: String(key),
            label: String(value),
          }))
        : null;
    return {
      ...item,
      text,
      question_type: item.question_type || item.questionType,
      options: optionsArray,
      marks: markValue,
      max_mark: markValue,
    };
  };
  const effectiveScaffoldedQuestions =
    Array.isArray(scaffoldedQuestions) && scaffoldedQuestions.length > 0
      ? scaffoldedQuestions.map(normalizeScaffoldedItem)
      : [];
  const hasScaffoldedSection = effectiveScaffoldedQuestions.length > 0;
  const currentQuestion = showScaffolded
    ? effectiveScaffoldedQuestions[currentQuestionIndex]
    : questions[currentQuestionIndex];
  const currentScaffoldedAnswer = scaffoldedAnswers[currentQuestionIndex];
  const isCurrentScaffoldedAnswered = isAnswerFilled(currentScaffoldedAnswer);
  const scaffoldedTotal = effectiveScaffoldedQuestions.length;

  const allQuestionsAnswered = questions.length
    ? questions.every((_, index) => isAnswerFilled(answers[index]))
    : false;

  const getSubmitButtonClass = () => {
    if (submitting) return "submitting";
    if (!showScaffolded) {
      if (!allQuestionsAnswered) return "disabled";
      return "enabled";
    }
    if (currentQuestionIndex < scaffoldedTotal - 1) {
      if (!isCurrentScaffoldedAnswered) return "disabled";
      return "enabled";
    }
    if (!isCurrentScaffoldedAnswered) return "disabled";
    return "enabled";
  };

  const openScaffoldedView = () => {
    if (!allQuestionsAnswered || submitting) return;
    if (!hasScaffoldedSection) {
      setOpenSubmitPopup(true);
      return;
    }
    setCurrentQuestionIndex(0);
    setScaffoldedAnswers({});
    setShowScaffolded(true);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleNextOrSubmit = () => {
    if (submitting) return;
    if (currentQuestionIndex < scaffoldedTotal - 1) {
      if (!isCurrentScaffoldedAnswered) return;
      setCurrentQuestionIndex((prev) =>
        Math.min(prev + 1, scaffoldedTotal - 1)
      );
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }

    if (!isCurrentScaffoldedAnswered) return;
    setOpenSubmitPopup(true);
  };

  const handlePrevious = () => {
    if (submitting) return;
    setCurrentQuestionIndex((prev) => Math.max(prev - 1, 0));
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (loading) {
    return (
      <div className="doap-activity-detail doap-image-activity">
        <Loader />
      </div>
    );
  }

  if (error || !activityData) {
    return (
      <div className="doap-activity-detail doap-image-activity">
        <div className="doap-detail-header">
          <div className="doap-detail-header-left">
            <h2>Error Loading Activity</h2>
          </div>
        </div>
        <div className="doap-error-container">
          <p className="doap-error-message">
            {error || "Failed to load activity details"}
          </p>
          <button type="button" onClick={onBack} className="doap-retry-button">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  /** Sum of each question's max marks (+ scaffolded if any), not API average/total_marks. */
  const totalMarks = computeStudentActivityTotalMarks(activityData);

  const isCertified = isActivityCertEligible(activityData, activity);
  const headerTitle = activityData?.activity_name || "Image Activity";
  const activityTypeLabel = activityData?.activity_type || "Image";
  const activityTypeClass = String(activityTypeLabel)
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-");

  return (
    <div className="doap-activity-detail doap-image-activity">
      <div className="doap-detail-header">
        <div className="doap-detail-header-left">
          <h2 className="styled-header-tooltip" data-tooltip={headerTitle}>
            <span>{headerTitle}</span>
          </h2>

          <span
            className={`doap-activity-type-pill doap-activity-type-pill--${activityTypeClass}`}
          >
            {activityTypeLabel}
          </span>
        </div>

        <div className="doap-detail-header-right">
          {isCertified && (
            <span className="doap-certified">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M9.2 12.9L7.3 11a1 1 0 00-1.4 1.4l2.6 2.6a1 1 0 001.4 0l8-8a1 1 0 10-1.4-1.4l-7.3 7.3z"
                  fill="#16A34A"
                />
                <path
                  d="M12 2l2.4 1.4 2.7.3 1.3 2.4 2.1 1.8-.6 2.7.6 2.7-2.1 1.8-1.3 2.4-2.7.3L12 22l-2.4-1.4-2.7-.3-1.3-2.4-2.1-1.8.6-2.7-.6-2.7L5.6 6.1l1.3-2.4 2.7-.3L12 2z"
                  stroke="#16A34A"
                  strokeWidth="1.5"
                />
              </svg>
              Certified
            </span>
          )}

          <span className="doap-total-marks">Total Marks : {totalMarks}</span>

          <button
            type="button"
            className="doap-rules-button"
            onClick={() => setOpenRulesPopup(true)}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M12 2l10 10-10 10L2 12 12 2z"
                fill="#D97706"
                opacity="0.15"
              />
              <path
                d="M12 7v6"
                stroke="#D97706"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M12 17h.01"
                stroke="#D97706"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
            Skill Assessment Rules
          </button>
        </div>
      </div>

      <div className="doap-detail-body">
        {!showScaffolded && activityData.main_description && (
          <div
            className="doap-detail-main-question"
            dangerouslySetInnerHTML={{
              __html: toQuestionHtml(activityData.main_description),
            }}
          />
        )}

        {showScaffolded && (
          <div className="doap-scaffolded-important">
            <div className="doap-scaffolded-important-inner">
              <span className="doap-scaffolded-icon" aria-hidden="true">
              <Image
                  src="/assests/svg/warning.svg"
                  alt="rules icon"
                  width={16}
                  height={16}
                  className="rules-icon"
                />
              </span>
              <p>
                <b>Important :</b> This section uses scaffolded questioning. You
                must answer each sub-question completely before the next one is
                unlocked. Your progress is saved as you go, but you cannot skip
                ahead.
              </p>
            </div>
          </div>
        )}

        {/* Images Section */}
        {!showScaffolded &&
          (activityData.images && activityData.images.length > 0 ? (
            <div className="doap-detail-image-strip">
              {activityData.images.map((imageUrl, index) => (
                <div
                  key={`${imageUrl}-${index}`}
                  className="doap-detail-image-item"
                >
                  <span className="doap-image-option-label">
                    {getOptionLabel(index)}
                  </span>
                  <div
                    className="doap-detail-image-card"
                    onClick={() => handleImageClick(imageUrl)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        handleImageClick(imageUrl);
                      }
                    }}
                  >
                    <img
                      src={imageUrl}
                      alt={`Activity image ${index + 1}`}
                      className="doap-activity-image"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "/assests/png/fallback-image.png";
                      }}
                    />
                    <div className="image-overlay"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="doap-no-images">
              <p>No images available for this activity</p>
            </div>
          ))}

        {/* Questions Section */}
        <div className="doap-detail-question-list">
          {activityData.questions && activityData.questions.length > 0 ? (
            showScaffolded ? (
              <ScaffoldedQuestion
                question={currentQuestion}
                index={currentQuestionIndex}
                value={currentScaffoldedAnswer}
                onChange={(val) => {
                  setScaffoldedAnswers((prev) => ({
                    ...prev,
                    [currentQuestionIndex]: val,
                  }));
                }}
                disabled={submitting}
              />
            ) : (
              activityData.questions.map((question, index) => (
                <div
                  className="doap-detail-question-card"
                  key={`${question.text || index}-${index}`}
                >
                  <div className="doap-detail-question-meta">
                    <div className="doap-detail-question-tags">
                      <span className="doap-domain-tag">
                        Cognitive :{" "}
                        {resolveDomainTag(question, COGNITIVE_DOMAIN_KEYS)}
                      </span>
                      <span className="doap-domain-tag">
                        Affective :{" "}
                        {resolveDomainTag(question, AFFECTIVE_DOMAIN_KEYS)}
                      </span>
                      <span className="doap-domain-tag">
                        Psychomotor :{" "}
                        {resolveDomainTag(question, PSYCHOMOTOR_DOMAIN_KEYS)}
                      </span>
                    </div>
                    <span className="doap-max-mark">
                      Max Mark : {formatMaxMarkDisplay(question)}
                    </span>
                  </div>
                  <div className="doap-detail-question-title">
                    <span className="doap-question-text-number">{index + 1}.</span>
                    <div
                      className="doap-question-text-content"
                      dangerouslySetInnerHTML={{
                        __html: toQuestionHtml(question?.text),
                      }}
                    />
                  </div>
                  <textarea
                    placeholder="Enter your answer here..."
                    value={answers[index] || ""}
                    onChange={(e) => handleAnswerChange(index, e.target.value)}
                    className="doap-answer-input"
                    disabled={submitting}
                    rows={3}
                  />
                </div>
              ))
            )
          ) : (
            <div className="doap-no-questions">
              <p>No questions available for this activity</p>
            </div>
          )}
        </div>
      </div>

      {activityData.questions && activityData.questions.length > 0 && (
        <div className="doap-detail-footer">
          <div className="doap-skill-question-count">
            No. of Scaffolded Question :{" "}
            {showScaffolded ? scaffoldedTotal : activityData.questions.length}
          </div>
          <div className="doap-footer-actions">
            {showScaffolded && (
              <button
                type="button"
                className="prev-button"
                onClick={handlePrevious}
                disabled={submitting || currentQuestionIndex === 0}
              >
                Previous
              </button>
            )}
            <button
              type="button"
              onClick={showScaffolded ? handleNextOrSubmit : openScaffoldedView}
              disabled={
                submitting ||
                (showScaffolded
                  ? !isCurrentScaffoldedAnswered
                  : !allQuestionsAnswered)
              }
              className={`submit-button ${getSubmitButtonClass()}`}
            >
              {submitting
                ? "Submitting..."
                : showScaffolded
                  ? currentQuestionIndex < scaffoldedTotal - 1
                    ? "Next"
                    : "Submit Skill Assessment"
                  : hasScaffoldedSection
                    ? "Continue to scaffolded questions"
                    : "Submit Skill Assessment"}
            </button>
          </div>
          {/* Removed the validation message as per interpretation activity style */}
        </div>
      )}

      {/* Image Popup Modal */}
      {selectedImage && (
        <div
          className="image-popup-overlay"
          onClick={handleBackgroundClick}
          role="dialog"
          aria-modal="true"
          aria-label="Image preview"
        >
          <div className="image-popup-container">
            <button
              className="image-popup-close"
              onClick={handleCloseImagePopup}
              aria-label="Close image"
            >
              ×
            </button>
            <img
              src={selectedImage}
              alt="Enlarged view"
              className="image-popup-content"
              onClick={(e) => e.stopPropagation()} // Prevent closing when clicking on image
            />
          </div>
        </div>
      )}

      <DoapSubmitPopup
        open={openSubmitPopup}
        onCancel={() => setOpenSubmitPopup(false)}
        onConfirm={handleConfirmSubmit}
        activityName={activityData.activity_name}
        submitting={submitting}
      />

      <DoapSubmitSuccessPopup
        open={openSuccessPopup}
        onClose={handleManualClose}
        countdown={countdown}
      />

      <SkillAssessmentPopup
        open={openRulesPopup}
        onClose={() => setOpenRulesPopup(false)}
        variant="rulesOnly"
      />
    </div>
  );
};

export default DoapImageActivity;
