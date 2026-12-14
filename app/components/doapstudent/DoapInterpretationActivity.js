
import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import "../../styles/scss/doapStudentInterpretation.scss";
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

const DoapInterpretationActivity = ({ onBack, activity }) => {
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

  console.log(activityId, "Interpretation Activity ID from URL");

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
      let response = await getDoapActivityQuestionsByActivityId(
        activityId,
        token
      );
      console.log("Interpretation API Response:", response);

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
    } catch (_) {
      // best-effort autosave; ignore errors on unload/back
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Trap browser back and show a confirmation prompt.
    // For tab close/refresh, browsers show a generic confirmation dialog.
    window.history.pushState(null, "", window.location.href);

    const handlePageHide = () => autoSaveAttempt();

    const handleBeforeUnload = (e) => {
      if (openSuccessPopup || isSubmittedRef.current) return;
      // Show browser-native confirmation dialog (no custom text allowed).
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
      // Keep the user on this route (we'll navigate explicitly).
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

  const isAnswerFilled = (value) => {
    if (value === 0) return true;
    if (value === null || value === undefined) return false;
    if (typeof value === "string") return value.trim() !== "";
    return true;
  };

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

  // Get button class based on whether current question is answered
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
      <div className="doap-activity-detail doap-interpretation-activity">
        <Loader />
      </div>
    );
  }

  if (error || !activityData) {
    return (
      <div className="doap-activity-detail doap-interpretation-activity">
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
  const headerTitle = activityData?.activity_name || "Interpretation Activity";
  const activityTypeLabel = activityData?.activity_type || "Interpretation";
  const activityTypeClass = String(activityTypeLabel)
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-");

  return (
    <div className="doap-activity-detail doap-interpretation-activity">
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
    <Image
      src="/assests/svg/verified.svg"
      alt="certified icon"
      width={16}
      height={16}
      className="certified-icon"
    />
    Certified
  </span>
)}

          <span className="doap-total-marks">Total Marks : {totalMarks}</span>


<button
  type="button"
  className="doap-rules-button"
  onClick={() => setOpenRulesPopup(true)}
>
  <Image
    src="/assests/svg/emergencyhome.svg"
    alt="rules icon"
    width={16}
    height={16}
    className="rules-icon"
  />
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
                    placeholder="Enter Your answer ...."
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

export default DoapInterpretationActivity;
