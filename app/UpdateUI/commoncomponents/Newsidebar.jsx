"use client";

import { sidebarAssessmentIcon } from "../../components/LessonUI";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const APP_VERSION = "1.0";

const ICONS = {
  medsyLogo: "/assests/svg/medsyLogo.svg",
  collapseLogo: "/assests/svg/logoIcon.svg",
  skillAssessment: "/assests/svg/labglass.svg",
  activeSkillAssessment: "/assests/svg/labglassactive.svg",
  assessment: sidebarAssessmentIcon,
  dashboard: "/assests/svg/dashboardIcon.svg",
};

const NewSidebar = ({
  setSearchQuery = () => { },
  onExitNewUi,
  onOpenSkillAssessment,
  onOpenAssessment,
  onOpenLearnPractice,
  onOpenLogbook,
  activeModule = "skill-assessment",
  isMobileOpen = false,
  onCloseMobileSidebar,
}) => {
  const [collapse, setCollapse] = useState(() => {
    if (typeof window === "undefined") return true;
    return window.innerWidth >= 1180;
  });
  const [tooltip, setTooltip] = useState(null);
  const showTooltip = (event) => {
    if (collapse || window.innerWidth <= 1024) return;
    const button = event.target.closest('.vx-link');
    if (!button) { setTooltip(null); return; }
    const label = button.getAttribute('aria-label');
    if (!label) { setTooltip(null); return; }
    const rect = button.getBoundingClientRect();
    setTooltip({ label, left: rect.right + 12,
      top: Math.max(12, Math.min(window.innerHeight - 48, rect.top + rect.height / 2 - 18)) });
  };
  useEffect(() => {
    const dismiss = () => setTooltip(null);
    const onKey = (event) => { if (event.key === 'Escape') dismiss(); };
    window.addEventListener('scroll', dismiss, true);
    window.addEventListener('resize', dismiss);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('scroll', dismiss, true);
      window.removeEventListener('resize', dismiss);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const emitCollapsedEvent = (isExpanded) => {
    window.dispatchEvent(
      new CustomEvent("vx-sidebar-collapsed", {
        detail: { collapsed: !isExpanded },
      })
    );
  };

  const toggleCollapse = () => {
    setTooltip(null);
    setCollapse((prev) => !prev);
  };

  useEffect(() => { emitCollapsedEvent(collapse); }, [collapse]);

  useEffect(() => {
    window.addEventListener("vx-sidebar-toggle", toggleCollapse);
    return () => window.removeEventListener("vx-sidebar-toggle", toggleCollapse);
  }, []);

  const handleSkillAssessmentClick = () => {
    setSearchQuery("");
    onOpenSkillAssessment?.();
    onCloseMobileSidebar?.();
  };

  const handleAssessmentClick = () => {
    setSearchQuery("");
    onOpenAssessment?.();
    onCloseMobileSidebar?.();
  };

  const handleLogbookClick = () => {
    setSearchQuery("");
    onOpenLogbook?.();
    onCloseMobileSidebar?.();
  };

  const handleLearnPracticeClick = () => {
    setSearchQuery("");
    onOpenLearnPractice?.();
    onCloseMobileSidebar?.();
  };

  const handleExitClick = () => {
    onCloseMobileSidebar?.();
    onExitNewUi?.();
  };

  const isSkillAssessmentActive = activeModule === "skill-assessment";
  const isAssessmentActive = activeModule === "assessment";
  const isLearnPracticeActive = activeModule === "learn-practice";
  const isLogbookActive = activeModule === "logbook";

  return (
    <div
      className={`vx-sidebar-shell ${!collapse ? "is-collapsed" : ""} ${isMobileOpen ? "is-mobile-open" : ""
        }`}
    >
      <aside className="vx-sidebar open" id="student-navigation-sidebar"
        onMouseOver={showTooltip} onMouseLeave={() => setTooltip(null)}
        onFocusCapture={showTooltip} onBlurCapture={() => setTooltip(null)}
        onClickCapture={() => setTooltip(null)}>
        <div className="vx-sidebar-scroll">
          <div className="vx-logo-row vx-logo-row--new">
            <div className="vx-logo-brand">
              <img
                src={ICONS.medsyLogo}
                alt="Brand logo"
                className={`vx-logo-image vx-logo-full ${!collapse ? "hide-logo" : ""
                  }`}
              />
              <img
                src={ICONS.collapseLogo}
                alt="Brand mark"
                className={`vx-logo-image vx-logo-mark ${!collapse ? "show-mark" : ""
                  }`}
              />
            </div>
            <button
              type="button"
              className="vx-sidebar-mobile-close"
              onClick={onCloseMobileSidebar}
              aria-label="Close sidebar"
            >
              ×
            </button>
            
          </div>

          <div className="vx-menu-group">
            <button
              type="button"
              className={`vx-link ${isSkillAssessmentActive ? "active" : ""}`.trim()}
              onClick={handleSkillAssessmentClick}
              aria-describedby={tooltip?.label === 'Skill Assessment' ? 'student-sidebar-tooltip' : undefined}
              aria-label="Skill Assessment"
            >
              <span className="vx-link-icon" aria-hidden="true">
                <img
                  src={
                    isSkillAssessmentActive
                      ? ICONS.activeSkillAssessment
                      : ICONS.skillAssessment
                  }
                  alt=""
                />
              </span>
              <span className="vx-link-text">Skill Assessment</span>
            </button>
          </div>

          <div className="vx-menu-group">
            <button
              type="button"
              className={`vx-link ${isLogbookActive ? "active" : ""}`.trim()}
              onClick={handleLogbookClick}
              aria-describedby={tooltip?.label === 'My Logbook' ? 'student-sidebar-tooltip' : undefined}
              aria-label="My Logbook"
            >
              <span className="vx-link-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 6h4" />
                  <path d="M2 10h4" />
                  <path d="M2 14h4" />
                  <path d="M2 18h4" />
                  <rect width="16" height="20" x="4" y="2" rx="2" />
                  <path d="M9.5 8h5" />
                  <path d="M9.5 12H16" />
                  <path d="M9.5 16H14" />
                </svg>
              </span>
              <span className="vx-link-text">My Logbook</span>
            </button>
          </div>


          <div className="vx-menu-group">
            <button
              type="button"
              className={`vx-link ${isAssessmentActive ? "active" : ""}`.trim()}
              onClick={handleAssessmentClick}
              aria-describedby={tooltip?.label === 'My Assessment' ? 'student-sidebar-tooltip' : undefined}
              aria-label="My Assessment"
            >
              <span className="vx-link-icon" aria-hidden="true">
                <img className="vx-assessment-icon" src={ICONS.assessment} alt="" />
              </span>
              <span className="vx-link-text">My Assessment</span>
            </button>
          </div>

          {/* <div className="vx-menu-group">
            <button
              type="button"
              className={`vx-link ${isLearnPracticeActive ? "active" : ""}`.trim()}
              onClick={handleLearnPracticeClick}
            >
              <span className="vx-link-icon" aria-hidden="true">
                <img
                  src={
                    isLearnPracticeActive
                      ? ICONS.activeSkillAssessment
                      : ICONS.skillAssessment
                  }
                  alt=""
                />
              </span>
              <span className="vx-link-text">Learn & Practice</span>
            </button>
          </div> */}

          <div className="vx-menu-group">
            <button type="button" className="vx-link" onClick={handleExitClick} aria-label="Back To Dashboard"
              aria-describedby={tooltip?.label === 'Back To Dashboard' ? 'student-sidebar-tooltip' : undefined}>
              <span className="vx-link-icon" aria-hidden="true">
                <img src={ICONS.dashboard} alt="" />
              </span>
              <span className="vx-link-text">Back To Dashboard</span>
            </button>
          </div>

          {collapse ? (
            <div className="vx-sidebar-version">v {APP_VERSION}</div>
          ) : null}
        </div>
      </aside>
      {!collapse && tooltip && createPortal(
        <div id="student-sidebar-tooltip" role="tooltip" className="student-sidebar-tooltip"
          style={{ left: tooltip.left, top: tooltip.top }}>{tooltip.label}</div>, document.body
      )}
    </div>
  );
};

export default NewSidebar;
