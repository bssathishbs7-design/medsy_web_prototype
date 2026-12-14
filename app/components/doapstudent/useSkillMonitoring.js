"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Pauses the exam UI on focus loss (tab switch / minimize) with counters; resume continues without submit.
 */
export function useSkillMonitoring({ enabled, openSuccessPopup }) {
  const [pauseOpen, setPauseOpen] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);
  const [stats, setStats] = useState({
    warnings: 0,
    tabSwitches: 0,
    fullscreenExits: 0,
  });
  const hiddenWhileActiveRef = useRef(false);

  const resume = useCallback(() => {
    setPauseOpen(false);
    setToastOpen(false);
  }, []);

  useEffect(() => {
    if (!enabled || openSuccessPopup) return;

    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        hiddenWhileActiveRef.current = true;
        setStats((s) => ({
          ...s,
          tabSwitches: s.tabSwitches + 1,
          warnings: s.warnings + 1,
        }));
        return;
      }
      if (
        document.visibilityState === "visible" &&
        hiddenWhileActiveRef.current
      ) {
        hiddenWhileActiveRef.current = false;
        setPauseOpen(true);
        setToastOpen(true);
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, [enabled, openSuccessPopup]);

  useEffect(() => {
    if (!enabled || openSuccessPopup) return;

    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setStats((s) => ({
          ...s,
          fullscreenExits: s.fullscreenExits + 1,
          warnings: s.warnings + 1,
        }));
      }
    };

    document.addEventListener("fullscreenchange", onFsChange);
    return () =>
      document.removeEventListener("fullscreenchange", onFsChange);
  }, [enabled, openSuccessPopup]);

  return {
    pauseOpen,
    setPauseOpen,
    toastOpen,
    setToastOpen,
    stats,
    resume,
  };
}
