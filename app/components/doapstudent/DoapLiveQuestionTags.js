"use client";

import React from "react";
import WarningAmberOutlined from "@mui/icons-material/WarningAmberOutlined";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import {
  COGNITIVE_DOMAIN_KEYS,
  AFFECTIVE_DOMAIN_KEYS,
  PSYCHOMOTOR_DOMAIN_KEYS,
  resolveDomainTag,
} from "./doapDomainTags";
import { formatMaxMarkDisplay } from "./doapMarksUtils";

const CRITICALITY_KEYS = [
  "criticality",
  "criticality_level",
  "criticalityLevel",
  "critical",
];

function abbrevDomain(val, fallback = "N/A") {
  const s = val === null || val === undefined ? "" : String(val).trim();
  if (!s || s === "N/A") return fallback;
  return s.length > 24 ? `${s.slice(0, 22)}…` : s;
}

/**
 * Compact domain / marks tag row for live exam UI (matches DOAP student mocks).
 */
export default function DoapLiveQuestionTags({ question }) {
  if (!question || typeof question !== "object") return null;

  const cog = abbrevDomain(resolveDomainTag(question, COGNITIVE_DOMAIN_KEYS));
  const aff = abbrevDomain(resolveDomainTag(question, AFFECTIVE_DOMAIN_KEYS));
  const psy = abbrevDomain(resolveDomainTag(question, PSYCHOMOTOR_DOMAIN_KEYS));
  const crit = abbrevDomain(
    resolveDomainTag(question, CRITICALITY_KEYS),
    "N/A"
  );
  const marks = formatMaxMarkDisplay(question);

  return (
    <div className="doap-live-q-tags" role="list">
      <span className="doap-live-q-tag doap-live-q-tag--cog" role="listitem">
        <span className="doap-live-q-tag__abbr">COG</span>
        <span className="doap-live-q-tag__val">{cog}</span>
      </span>
      <span className="doap-live-q-tag doap-live-q-tag--aff" role="listitem">
        <span className="doap-live-q-tag__abbr">AFF</span>
        <span className="doap-live-q-tag__val">{aff}</span>
      </span>
      <span className="doap-live-q-tag doap-live-q-tag--psy" role="listitem">
        <span className="doap-live-q-tag__abbr">PSY</span>
        <span className="doap-live-q-tag__val">{psy}</span>
      </span>
      <span
        className="doap-live-q-tag doap-live-q-tag--crit"
        role="listitem"
      >
        <WarningAmberOutlined
          className="doap-live-q-tag__warn-ic"
          sx={{ fontSize: 16 }}
          aria-hidden
        />
        <span className="doap-live-q-tag__crit-label">CRITICALITY</span>
        <span className="doap-live-q-tag__val">{crit}</span>
      </span>
      <span className="doap-live-q-tag doap-live-q-tag--marks" role="listitem">
        <AccessTimeOutlinedIcon
          sx={{ fontSize: 16, opacity: 0.85 }}
          aria-hidden
        />
        <span className="doap-live-q-tag__marks-num">{marks}</span>
        <span className="doap-live-q-tag__marks-lbl">MARKS</span>
      </span>
    </div>
  );
}
