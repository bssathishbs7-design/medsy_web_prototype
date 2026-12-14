"use client";

import dynamic from "next/dynamic";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ExamPopup from "../../../../components/examPopup";

const Loader = dynamic(() => import("../../../../loading"));
const OnlinePracticeExamPage = dynamic(
  () => import("../../../../UpdateUI/Assessment/OnlinePracticeExamPage"),
  { ssr: false, loading: () => <Loader /> },
);
const OnlineProctoredExamPage = dynamic(
  () => import("../../../../UpdateUI/Assessment/OnlineProctoredExamPage"),
  { ssr: false, loading: () => <Loader /> },
);

const ONLINE_PRACTICE_EXAM_STORAGE_KEY = "vx-online-practice-exam-assessment";
const ONLINE_PROCTORED_EXAM_STORAGE_KEY = "vx-online-proctored-exam-assessment";

const getAssessmentId = (assessment) => String(
  assessment?.id || assessment?.assessmentId || assessment?.setup?.assessmentId || "",
);

const readStoredAssessment = (storageKey, routeExamId) => {
  try {
    const parsed = JSON.parse(window.sessionStorage.getItem(storageKey) || "null");
    if (!parsed || typeof parsed !== "object") return null;
    return !routeExamId || getAssessmentId(parsed) === String(routeExamId) ? parsed : null;
  } catch {
    return null;
  }
};

const Exam = () => {
  const router = useRouter();
  const params = useParams();
  const [examMode, setExamMode] = useState("loading");

  useEffect(() => {
    const routeExamId = params?.exam;
    const proctoredAssessment = readStoredAssessment(ONLINE_PROCTORED_EXAM_STORAGE_KEY, routeExamId);
    const practiceAssessment = readStoredAssessment(ONLINE_PRACTICE_EXAM_STORAGE_KEY, routeExamId);

    if (proctoredAssessment) {
      setExamMode("proctored");
      return;
    }

    if (practiceAssessment) {
      setExamMode("practice");
      return;
    }

    setExamMode("legacy");
  }, [params?.exam]);

  const exitToMyAssessment = () => {
    try {
      window.sessionStorage.removeItem(ONLINE_PROCTORED_EXAM_STORAGE_KEY)
      window.sessionStorage.removeItem(ONLINE_PRACTICE_EXAM_STORAGE_KEY)
    } catch {
      // Best-effort cleanup.
    }
    const key = params?.key
    router.push(key ? `/${key}/my-assessment` : "/my-assessment")
  }

  if (examMode === "loading") return <Loader />;

  if (examMode === "proctored") {
    return <OnlineProctoredExamPage onExit={exitToMyAssessment} />;
  }

  if (examMode === "practice") {
    return <OnlinePracticeExamPage onExit={exitToMyAssessment} />;
  }

  return (
    <div className="my-assessment-page-container">
      <ExamPopup />
    </div>
  );
};

export default Exam;
