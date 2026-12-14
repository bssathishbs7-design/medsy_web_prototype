"use client";

import React, { useMemo } from "react";
import "../../styles/scss/components/scaffoldedquestion.scss";
import {
  COGNITIVE_DOMAIN_KEYS,
  AFFECTIVE_DOMAIN_KEYS,
  PSYCHOMOTOR_DOMAIN_KEYS,
  resolveDomainTag,
} from "./doapDomainTags";

const stripHtml = (str) =>
  str ? String(str).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() : str;

const normalizeQuestionType = (question) => {
  const raw =
    question?.question_type ??
    question?.questionType ??
    question?.type ??
    question?.format ??
    "";

  if (typeof raw === "number") {
    if (raw === 1) return "mcq";
    if (raw === 2) return "descriptive";
    if (raw === 3) return "trueorfalse";
    if (raw === 4) return "fillups";
  }

  return String(raw).toLowerCase().trim();
};

const getOptions = (question) => {
  const options = question?.options ?? question?.choices ?? question?.answers;
  if (Array.isArray(options)) return options;
  return null;
};

const optionToValue = (opt) =>
  opt?.value ?? opt?.id ?? opt?.option ?? opt?.text ?? String(opt);

const optionToLabel = (opt) =>
  opt?.label ?? opt?.text ?? opt?.option ?? String(opt);

const looksLikeTrueFalseOptions = (options) => {
  if (!Array.isArray(options) || options.length !== 2) return false;
  const labels = options
    .map((opt) => String(optionToLabel(opt)).toLowerCase().trim())
    .sort();
  return labels[0] === "false" && labels[1] === "true";
};

const getTypeLabel = (question) => {
  const type = normalizeQuestionType(question);
  const options = getOptions(question);

  if (type.includes("mcq") || type.includes("multiple")) {
    return "MCQ (Multiple Choice Question)";
  }
  if (type.includes("true") || type.includes("false") || type.includes("tof")) {
    return "True or False";
  }
  if (type.includes("fill")) {
    return "Fill In The Blanks";
  }
  if (type.includes("desc") || type.includes("long") || type.includes("essay")) {
    return "Descriptive Question";
  }

  if (looksLikeTrueFalseOptions(options)) return "True or False";
  if (Array.isArray(options) && options.length)
    return "MCQ (Multiple Choice Question)";

  return "Skill Question";
};

const getRenderKind = (question) => {
  const type = normalizeQuestionType(question);
  const options = getOptions(question);

  if (type.includes("desc") || type.includes("long") || type.includes("essay")) {
    return "descriptive";
  }
  if (type.includes("fill")) return "fillups";
  if (type.includes("true") || type.includes("false") || type.includes("tof")) {
    return "trueorfalse";
  }
  if (type.includes("mcq") || type.includes("multiple")) return "mcq";

  if (looksLikeTrueFalseOptions(options)) return "trueorfalse";
  if (Array.isArray(options) && options.length) return "mcq";

  return "short";
};

const ScaffoldedQuestion = ({
  question,
  index = 0,
  value,
  onChange,
  disabled,
}) => {
  const effectiveQuestion = question && typeof question === "object" ? question : {};
  const effectiveValue = value ?? "";
  const effectiveDisabled = disabled;
  const handleChange = onChange;

  const typeLabel = useMemo(
    () => getTypeLabel(effectiveQuestion),
    [effectiveQuestion]
  );
  const kind = useMemo(
    () => getRenderKind(effectiveQuestion),
    [effectiveQuestion]
  );
  const options = useMemo(
    () => getOptions(effectiveQuestion),
    [effectiveQuestion]
  );
  const cognitive = resolveDomainTag(
    effectiveQuestion,
    COGNITIVE_DOMAIN_KEYS
  );
  const affective = resolveDomainTag(
    effectiveQuestion,
    AFFECTIVE_DOMAIN_KEYS
  );
  const psychomotor = resolveDomainTag(
    effectiveQuestion,
    PSYCHOMOTOR_DOMAIN_KEYS
  );
  const maxMark = resolveDomainTag(
    effectiveQuestion,
    ["max_mark", "max_marks", "maxMark", "maxMarks", "marks"],
    "-"
  );

  return (
    <div className="scaffolded-question-card">
      <div className="scaffolded-question-top">
        <div className="scaffolded-question-type">{typeLabel}</div>

        <div className="scaffolded-question-meta scaffolded-question-meta--desktop">
          <div className="scaffolded-question-pills">
            <span className="sq-pill">Cognitive : {cognitive}</span>
            <span className="sq-pill">Affective : {affective}</span>
            <span className="sq-pill">Psychomotor : {psychomotor}</span>
          </div>

          <span className="sq-max-mark">Max Mark : {maxMark}</span>
        </div>
      </div>

      <div className="scaffolded-question-meta scaffolded-question-meta--mobile">
        <div className="scaffolded-question-pills">
          <span className="sq-pill">Cognitive : {cognitive}</span>
          <span className="sq-pill">Affective : {affective}</span>
          <span className="sq-pill">Psychomotor : {psychomotor}</span>
        </div>

        <span className="sq-max-mark">Max Mark : {maxMark}</span>
      </div>

      <div className="scaffolded-question-text">
        {index + 1}. {stripHtml(effectiveQuestion?.text) || "No question text available"}
      </div>

      {kind === "mcq" && Array.isArray(options) && options.length > 0 && (
        <div className="sq-options" role="radiogroup">
          {options.map((opt, optIndex) => {
            const optValue = String(optionToValue(opt));
            const checked = String(effectiveValue ?? "") === optValue;
            return (
              <label
                key={`${optValue}-${optIndex}`}
                className={`sq-option ${checked ? "selected" : ""}`}
              >
                <input
                  type="radio"
                  name={`sq-${index}`}
                  value={optValue}
                  checked={checked}
                  onChange={() => handleChange?.(optValue)}
                  disabled={effectiveDisabled}
                />
                <span>{optionToLabel(opt)}</span>
              </label>
            );
          })}
        </div>
      )}

      {kind === "trueorfalse" && (
        <div className="sq-options sq-options--inline" role="radiogroup">
          {["True", "False"].map((opt) => {
            const checked = String(effectiveValue ?? "") === opt;
            return (
              <label
                key={opt}
                className={`sq-tf-option ${checked ? "selected" : ""}`}
              >
                <span>{opt}</span>
                <input
                  type="radio"
                  name={`sq-${index}`}
                  value={opt}
                  checked={checked}
                  onChange={() => handleChange?.(opt)}
                  disabled={effectiveDisabled}
                />
              </label>
            );
          })}
        </div>
      )}

      {kind === "descriptive" && (
        <textarea
          className="sq-textarea"
          value={String(effectiveValue ?? "")}
          onChange={(e) => handleChange?.(e.target.value)}
          disabled={effectiveDisabled}
          rows={8}
          placeholder="Enter your answer ...."
        />
      )}

      {(kind === "fillups" || kind === "short") && (
        <input
          className="sq-input"
          type="text"
          value={String(effectiveValue ?? "")}
          onChange={(e) => handleChange?.(e.target.value)}
          disabled={effectiveDisabled}
          placeholder="Enter your answer ...."
        />
      )}
    </div>
  );
};

export default ScaffoldedQuestion;
