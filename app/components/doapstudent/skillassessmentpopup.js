"use client";

import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import "../../styles/scss/components/skillassessmentpopup.scss";

const WarningIcon = () => (
  <span className="skill-assessment-popup__title-icon" aria-hidden="true">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 2l10 10-10 10L2 12 12 2z"
        fill="currentColor"
        opacity="0.18"
      />
      <path
        d="M12 7v6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M12 17h.01"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  </span>
);

const SkillAssessmentPopup = ({
  open,
  onClose,
  onStart,
  variant = "start",
  context,
}) => {
  const isRulesOnly = variant === "rulesOnly";
  const contextClass = context ? ` skill-assessment-popup--${context}` : "";

  useEffect(() => {
    if (!open) return;
    const scrollY = window.scrollY || 0;
    const previousOverflow = document.body.style.overflow;
    const previousPosition = document.body.style.position;
    const previousTop = document.body.style.top;
    const previousWidth = document.body.style.width;

    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = "100%";
    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.position = previousPosition;
      document.body.style.top = previousTop;
      document.body.style.width = previousWidth;
      window.scrollTo(0, scrollY);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open || typeof window === "undefined") return null;

  return createPortal(
    <div
      className={`skill-assessment-popup-overlay${context ? ` skill-assessment-popup-overlay--${context}` : ""}`}
      onClick={() => onClose?.()}
    >
      <div
        className={`skill-assessment-popup${isRulesOnly ? " skill-assessment-popup--rules-only" : ""}${contextClass}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="skill-assessment-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="skill-assessment-popup__header">
          <div className="skill-assessment-popup__title">
            <WarningIcon />
            <h2 id="skill-assessment-title">Important: Skill Assessment Rules</h2>
          </div>
          <p className="skill-assessment-popup__subtitle">
            Please read the following instructions carefully before proceeding
            to the activity.
          </p>
        </div>

        <div className="skill-assessment-popup__rules">
          <div className="skill-assessment-popup__rule">
            <b>Single Attempt :</b> You can only submit this form once.
          </div>
          <div className="skill-assessment-popup__rule">
            <b>No Exit :</b> Once you click the <b>&quot;Start Activity&quot;</b>{" "}
            button, you <b>must complete the assessment in one sitting.</b>
          </div>
          <div className="skill-assessment-popup__rule">
            <b>Navigation Restrictions :</b> Closing the browser tab, refreshing
            the page, or navigating away will result in an automatic submission
            or disqualification.
          </div>
          {!isRulesOnly && (
            <div className="skill-assessment-popup__rule">
              <b>Tab Switch Alert :</b> If you switch tabs during the activity,
              you will see:{" "}
              <b>
                &quot;You switched tabs. This test was automatically
                submitted.&quot;
              </b>
            </div>
          )}
          <div className="skill-assessment-popup__rule">
            <b>Finality :</b> After you click <b>&quot;Submit,&quot;</b> your
            answers are final and cannot be edited.
          </div>
        </div>

        {!isRulesOnly && (
          <div className="skill-assessment-popup__before">
            <h3>Before You Start:</h3>
            <ol>
              <li>Ensure you have a stable internet connection.</li>
              <li>
                Make sure you are in a quiet environment where you won&apos;t be
                interrupted.
              </li>
              <li>Have any necessary tools (pen, paper, calculator) ready.</li>
            </ol>
          </div>
        )}

        {!isRulesOnly && (
          <div className="skill-assessment-popup__ack">
            <p>
              &quot;By clicking <b>Start Activity</b>, you acknowledge that you
              have read the instructions and understand that you cannot exit or
              restart the session.&quot;
            </p>
          </div>
        )}

        <div className="skill-assessment-popup__actions">
          <button
            type="button"
            className="skill-assessment-popup__btn skill-assessment-popup__btn--close"
            onClick={() => onClose?.()}
          >
            Close
          </button>
          {!isRulesOnly && (
            <button
              type="button"
              className="skill-assessment-popup__btn skill-assessment-popup__btn--start"
              onClick={() => onStart?.()}
            >
              Start Activity
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default SkillAssessmentPopup;
