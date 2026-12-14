"use client";

import { useEffect, useState } from "react";
import "./AdminLoginWarmFrame.css";

// Set per build (PROD: https://admin.medsy.ai/login). Unset = no warm-up, so QA and
// local builds never load the live admin site (QA FE-1).
const ADMIN_LOGIN_URL = process.env.NEXT_PUBLIC_ADMIN_LOGIN_URL || "";

/**
 * Starts a hidden admin-login navigation after the landing page has settled.
 * This can warm the browser cache for the admin app in the same incognito
 * session, but it cannot make an immediate click faster than the admin bundle
 * download itself.
 *
 * @returns {JSX.Element | null} Hidden iframe used only for cache warming.
 */
export default function AdminLoginWarmFrame() {
  const [shouldWarm, setShouldWarm] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !ADMIN_LOGIN_URL) return undefined;

    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (connection?.saveData) return undefined;

    const warm = () => setShouldWarm(true);
    const idleId =
      "requestIdleCallback" in window
        ? window.requestIdleCallback(warm, { timeout: 2500 })
        : window.setTimeout(warm, 1800);

    return () => {
      if ("cancelIdleCallback" in window && typeof idleId === "number") {
        window.cancelIdleCallback(idleId);
      } else {
        window.clearTimeout(idleId);
      }
    };
  }, []);

  if (!shouldWarm) return null;

  return (
    <iframe
      aria-hidden="true"
      className="admin-login-warm-frame"
      src={ADMIN_LOGIN_URL}
      tabIndex={-1}
      title="Admin login warmup"
    />
  );
}
