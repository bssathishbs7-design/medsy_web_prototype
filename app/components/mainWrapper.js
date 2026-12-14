"use client";

import React, { Suspense, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Script from "next/script";
import CircularProgress from "@mui/material/CircularProgress";
import "../css-styles/css/Assessment/assessment-pages.css";
import { usePathname, useRouter } from "next/navigation";
import "../css-styles/css/Skillassessment/ospe-activity.css";
import "../css-styles/css/Skillassessment/my-skills.css";
import "../UpdateUI/logbook/logbook.css";
import Cookies from "js-cookie";
import {
  getSkillAssessmentActivities,
  getSkillAssessmentDashboard,
  getMyAssignmentDetail,
  getDoapActivityQuestionsByActivityId,
} from "../helper/apicalls/components/doap";
import { APP_PAGES } from "../UpdateUI/config/appPages";
import LogbookSkeleton from "../UpdateUI/logbook/LogbookSkeleton";
import { mapSkillAssessmentApiRow, buildAnswersFromAssignmentDetail, buildEvaluationDraftFromApiEvaluation, resolveSkillYearLabel, resolveActivityScheduleState } from "../utils/skillAssessmentMappers";
import { mapDoapQuestionsPayloadToAssignment } from "../utils/mapDoapQuestionsToStudentExam";
import { requestSkillAssessmentFullscreen } from "../utils/skillAssessmentFullscreen";

const Header = dynamic(() => import("./header"));
const Navbar = dynamic(() => import("./navbar"));
const NewHeader = dynamic(() => import("../UpdateUI/commoncomponents/Newheader"), {
  ssr: false,
});
const NewSidebar = dynamic(
  () => import("../UpdateUI/commoncomponents/Newsidebar"),
  { ssr: false }
);
const MySkillActivityPage = dynamic(
  () => import("../UpdateUI/Skillassessment/MySkillActivityPage"),
  { ssr: false }
);
const StudentExamPage = dynamic(
  () => import("../UpdateUI/Skillassessment/StudentExamPage"),
  { ssr: false }
);
const ProgressTrackingPage = dynamic(
  () => import("../UpdateUI/Skillassessment/ProgressTrackingPage"),
  { ssr: false }
);
/** Show the shared delayed progress indicator while an assessment page loads. */
const renderAssessmentLoading = () => (
  <div className="exam-resume-loading" role="status" aria-label="Loading assessment" aria-busy="true">
    <span className="exam-resume-loading-spinner">
      <CircularProgress size={44} thickness={4} color="inherit" />
    </span>
  </div>
);

const AssessmentDashboardPage = dynamic(
  () => import("../UpdateUI/Assessment/assessment"),
  { ssr: false, loading: renderAssessmentLoading }
);
const AssessmentEvaluationPage = dynamic(
  () => import("../UpdateUI/Assessment/AssessmentEvaluationPage"),
  { ssr: false, loading: renderAssessmentLoading }
);
const OnlineProctoredExamPage = dynamic(
  () => import("../UpdateUI/Assessment/OnlineProctoredExamPage"),
  { ssr: false, loading: renderAssessmentLoading }
);
const OnlinePracticeExamPage = dynamic(
  () => import("../UpdateUI/Assessment/OnlinePracticeExamPage"),
  { ssr: false, loading: renderAssessmentLoading }
);
const LearnPracticePage = dynamic(
  () => import("../UpdateUI/learn-and-practice/jsx/LearnPracticePage"),
  { ssr: false }
);
const MyLogbook = dynamic(
  () => import("../UpdateUI/logbook/MyLogbook"),
  { ssr: false, loading: () => <LogbookSkeleton /> }
);
const Middleware = dynamic(() => import("../middleware"));
const CommonLandingPageHeader = dynamic(() => import("../common/commonLandingPageHeader"));
const CommonFooter = dynamic(() => import("../common/commonFooter"));

/** Optional tracking is mounted only outside the assessment journey. */
function OptionalAnalytics() {
  return <>
        <Script id="ga-disable-debug" strategy="afterInteractive">
          {`
            window['ga-disable-G-KT06SKS5FP'] = true;
          `}
        </Script>

        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-KT06SKS5FP"
          strategy="afterInteractive"
        />

        <Script id="gtag-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-KT06SKS5FP');
          `}
        </Script>

        {/* Google Tag Manager */}
        <Script
          id="gtm-init"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function(w,d,s,l,i){w[l]=w[l]||[];
              w[l].push({'gtm.start': new Date().getTime(),event:'gtm.js'});
              var f=d.getElementsByTagName(s)[0],
              j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';
              j.async=true;j.src=
              'https://www.googletagmanager.com/gtm.js?id='+i+dl;
              f.parentNode.insertBefore(j,f);
              })(window,document,'script','dataLayer','GTM-NGZNWKS4');
            `,
          }}
        />

        {/* GTM Noscript */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-NGZNWKS4"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
  </>;
}

const NEW_UI_ENABLED_KEY = "medsyNewUiEnabled";
const NEW_UI_MODULE_KEY = "medsyNewUiModule";
const NEW_UI_ASSESSMENT_PAGE_KEY = "medsyNewUiAssessmentPage";

const readStoredNewUiState = () => {
  if (typeof window === "undefined") {
    return {
      enabled: false,
      module: "skill-assessment",
      assessmentPage: APP_PAGES.MY_ASSESSMENT,
    };
  }

  const storedPage =
    localStorage.getItem(NEW_UI_ASSESSMENT_PAGE_KEY) ||
    APP_PAGES.MY_ASSESSMENT;
  // Never restore an in-progress exam shell after refresh/navigation — that
  // leaves students stuck on fullscreen lock overlays outside the live exam.
  const isTransientExamPage =
    storedPage === APP_PAGES.ONLINE_PRACTICE_EXAM ||
    storedPage === APP_PAGES.ONLINE_PROCTORED_EXAM;
  const assessmentPage = isTransientExamPage
    ? APP_PAGES.MY_ASSESSMENT
    : storedPage;

  if (isTransientExamPage) {
    localStorage.setItem(NEW_UI_ASSESSMENT_PAGE_KEY, APP_PAGES.MY_ASSESSMENT);
  }

  return {
    enabled: localStorage.getItem(NEW_UI_ENABLED_KEY) === "true",
    module: localStorage.getItem(NEW_UI_MODULE_KEY) || "skill-assessment",
    assessmentPage,
  };
};

const persistNewUiState = ({ enabled = true, module, assessmentPage }) => {
  if (typeof window === "undefined") return;
  if (!enabled) {
    localStorage.removeItem(NEW_UI_ENABLED_KEY);
    localStorage.removeItem(NEW_UI_MODULE_KEY);
    localStorage.removeItem(NEW_UI_ASSESSMENT_PAGE_KEY);
    return;
  }

  localStorage.setItem(NEW_UI_ENABLED_KEY, "true");
  if (module) localStorage.setItem(NEW_UI_MODULE_KEY, module);
  if (assessmentPage) {
    localStorage.setItem(NEW_UI_ASSESSMENT_PAGE_KEY, assessmentPage);
  }
};

const MainWrapper = ({ children }) => {
  const pathname = usePathname();
  const router = useRouter();
  const isMyAssessmentRoute = /^\/(?:[^/]+\/)?my-assessment\/?$/.test(pathname || "");
  const [isNewUiEnabled, setIsNewUiEnabled] = useState(false);
  const [selectedSkillActivity, setSelectedSkillActivity] = useState(null);
  const [selectedProgressResult, setSelectedProgressResult] = useState(null);
  const [activeNewUiModule, setActiveNewUiModule] = useState(
    "skill-assessment",
  );
  const [activeAssessmentPage, setActiveAssessmentPage] = useState(
    APP_PAGES.MY_ASSESSMENT,
  );
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [learnPracticeKey, setLearnPracticeKey] = useState(0);
  const [skillActivities, setSkillActivities] = useState([]);
  const [skillBoardLoading, setSkillBoardLoading] = useState(true);
  const [skillDashboard, setSkillDashboard] = useState({
    evaluationRecords: [],
    completedEvaluationRows: [],
    domainSeriesByActivity: {},
  });

  useEffect(() => {
    // Restore browser preferences after the matching server/client first render.
    const storedNewUiState = readStoredNewUiState();
    setIsNewUiEnabled(storedNewUiState.enabled);
    setActiveNewUiModule(storedNewUiState.module);
    setActiveAssessmentPage(storedNewUiState.assessmentPage);
  }, []);

  useEffect(() => {
    const handleNewUiChange = (event) => {
      const enabled = Boolean(event.detail?.enabled);
      const module = event.detail?.module || "skill-assessment";
      const assessmentPage =
        event.detail?.assessmentPage || APP_PAGES.MY_ASSESSMENT;

      setIsNewUiEnabled(enabled);
      setActiveNewUiModule(module);
      setActiveAssessmentPage(assessmentPage);
      persistNewUiState({ enabled, module, assessmentPage });
      setIsNewUiEnabled(enabled);
      if (enabled) {
        localStorage.setItem("medsyNewUiEnabled", "true");
      } else {
        localStorage.removeItem("medsyNewUiEnabled");
      }
    };

    window.addEventListener("medsy-new-ui-change", handleNewUiChange);
    return () =>
      window.removeEventListener("medsy-new-ui-change", handleNewUiChange);
  }, []);

  useEffect(() => {
    if (
      !isNewUiEnabled ||
      activeNewUiModule !== "skill-assessment" ||
      selectedSkillActivity ||
      selectedProgressResult
    ) return undefined;
    if (isNewUiEnabled) {
      localStorage.setItem("medsyNewUiEnabled", "true");
    } else {
      localStorage.removeItem("medsyNewUiEnabled");
    }
  }, [isNewUiEnabled]);

  useEffect(() => {
    if (!isNewUiEnabled || selectedSkillActivity || selectedProgressResult) return undefined;
    const token = Cookies.get("token");
    if (!token) {
      setSkillActivities([]);
      setSkillBoardLoading(false);
      return undefined;
    }
    let cancelled = false;
    setSkillBoardLoading(true);
    Promise.all([getSkillAssessmentActivities(token), getSkillAssessmentDashboard(token)])
      .then(async ([actRes, dashRes]) => {
        const actData = await actRes.json().catch(() => ({}));
        const dashData = await dashRes.json().catch(() => ({}));
        if (cancelled) return;
        const rows = Array.isArray(actData?.data) ? actData.data : [];
        setSkillActivities(rows.map(mapSkillAssessmentApiRow).filter(Boolean));
        const dash = dashData?.data && typeof dashData.data === "object" ? dashData.data : {};
        setSkillDashboard({
          evaluationRecords: Array.isArray(dash.evaluation_records) ? dash.evaluation_records : [],
          completedEvaluationRows: Array.isArray(dash.completed_evaluation_rows)
            ? dash.completed_evaluation_rows
            : [],
          domainSeriesByActivity:
            dash.domain_series && typeof dash.domain_series === "object" ? dash.domain_series : {},
        });
      })
      .catch(() => {
        if (!cancelled) {
          setSkillActivities([]);
          setSkillDashboard({
            evaluationRecords: [],
            completedEvaluationRows: [],
            domainSeriesByActivity: {},
          });
        }
      })
      .finally(() => {
        if (!cancelled) setSkillBoardLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isNewUiEnabled, activeNewUiModule, selectedSkillActivity, selectedProgressResult]);

  const handleExitNewUi = () => {
    const institutionKey = String(pathname || "").split("/").filter(Boolean)[0];
    router.push(`/${institutionKey}/dashboard`);
    localStorage.removeItem(NEW_UI_ENABLED_KEY);
    localStorage.removeItem(NEW_UI_MODULE_KEY);
    localStorage.removeItem(NEW_UI_ASSESSMENT_PAGE_KEY);
    setSelectedSkillActivity(null);
    setSelectedProgressResult(null);
    setActiveNewUiModule("skill-assessment");
    setActiveAssessmentPage(APP_PAGES.MY_ASSESSMENT);
    setIsMobileSidebarOpen(false);
    setIsNewUiEnabled(false);
    setSkillBoardLoading(false);
  };

  const handleOpenSkillAssessment = () => {
    // Must run synchronously inside the click so the browser allows fullscreen.
    if (typeof document !== "undefined" && !document.fullscreenElement && !document.webkitFullscreenElement) {
      requestSkillAssessmentFullscreen();
    }
    setSelectedSkillActivity(null);
    setSelectedProgressResult(null);
    setActiveNewUiModule("skill-assessment");
    setActiveAssessmentPage(APP_PAGES.MY_ASSESSMENT);
    setIsMobileSidebarOpen(false);
    setIsNewUiEnabled(true);
    persistNewUiState({
      enabled: true,
      module: "skill-assessment",
      assessmentPage: APP_PAGES.MY_ASSESSMENT,
    });
  };

  const handleOpenAssessment = () => {
    setSelectedSkillActivity(null);
    setSelectedProgressResult(null);
    setIsMobileSidebarOpen(false);
    setActiveNewUiModule("assessment");
    setActiveAssessmentPage(APP_PAGES.MY_ASSESSMENT);
    setIsNewUiEnabled(true);
    persistNewUiState({
      enabled: true,
      module: "assessment",
      assessmentPage: APP_PAGES.MY_ASSESSMENT,
    });
  };

  const handleOpenLogbook = () => {
    setSelectedSkillActivity(null);
    setSelectedProgressResult(null);
    setActiveNewUiModule("logbook");
    setIsMobileSidebarOpen(false);
    setIsNewUiEnabled(true);
    persistNewUiState({ enabled: true, module: "logbook" });
  };

  const handleOpenLearnPractice = () => {
    setSelectedSkillActivity(null);
    setSelectedProgressResult(null);
    // Re-clicking Learn & Practice returns from the practice player to the card list.
    sessionStorage.removeItem("vx-start-practice-selected-card");
    setLearnPracticeKey((key) => key + 1);
    setActiveNewUiModule("learn-practice");
    setIsMobileSidebarOpen(false);
    setIsNewUiEnabled(true);
    persistNewUiState({ enabled: true, module: "learn-practice" });
  };

  const handleAssessmentNavigate = (page) => {
    if (page === APP_PAGES.MY_ASSESSMENT) {
      handleOpenAssessment();
      return;
    }

    if (
      page === APP_PAGES.ASSESSMENT_STUDENT_RESULT ||
      page === APP_PAGES.ASSESSMENT_STUDENT_EVALUATION ||
      page === APP_PAGES.ASSESSMENT_EVALUATION ||
      page === APP_PAGES.ASSESSMENT_OVERALL_ANALYTICS ||
      page === APP_PAGES.ONLINE_PRACTICE_EXAM ||
      page === APP_PAGES.ONLINE_PROCTORED_EXAM
    ) {
      setActiveAssessmentPage(page);
      setActiveNewUiModule("assessment");
      setIsNewUiEnabled(true);
      persistNewUiState({
        enabled: true,
        module: "assessment",
        assessmentPage: page,
      });
    }
  };

  const requestSkillActivityFullscreen = async () => {
    if (typeof document === "undefined") return true;
    if (document.fullscreenElement) return true;
    if (!document.documentElement?.requestFullscreen) return false;

    try {
      await document.documentElement.requestFullscreen();
      return true;
    } catch {
      return false;
    }
  };

  const handleStartSkillActivity = async (activity) => {
    const action = String(activity?.action ?? '').trim().toLowerCase()
    const canStart = (
      activity?.status === 'Live Activity'
      || action === 'start activity'
    )
    if (!canStart) {
      if (activity?.status === 'Completed' || activity?.completed) {
        window.alert('This activity is already completed.')
      }
      return
    }
    const schedule = resolveActivityScheduleState(activity)
    if (schedule.isLocked) {
      window.alert("This activity is scheduled and is not open yet.")
      return
    }
    const enteredFullscreen = await requestSkillActivityFullscreen()
    setSelectedProgressResult(null)
    setSelectedSkillActivity({
      ...activity,
      fullscreenPromptOnOpen: !enteredFullscreen,
    })
  }

  const handleViewSkillResult = async (activity) => {
    const token = Cookies.get("token");
    const aid = activity?.activityId ?? activity?.id;
    const rawAttempt =
      activity?.attemptNumber ??
      Number.parseInt(String(activity?.attemptCount ?? "").split("/")[0]?.trim(), 10);
    const attemptForApi =
      Number.isFinite(rawAttempt) && rawAttempt >= 1 ? rawAttempt : undefined;
    if (!token || !aid) {
      setSelectedSkillActivity(null);
      setSelectedProgressResult(activity);
      return;
    }
    try {
      const [detRes, qRes] = await Promise.all([
        getMyAssignmentDetail(token, aid, attemptForApi),
        getDoapActivityQuestionsByActivityId(aid, token),
      ]);
      const detJson = await detRes.json().catch(() => ({}));
      const qJson = await qRes.json().catch(() => ({}));
      if (!qRes.ok || !qJson?.data) {
        setSelectedSkillActivity(null);
        setSelectedProgressResult(activity);
        return;
      }
      const examMapped = mapDoapQuestionsPayloadToAssignment(qJson.data, activity);
      const answers = buildAnswersFromAssignmentDetail(detJson?.data?.answers, examMapped);
      const detail = detJson?.data && typeof detJson.data === "object" ? detJson.data : {};
      const evaluationDraft = buildEvaluationDraftFromApiEvaluation(detail.evaluation, examMapped);
      const lr =
        detail?.learner && typeof detail.learner === "object" ? detail.learner : {};
      const ac = Number(detail.attempt_count) || attemptForApi || 1;
      const obtained = Number(detail.obtained_marks_total ?? 0) || 0;
      const totalMarks = Number(detail.total_marks ?? 0) || 0;
      const pct =
        detail.total_percentage != null && detail.total_percentage !== ""
          ? Number(detail.total_percentage)
          : totalMarks > 0
            ? (obtained / totalMarks) * 100
            : 0;
      const thresholdLabel = detail.threshold_label ?? "Not Matched";
      const outcomeLabel =
        detail.result_status
        || (detail.faculty_decision === "C" ? "Completed" : detail.faculty_decision === "R" ? "Repeat" : detail.faculty_decision === "Re" ? "Remedial" : "")
        || (detail.overall_status === "Completed" ? "Completed" : "Published");
      setSelectedSkillActivity(null);
      setSelectedProgressResult({
        ...activity,
        ...examMapped,
        examData: examMapped?.examData,
        type: examMapped?.type ?? activity?.type,
        answers,
        assignmentDetail: detail,
        sectionMarks: detail.sections ?? null,
        id: aid,
        activityId: aid,
        activityType: examMapped?.type ?? activity?.type,
        attemptNumber: ac,
        learner: detail?.learner,
        studentName: lr.name ?? activity.studentName,
        studentRegisterId: lr.register_id ?? activity.studentRegisterId,
        yearLabel: resolveSkillYearLabel(lr.year, lr.year_name ?? lr.yearName) || activity.yearLabel,
        sectionLabel: lr.section ?? activity.sectionLabel,
        latestCompletedRow: {
          attemptNumber: ac,
          attemptLabel: `Attempt ${ac}`,
          totalObtainedMarks: obtained,
          totalMarks,
          totalPercentage: pct,
          sections: detail.sections ?? null,
          thresholdLabel,
          resultStatus: outcomeLabel,
          decisionTitle: outcomeLabel,
          studentName: lr.name ?? activity.studentName,
          registerId: lr.register_id ?? activity.studentRegisterId,
          evaluationDraft,
        },
      });
    } catch {
      setSelectedSkillActivity(null);
      setSelectedProgressResult(activity);
    }
  };

  // Logbook "View skill activity": go straight to the exam (or results) for that activity.
  const handleOpenLogbookSkill = (activity) => {
    if (!activity) {
      handleOpenSkillAssessment();
      return;
    }
    const action = String(activity.action ?? "").trim().toLowerCase();
    if (activity.resultsPublished && activity.completed) {
      handleViewSkillResult(activity);
      return;
    }
    if (activity.status === "Live Activity" || action === "start activity") {
      if (!resolveActivityScheduleState(activity).isLocked) {
        handleStartSkillActivity(activity);
        return;
      }
    }
    handleOpenSkillAssessment();
  };

  const handleBackToSkillActivities = () => {
    setSelectedSkillActivity(null);
    setSelectedProgressResult(null);
  };

  const openMobileSidebar = () => {
    setIsMobileSidebarOpen(true);
  };

  const closeMobileSidebar = () => {
    setIsMobileSidebarOpen(false);
  };

  const handleExamAlert = (alert) => {
    const message =
      typeof alert === "string" ? alert : alert?.message || "Exam notification";
    window.alert(message);
  };

  const landingRoutes = new Set([
    "/",
    "/institution",
    "/student",
    "/aboutus",
    "/blog",
    "/cancelpolicy",
    "/privacy-policy",
    "/refundpolicy",
    "/terms-and-conditions",
    "/our-team",
  ]);
  const isLandingRoute =
    pathname?.startsWith("/UpdateUI/Landingpage") ||
    landingRoutes.has(pathname) ||
    pathname?.startsWith("/blog/");

  const isAuthRoute =
    pathname === "/signIn" ||
    pathname === "/signUp" ||
    pathname === "/login" ||
    pathname === "/forgot-password" ||
    pathname?.startsWith("/reset-password");

  // Never keep the New UI shell on auth pages — it hides Sign In and can
  // retrigger 401 → logout → /signIn reload loops when token is missing.
  useEffect(() => {
    if (!isAuthRoute || !isNewUiEnabled) return undefined;
    localStorage.removeItem(NEW_UI_ENABLED_KEY);
    localStorage.removeItem(NEW_UI_MODULE_KEY);
    localStorage.removeItem(NEW_UI_ASSESSMENT_PAGE_KEY);
    setIsNewUiEnabled(false);
    setSelectedSkillActivity(null);
    setSelectedProgressResult(null);
    setActiveAssessmentPage(APP_PAGES.MY_ASSESSMENT);
    return undefined;
  }, [isAuthRoute, isNewUiEnabled]);

  useEffect(() => {
    if (!isMyAssessmentRoute) {
      return undefined;
    }

    setSelectedSkillActivity(null);
    setSelectedProgressResult(null);
    setActiveNewUiModule("assessment");
    setActiveAssessmentPage(APP_PAGES.MY_ASSESSMENT);
    setIsNewUiEnabled(true);
    persistNewUiState({
      enabled: true,
      module: "assessment",
      assessmentPage: APP_PAGES.MY_ASSESSMENT,
    });
    return undefined;
  }, [isMyAssessmentRoute]);

  const hideNewUiChrome =
    activeNewUiModule === "assessment" &&
    (
      activeAssessmentPage === APP_PAGES.ASSESSMENT_STUDENT_RESULT ||
      activeAssessmentPage === APP_PAGES.ONLINE_PRACTICE_EXAM ||
      activeAssessmentPage === APP_PAGES.ONLINE_PROCTORED_EXAM
    );

  const isStandaloneAssessmentExamRoute = /^\/[^/]+\/my-assessment\/[^/]+/.test(pathname || "");
  // Classic My Assessment list page — do not hijack with the New UI dashboard.
  const isAssessmentUiActive =
    (isMyAssessmentRoute && !isNewUiEnabled) || activeNewUiModule === "assessment";
  const displayedAssessmentPage = isMyAssessmentRoute && !isNewUiEnabled
    ? APP_PAGES.MY_ASSESSMENT
    : activeAssessmentPage;
  const shouldShowNewUi = isNewUiEnabled || isMyAssessmentRoute;

  if (isStandaloneAssessmentExamRoute) {
    return (
      <>
        <Middleware />
        {children}
      </>
    );
  }

  if (isLandingRoute || isAuthRoute) {
    return (
      <>
        <OptionalAnalytics />
        <Middleware />
        {children}
      </>
    );
  }

  return (
    <>
      {!isMyAssessmentRoute && !(shouldShowNewUi && isAssessmentUiActive) && <OptionalAnalytics />}
      <Middleware />
      {shouldShowNewUi ? (
        selectedSkillActivity ? (
          <StudentExamPage
            key={`${selectedSkillActivity?.activityId ?? selectedSkillActivity?.id ?? 'exam'}-${selectedSkillActivity?.attemptNumber ?? 1}-${selectedSkillActivity?.assignmentRowId ?? ''}`}
            assignment={selectedSkillActivity}
            onBackToActivities={handleBackToSkillActivities}
            onSubmitExam={handleBackToSkillActivities}
            onAlert={handleExamAlert}
          />
        ) : selectedProgressResult ? (
          <>
            <NewSidebar
              onExitNewUi={handleExitNewUi}
              onOpenSkillAssessment={handleOpenSkillAssessment}
              onOpenAssessment={handleOpenAssessment}
              onOpenLearnPractice={handleOpenLearnPractice}
              onOpenLogbook={handleOpenLogbook}
              activeModule={isAssessmentUiActive ? "assessment" : activeNewUiModule}
              isMobileOpen={isMobileSidebarOpen}
              onCloseMobileSidebar={closeMobileSidebar}
            />
            {isMobileSidebarOpen ? (
              <button
                type="button"
                className="new-ui-sidebar-backdrop"
                onClick={closeMobileSidebar}
                aria-label="Close sidebar"
              />
            ) : null}
            <div className="inner-main-container new-ui-inner-main-container">
              <NewHeader
                title="Progress Tracking"
                onOpenSidebar={openMobileSidebar}
              />
              <ProgressTrackingPage
                resultRecord={selectedProgressResult}
                onBackToActivities={handleBackToSkillActivities}
              />
            </div>
          </>
        ) : (
          <>
            {!hideNewUiChrome ? (
              <NewSidebar
                onExitNewUi={handleExitNewUi}
                onOpenSkillAssessment={handleOpenSkillAssessment}
                onOpenAssessment={handleOpenAssessment}
                onOpenLearnPractice={handleOpenLearnPractice}
                onOpenLogbook={handleOpenLogbook}
                activeModule={isAssessmentUiActive ? "assessment" : activeNewUiModule}
                isMobileOpen={isMobileSidebarOpen}
                onCloseMobileSidebar={closeMobileSidebar}
              />
            ) : null}
            {isMobileSidebarOpen && !hideNewUiChrome ? (
              <button
                type="button"
                className="new-ui-sidebar-backdrop"
                onClick={closeMobileSidebar}
                aria-label="Close sidebar"
              />
            ) : null}
            <div
              className={`inner-main-container new-ui-inner-main-container ${
                hideNewUiChrome ? "new-ui-chrome-hidden" : ""
              }`.trim()}
            >
              {!hideNewUiChrome ? (
                <NewHeader
                  title={
                    isAssessmentUiActive
                      ? "Assessment"
                      : activeNewUiModule === "learn-practice"
                        ? "Learn & Practice"
                        : activeNewUiModule === "logbook"
                          ? "My Logbook"
                        : "Skill Assessment"
                  }
                  showFullscreenButton={
                    isAssessmentUiActive || activeNewUiModule !== "learn-practice"
                  }
                  onOpenSidebar={openMobileSidebar}
                />
              ) : null}
              {activeNewUiModule === "logbook" ? (
                <MyLogbook
                  onOpenSkill={handleOpenLogbookSkill}
                  skillActivities={skillActivities}
                />
              ) : activeNewUiModule === "learn-practice" ? (
                <LearnPracticePage key={learnPracticeKey} />
              ) : null}
              {isAssessmentUiActive ? (
                displayedAssessmentPage === APP_PAGES.ONLINE_PROCTORED_EXAM ? (
                  <OnlineProctoredExamPage
                    onExit={() => handleAssessmentNavigate(APP_PAGES.MY_ASSESSMENT)}
                  />
                ) : displayedAssessmentPage === APP_PAGES.ONLINE_PRACTICE_EXAM ? (
                  <OnlinePracticeExamPage
                    onExit={() => handleAssessmentNavigate(APP_PAGES.MY_ASSESSMENT)}
                  />
                ) : displayedAssessmentPage === APP_PAGES.ASSESSMENT_STUDENT_RESULT ? (
                  <AssessmentEvaluationPage
                    view="result"
                    onNavigate={handleAssessmentNavigate}
                    onAlert={handleExamAlert}
                  />
                ) : displayedAssessmentPage === APP_PAGES.ASSESSMENT_STUDENT_EVALUATION ? (
                  <AssessmentEvaluationPage
                    view="student"
                    onNavigate={handleAssessmentNavigate}
                    onAlert={handleExamAlert}
                  />
                ) : displayedAssessmentPage === APP_PAGES.ASSESSMENT_EVALUATION ? (
                  <AssessmentEvaluationPage
                    onNavigate={handleAssessmentNavigate}
                    onAlert={handleExamAlert}
                  />
                ) : displayedAssessmentPage === APP_PAGES.ASSESSMENT_OVERALL_ANALYTICS ? (
                  <AssessmentEvaluationPage
                    view="overall"
                    onNavigate={handleAssessmentNavigate}
                    onAlert={handleExamAlert}
                  />
                ) : (
                  <AssessmentDashboardPage
                    mode="my-assessment"
                    onNavigate={handleAssessmentNavigate}
                  />
                )
              ) : activeNewUiModule === "skill-assessment" ? (
                <MySkillActivityPage
                  assignedActivities={skillActivities}
                  evaluationRecords={skillDashboard.evaluationRecords}
                  completedEvaluationRows={skillDashboard.completedEvaluationRows}
                  domainSeriesByActivity={skillDashboard.domainSeriesByActivity}
                  skillBoardLoading={skillBoardLoading}
                  onStartActivity={handleStartSkillActivity}
                  onViewResult={handleViewSkillResult}
                />
              ) : null}
            </div>
          </>
        )
      ) : (
        <>
          <Navbar />
          <div className="inner-main-container">
            <Header />
            <CommonLandingPageHeader />
            {children}
            <Suspense fallback={null}>
              <CommonFooter />
            </Suspense>
          </div>
        </>
      )}
    </>
  );
};

export default MainWrapper;
