"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import "../../styles/scss/ospe.scss";
import DoapSubmitPopup from "./DoapSubmitPopup";
import DoapSubmitSuccessPopup from "./DoapSubmitSuccessPopup";
import SkillAssessmentPopup from "./skillassessmentpopup";
import ScaffoldedQuestion from "./scaffoldedquestion";
import Cookies from "js-cookie";
import { getDoapActivityQuestionsByActivityId } from "../../helper/apicalls/components/doap";
import { submitActivityexam } from "../../helper/apicalls/components/doap";
import {
  COGNITIVE_DOMAIN_KEYS,
  AFFECTIVE_DOMAIN_KEYS,
  PSYCHOMOTOR_DOMAIN_KEYS,
  resolveDomainTag,
} from "./doapDomainTags";
import { isActivityCertEligible } from "./doapCertEligible";
import { computeStudentActivityTotalMarks } from "./doapMarksUtils";
import dynamic from "next/dynamic";

const Loader = dynamic(() => import("../../../app/loading.js"));

const isAnswerFilled = (value) => {
  if (value === 0) return true;
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return value.trim() !== "";
  return true;
};

const toQuestionHtml = (text) => {
  if (text === null || text === undefined) return "No question text available";
  const raw = String(text).trim();
  if (!raw) return "No question text available";
  const hasHtml = /<[^>]+>/.test(raw);
  return hasHtml ? raw : raw.replace(/\n/g, "<br />");
};

const OspeActivity = ({ onBack, activity }) => {
  const router = useRouter();
  const token = Cookies.get("token");
  const autoSaveSentRef = useRef(false);
  const isSubmittedRef = useRef(false);
  const tabSwitchAutoSubmitRef = useRef(false);
  const tabSwitchMessageShownRef = useRef(false);

  const [answers, setAnswers] = useState({});
  const [scaffoldedAnswers, setScaffoldedAnswers] = useState({});
  const [showScaffolded, setShowScaffolded] = useState(false);
  const [activityData, setActivityData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [openSubmitPopup, setOpenSubmitPopup] = useState(false);
  const [openSuccessPopup, setOpenSuccessPopup] = useState(false);
  const [openRulesPopup, setOpenRulesPopup] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [countdown, setCountdown] = useState(3);
  const timerRef = useRef(null);

  const queryParams =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search)
      : null;
  const activityId = queryParams?.get("activityId");

  const title = activityData?.activity_name || activity?.activity_name || "OSPE Activity";
  const typeLabel = activityData?.activity_type || activity?.activity_type || "OSPE";
  const typeClass = String(typeLabel)
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-");
//   const description =
//     activity?.main_description ||
// ""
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
  const scaffoldedTotal = effectiveScaffoldedQuestions.length;

  const allAnswered = questions.length
    ? questions.every((_, idx) => isAnswerFilled(answers[idx]))
    : false;

  const currentScaffoldedAnswer = scaffoldedAnswers[currentQuestionIndex];
  const isCurrentScaffoldedAnswered = isAnswerFilled(currentScaffoldedAnswer);
  const currentQuestion = showScaffolded
    ? effectiveScaffoldedQuestions[currentQuestionIndex]
    : questions[currentQuestionIndex];

  const getActivityquestionApi = async () => {
    if (!activityId) {
      setError("No activity ID found");
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const response = await getDoapActivityQuestionsByActivityId(activityId, token);
      const data = await response.json();
      if (data?.data) setActivityData(data.data);
      else if (data) setActivityData(data);
      else setError("No data received from API");
      setLoading(false);
    } catch (e) {
      setError(e?.message || "Failed to load activity");
      setLoading(false);
    }
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    setShowScaffolded(false);
    setAnswers({});
    setScaffoldedAnswers({});
    setCurrentQuestionIndex(0);
  }, [activityId, activity?.activity_id, activity?.id]);

  useEffect(() => {
    if (activityId) getActivityquestionApi();
  }, [activityId]);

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

  const getSubmitButtonClass = () => {
    if (submitting) return "submitting";
    if (!showScaffolded) {
      if (!allAnswered) return "disabled";
      return "enabled";
    }
    if (currentQuestionIndex < scaffoldedTotal - 1) {
      if (!isCurrentScaffoldedAnswered) return "disabled";
      return "enabled";
    }
    if (!isCurrentScaffoldedAnswered) return "disabled";
    return "enabled";
  };

  const startAutoCloseTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          timerRef.current = null;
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

  const handleConfirmSubmit = async () => {
    try {
      setSubmitting(true);
      if (!activityId) {
        throw new Error("Missing activity id");
      }
      if (!activityData?.questions?.length) {
        throw new Error("No questions to submit");
      }

      const payload = {
        assignment_id: activityId,
        answers: buildAnswersPayload(),
      };

      const response = await submitActivityexam(token, payload);
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result?.status === false) {
        throw new Error(
          result?.message ||
            result?.Details ||
            "Failed to submit assessment"
        );
      }
      isSubmittedRef.current = true;
      setSubmitting(false);
      setOpenSubmitPopup(false);
      setCountdown(3);
      setOpenSuccessPopup(true);
      startAutoCloseTimer();
    } catch (error) {
      setSubmitting(false);
      setOpenSubmitPopup(false);
      alert(error.message || "Failed to submit. Please try again.");
    }
  };

  const handleNextOrSubmit = () => {
    if (submitting) return;

    if (!showScaffolded) {
      if (!allAnswered) return;
      if (!hasScaffoldedSection) {
        setOpenSubmitPopup(true);
        return;
      }
      setShowScaffolded(true);
      setCurrentQuestionIndex(0);
      setScaffoldedAnswers({});
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }

    if (currentQuestionIndex < scaffoldedTotal - 1) {
      if (!isCurrentScaffoldedAnswered) return;
      setCurrentQuestionIndex((prev) => Math.min(prev + 1, scaffoldedTotal - 1));
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }

    if (!isCurrentScaffoldedAnswered) return;
    setOpenSubmitPopup(true);
  };

  const handlePrevious = () => {
    if (submitting || !showScaffolded) return;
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

  if (error) {
    return (
      <div className="doap-activity-detail doap-interpretation-activity">
        <div className="doap-detail-header">
          <div className="doap-detail-header-left">
            <h2>Error Loading Activity</h2>
          </div>
        </div>
        <div className="doap-error-container">
          <p className="doap-error-message">{error}</p>
          <button type="button" onClick={onBack} className="doap-retry-button">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const isCertified = isActivityCertEligible(activityData, activity);

  return (
    <div className="doap-activity-detail doap-interpretation-activity">
      <div className="doap-detail-header">
        <div className="doap-detail-header-left">
          <h2 className="styled-header-tooltip" data-tooltip={title}>
            <span>{title}</span>
          </h2>
          <span
            className={`doap-activity-type-pill doap-activity-type-pill--${typeClass}`}
          >
            {typeLabel}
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
          <span className="doap-total-marks">
            Total Marks : {activityData?.total_marks ?? computeStudentActivityTotalMarks(activityData)}
          </span>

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
        {/* <h3 className="doap-detail-main-question">{description}</h3> */}

        <div className="doap-detail-question-list">
          {showScaffolded ? (
            <>
              <div className="doap-scaffolded-important">
                <div className="doap-scaffolded-important-inner">
                  <span className="doap-scaffolded-icon" aria-hidden="true">
                    <Image
                      src="/assests/svg/warning.svg"
                      alt="warning icon"
                      width={16}
                      height={16}
                      className="rules-icon"
                    />
                  </span>
                  <p>
                    <b>Important :</b> This section uses scaffolded questioning.
                    You must answer each sub-question completely before the next
                    one is unlocked. Your progress is saved as you go, but you
                    cannot skip ahead.
                  </p>
                </div>
              </div>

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
            </>
          ) : (
            questions.map((question, index) => (
              <div className="doap-detail-question-card" key={`ospe-${index}`}>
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
                    Max Mark : {question.marks ?? "-"}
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
                  onChange={(e) =>
                    setAnswers((prev) => ({ ...prev, [index]: e.target.value }))
                  }
                  className="doap-answer-input"
                  disabled={submitting}
                  rows={3}
                />
              </div>
            ))
          )}
        </div>
      </div>

      <div className="doap-detail-footer">
        <div className="doap-skill-question-count">
          No. of Skill Question :{" "}
          {showScaffolded ? scaffoldedTotal : questions.length}
        </div>
        <div className="doap-footer-actions">
          <button
            type="button"
            className="prev-button"
            onClick={handlePrevious}
            disabled={submitting || !showScaffolded || currentQuestionIndex === 0}
          >
            Previous
          </button>
          <button
            type="button"
            onClick={handleNextOrSubmit}
            disabled={
              submitting ||
              (showScaffolded ? !isCurrentScaffoldedAnswered : !allAnswered)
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

      <DoapSubmitPopup
        open={openSubmitPopup}
        onCancel={() => setOpenSubmitPopup(false)}
        onConfirm={handleConfirmSubmit}
        activityName={title}
        submitting={submitting}
      />

      <DoapSubmitSuccessPopup
        open={openSuccessPopup}
        onClose={handleSuccessClose}
        countdown={countdown}
      />

      <SkillAssessmentPopup
        open={openRulesPopup}
        onClose={() => setOpenRulesPopup(false)}
        variant="rulesOnly"
        context="ospe"
      />
    </div>
  );
};

export default OspeActivity;
