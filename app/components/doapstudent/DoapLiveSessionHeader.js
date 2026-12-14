"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Cookies from "js-cookie";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import ContactPageOutlinedIcon from "@mui/icons-material/ContactPageOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import Groups2OutlinedIcon from "@mui/icons-material/Groups2Outlined";
import LocalHospitalOutlinedIcon from "@mui/icons-material/LocalHospitalOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import { getYearUserDetails } from "../../helper/apicalls/course";

const miniIc = { fontSize: 18 };

function readStoredName() {
  if (typeof window === "undefined") return "";
  try {
    const raw = localStorage.getItem("name");
    if (!raw) return "";
    const parsed = JSON.parse(raw);
    return typeof parsed === "string" ? parsed : "";
  } catch {
    return "";
  }
}

export default function DoapLiveSessionHeader({
  title,
  typeLabel,
  typeClass = "interpretation",
  studentName,
  studentId,
  yearLabel,
  sgtLabel,
  onRules,
  rulesLabel = "Skill Assessment Rules",
}) {
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const token = Cookies.get("token");
    if (!token) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await getYearUserDetails(token);
        const data = await res.json().catch(() => ({}));
        if (cancelled || !res.ok) return;
        const u = data?.user;
        if (u && typeof u === "object") {
          setProfile(u);
        }
      } catch {
        /* non-blocking */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const displayName =
    studentName ||
    profile?.username ||
    readStoredName() ||
    "Assigned Student";
  const displayId = studentId || profile?.user_id || "—";
  const year = yearLabel || profile?.year || "—";
  const sgt = sgtLabel || "—";

  const tc = String(typeClass || "").toLowerCase();
  const isInterpretation = tc.includes("interpret");
  const isImage = tc.includes("image");
  let TypeIcon = DescriptionOutlinedIcon;
  if (isInterpretation) TypeIcon = LocalHospitalOutlinedIcon;
  else if (isImage) TypeIcon = ImageOutlinedIcon;

  return (
    <header className="doap-live-session-header">
      <div className="doap-live-session-header__columns">
        <div className="doap-live-session-header__left">
          <span className="doap-live-session-badge">LIVE EXAM SESSION</span>
          <h2 className="doap-live-session-title">{title}</h2>
          <p className="doap-live-session-desc">
            Monitored student attempt in progress. Review the active session
            details before continuing the response flow.
          </p>
          <span
            className={`doap-live-type-chip doap-live-type-chip--${String(typeClass).toLowerCase()}`}
          >
            <TypeIcon
              className="doap-live-type-chip__ic"
              sx={{ fontSize: 16 }}
              aria-hidden
            />
            {typeLabel}
          </span>
        </div>

        <div className="doap-live-session-header__right">
          <div className="doap-live-session-header__right-head">
            <span className="doap-live-monitoring-pill">
              <span className="doap-live-monitoring-pill__live" aria-hidden />
              LIVE MONITORING
            </span>
          </div>
          <div className="doap-live-session-header__grid">
            <div className="doap-live-mini-card">
              <span className="doap-live-mini-card__ic" aria-hidden>
                <PersonOutlineOutlinedIcon sx={miniIc} />
              </span>
              <div className="doap-live-mini-card__body">
                <span className="doap-live-mini-card__label">STUDENT NAME</span>
                <span className="doap-live-mini-card__value">{displayName}</span>
              </div>
            </div>
            <div className="doap-live-mini-card">
              <span className="doap-live-mini-card__ic" aria-hidden>
                <ContactPageOutlinedIcon sx={miniIc} />
              </span>
              <div className="doap-live-mini-card__body">
                <span className="doap-live-mini-card__label">STUDENT ID</span>
                <span className="doap-live-mini-card__value">{displayId}</span>
              </div>
            </div>
            <div className="doap-live-mini-card">
              <span className="doap-live-mini-card__ic" aria-hidden>
                <SchoolOutlinedIcon sx={miniIc} />
              </span>
              <div className="doap-live-mini-card__body">
                <span className="doap-live-mini-card__label">YEAR</span>
                <span className="doap-live-mini-card__value">{year}</span>
              </div>
            </div>
            <div className="doap-live-mini-card">
              <span className="doap-live-mini-card__ic" aria-hidden>
                <Groups2OutlinedIcon sx={miniIc} />
              </span>
              <div className="doap-live-mini-card__body">
                <span className="doap-live-mini-card__label">SGT</span>
                <span className="doap-live-mini-card__value">{sgt}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {typeof onRules === "function" && (
        <button
          type="button"
          className="doap-live-rules-link"
          onClick={onRules}
        >
          <Image
            src="/assests/svg/emergencyhome.svg"
            alt=""
            width={16}
            height={16}
          />
          {rulesLabel}
        </button>
      )}
    </header>
  );
}
