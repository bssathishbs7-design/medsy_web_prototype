import { Fragment, useEffect, useId, useRef, useState } from "react";
import { ArrowLeft, Award, BarChart3, X } from "../../components/icons.jsx";
import "../css/competency-analytics.css";

/* Competency analytics for Learn & Practice: scoring helpers, tag analytics, graphs and the page, kept in one module. */

// Icons this page needs that the shared icon set does not provide.
const ICON_PATHS = {
  ClipboardCheck: [
    "M9 2h6a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Z",
    "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2",
    "m9 14 2 2 4-4",
  ],
  FileQuestion: [
    "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z",
    "M14 2v6h6",
    "M9.5 11.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.4",
    "M12 18h.01",
  ],
  GraduationCap: [
    "M22 10 12 5 2 10l10 5 10-5Z",
    "M6 12v5c0 1 2.7 3 6 3s6-2 6-3v-5",
    "M22 10v6",
  ],
  RefreshCw: [
    "M3 12a9 9 0 0 1 15-6.7L21 8",
    "M21 3v5h-5",
    "M21 12a9 9 0 0 1-15 6.7L3 16",
    "M3 21v-5h5",
  ],
  Target: [
    "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z",
    "M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12Z",
    "M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  ],
  TrendingUp: ["m22 7-8.5 8.5-5-5L2 17", "M16 7h6v6"],
};
const makeIcon = (name) =>
  function Icon({ size = 16, strokeWidth = 2, ...props }) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        {...props}
      >
        {ICON_PATHS[name].map((path) => (
          <path key={path} d={path} />
        ))}
      </svg>
    );
  };
const ClipboardCheck = makeIcon("ClipboardCheck");
const FileQuestion = makeIcon("FileQuestion");
const GraduationCap = makeIcon("GraduationCap");
const RefreshCw = makeIcon("RefreshCw");
const Target = makeIcon("Target");
const TrendingUp = makeIcon("TrendingUp");

/* ---------- Question metadata ---------- */

/** Shared question classification and marks rules used by practice scoring and analytics. */
const getQuestionType = (question = {}) => {
  const type = String(
    question.type ?? question.questionType ?? "",
  ).toLowerCase();
  if (type.includes("mcq") || type.includes("multiple")) return "MCQ";
  if (type.includes("laq") || type.includes("long")) return "LAQs";
  if (type.includes("saq") || type.includes("short")) return "SAQs";
  return question.options?.length ? "MCQ" : "Practice";
};

const parseMarksValue = (value) => {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  const match = String(value ?? "").match(/\d+(\.\d+)?/);
  return match ? Number(match[0]) : 0;
};

const getQuestionMarks = (question = {}) => {
  const directMarks = [
    question.marks,
    question.mark,
    question.totalMarks,
    question.maximumMarks,
    question.marksText,
  ]
    .map(parseMarksValue)
    .find((marks) => marks > 0);

  if (directMarks) return directMarks;

  const sectionMarks = Array.isArray(question.descriptiveSections)
    ? question.descriptiveSections.reduce(
        (total, section) => total + parseMarksValue(section?.marks),
        0,
      )
    : 0;

  if (sectionMarks > 0) return sectionMarks;

  const type = getQuestionType(question);
  if (type === "MCQ") return 1;
  if (type === "SAQs") return 8;
  if (type === "LAQs") return 10;
  return 0;
};

/**
 * Count top-level questions and available marks by type; parts belong to their parent.
 * @param {{questions?: object[], mcq?: number, saqs?: number, laqs?: number}} session
 * @returns {{mcq: {count: number, total: number}, saqs: {count: number, total: number}, laqs: {count: number, total: number}}}
 */
function getPracticeQuestionBreakdown(session = {}) {
  const result = {
    mcq: { count: 0, total: 0 },
    saqs: { count: 0, total: 0 },
    laqs: { count: 0, total: 0 },
  };
  for (const question of session.questions ?? []) {
    const entry = result[getQuestionType(question).toLowerCase()];
    if (!entry) continue;
    entry.count += 1;
    entry.total += getQuestionMarks(question);
  }
  if (!session.questions?.length) {
    for (const [key, type] of [
      ["mcq", "MCQ"],
      ["saqs", "SAQs"],
      ["laqs", "LAQs"],
    ]) {
      result[key].count = Math.max(0, Number(session[key]) || 0);
      result[key].total = result[key].count * getQuestionMarks({ type });
    }
  }
  return result;
}

/* ---------- Tag analytics ---------- */

/** Question coverage, not marks: each question is counted once per completed attempt. */
const PRACTICE_TAG_GROUPS = {
  cognitiveLevel: [
    ["Remember", "remember|recall"],
    ["Evaluate", "evaluate"],
    ["Apply", "apply|application"],
    ["Analyse", "analyse|analyze|analysis"],
    ["Understand", "understand|comprehension"],
  ],
  thinkingLevel: [
    [
      "HoT - Higher order thinking",
      "hot|hot higher order thinking|higher order thinking|higher order",
    ],
    [
      "LoT - Lower order thinking",
      "lot|lot lower order thinking|lower order thinking|lower order",
    ],
  ],
  cognitiveFunction: [
    ["Pattern Recognition", "pattern recognition"],
    [
      "Attention & Cue Detection",
      "attention & cue detection|attention and cue detection|attention|cue detection",
    ],
    ["Working Memory", "working memory"],
    [
      "Prioritization/Executive Function",
      "prioritization/executive function|prioritisation/executive function|prioritization|prioritisation|executive function",
    ],
    [
      "Judgement & Decision Making",
      "judgement & decision making|judgment & decision making|judgement and decision making|judgment and decision making|decision making",
    ],
    [
      "Metacognition (Reflection)",
      "metacognition (reflection)|metacognition|reflection",
    ],
  ],
  skillFocus: [
    ["Diagnosis", "diagnosis|identification"],
    ["Investigation", "investigation"],
    ["Treatment", "treatment"],
    ["Management", "management"],
    ["Prognosis", "prognosis"],
    ["Prevention", "prevention"],
    ["Knowledge", "knowledge|concept explanation|structured explanation"],
    ["Data Interpretation", "data interpretation"],
    ["Risk Assessment", "risk assessment"],
    ["Ethics", "ethics"],
    ["Communication", "communication|professional communication"],
    ["Patient Safety", "patient safety"],
    [
      "Regulations or Protocols",
      "regulations or protocols|regulations|protocols",
    ],
  ],
};
const fields = {
  cognitiveLevel: [
    "cognitiveLevel",
    "bloomLevel",
    "bloomsLevel",
    "bloomsTaxonomy",
    "taxonomyLevel",
  ],
  thinkingLevel: ["thinkingLevel", "thinking", "cognitionLevel"],
  cognitiveFunction: ["cognitiveFunction"],
  skillFocus: ["skillFocus"],
};
const normalise = (value) =>
  String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[\u2013\u2014-]/g, " ")
    .replace(/\s+/g, " ");
const values = (value) =>
  (Array.isArray(value) ? value : String(value ?? "").split(/[,;|]/))
    .map(normalise)
    .filter(Boolean);

/** Prefer explicit parent tags, then collect tags from descriptive leaves without counting parts as questions. */
function questionTags(question, key) {
  const direct = fields[key].flatMap((field) => values(question?.[field]));
  if (direct.length) return direct;
  return ["descriptiveSections", "subQuestions", "children"].flatMap((field) =>
    Array.isArray(question?.[field])
      ? question[field].flatMap((part) => questionTags(part, key))
      : [],
  );
}

/** Restore omitted tag fields from the original question-bank records when available. */
function enrichPracticeTagSession(session, sources = []) {
  const byId = new Map();
  for (const source of sources)
    for (const id of [
      source?.id,
      source?.originalQuestionId,
      source?.questionId,
    ]) {
      if (id != null && !byId.has(String(id))) byId.set(String(id), source);
    }
  return {
    ...session,
    questions: (session.questions ?? []).map((question) => {
      const source = [
        question.originalQuestionId,
        question.id,
        question.questionId,
      ]
        .map((id) => byId.get(String(id)))
        .find(Boolean);
      if (!source) return question;
      return Object.fromEntries(
        [...new Set([...Object.keys(source), ...Object.keys(question)])].map(
          (key) => {
            const current = question[key];
            const missing =
              current == null ||
              current === "" ||
              (Array.isArray(current) && !current.length);
            return [key, missing ? source[key] : current];
          },
        ),
      );
    }),
  };
}

/** Repair fully unclassified legacy dimensions only; preserve populated historical snapshots. */
function resolvePracticeTagSnapshot(saved, session) {
  const recovered = getPracticeTagSnapshot(session);
  if (!saved) return recovered;
  if (saved.total !== recovered.total) return saved;
  return {
    ...saved,
    groups: Object.fromEntries(
      Object.keys(PRACTICE_TAG_GROUPS).map((key) => {
        const previous = saved.groups?.[key];
        const hasTags = Object.values(previous?.counts ?? {}).some(
          (count) => count > 0,
        );
        return [key, hasTags ? previous : recovered.groups[key]];
      }),
    ),
  };
}

/**
 * Snapshot explicit question tags without inferring classifications from marks or type.
 * @param {{questions?: object[], mcq?: number, saqs?: number, laqs?: number}} session
 * @returns {{total: number, groups: Object<string, {counts: Object<string, number>, unclassified: number}>}}
 */
function getPracticeTagSnapshot(session = {}) {
  const questions = Array.isArray(session.questions) ? session.questions : [];
  const total =
    questions.length ||
    ["mcq", "saqs", "laqs"].reduce(
      (sum, key) => sum + Math.max(0, Number(session[key]) || 0),
      0,
    );
  const groups = Object.fromEntries(
    Object.entries(PRACTICE_TAG_GROUPS).map(([key, definitions]) => {
      const counts = Object.fromEntries(
        definitions.map(([label]) => [label, 0]),
      );
      let unclassified = total - questions.length;
      for (const question of questions) {
        const tags = questionTags(question, key);
        const matches = new Set(
          definitions
            .filter(([label, aliases]) =>
              tags.some((tag) =>
                [label, ...aliases.split("|")].some(
                  (alias) => normalise(alias) === tag,
                ),
              ),
            )
            .map(([label]) => label),
        );
        if (
          key === "cognitiveLevel" &&
          tags.some((tag) => ["create", "creation"].includes(tag))
        )
          matches.add("Create");
        // Preserve explicitly tagged additional skill categories instead of silently dropping them.
        if (key === "skillFocus")
          for (const tag of tags) {
            if (
              !definitions.some(([label, aliases]) =>
                [label, ...aliases.split("|")].some(
                  (alias) => normalise(alias) === tag,
                ),
              ) &&
              ![
                "n/a",
                "none",
                "unknown",
                "unclassified",
                "not specified",
              ].includes(tag)
            )
              matches.add(tag.charAt(0).toUpperCase() + tag.slice(1));
          }
        // Thinking is mutually exclusive; contradictory tags are unclassified.
        if (!matches.size || (key === "thinkingLevel" && matches.size > 1))
          unclassified += 1;
        else
          for (const label of matches) counts[label] = (counts[label] || 0) + 1;
      }
      return [key, { counts, unclassified }];
    }),
  );
  return { total, groups };
}

/** Aggregate persisted snapshots; percentages use all questions, including unclassified ones. */
function buildPracticeTagAnalytics(snapshots = []) {
  const total = snapshots.reduce((sum, snapshot) => sum + snapshot.total, 0);
  return Object.fromEntries(
    Object.entries(PRACTICE_TAG_GROUPS).map(([key, definitions]) => {
      const counts = Object.fromEntries(
        definitions.map(([label]) => [label, 0]),
      );
      let unclassified = 0;
      for (const snapshot of snapshots) {
        const group = snapshot.groups[key];
        unclassified += group?.unclassified ?? snapshot.total;
        for (const [label, count] of Object.entries(group?.counts ?? {})) {
          const canonical =
            definitions.find(([name, aliases]) =>
              [name, ...aliases.split("|")].some(
                (alias) => normalise(alias) === normalise(label),
              ),
            )?.[0] ?? label;
          counts[canonical] = (counts[canonical] || 0) + count;
        }
      }
      return [
        key,
        {
          total,
          unclassified,
          items: Object.entries(counts).map(([label, value]) => ({
            label,
            value,
            percentage: total ? Math.round((value / total) * 100) : 0,
          })),
        },
      ];
    }),
  );
}

/** Complete older five-category payloads at the display boundary without changing saved results. */
function completePracticeTagAnalytics(analytics = {}) {
  return Object.fromEntries(
    Object.entries(PRACTICE_TAG_GROUPS).map(([key, definitions]) => {
      const group = analytics[key] ?? { total: 0, unclassified: 0, items: [] };
      const existing = new Map(
        (group.items ?? []).map((item) => [normalise(item.label), item]),
      );
      const items = definitions.map(([label, aliases]) => {
        const candidate = [label, ...aliases.split("|")]
          .map(normalise)
          .find((alias) => existing.has(alias));
        const item = candidate
          ? existing.get(candidate)
          : { value: 0, percentage: 0 };
        if (candidate) existing.delete(candidate);
        return { ...item, label };
      });
      return [key, { ...group, items: [...items, ...existing.values()] }];
    }),
  );
}

/* ---------- Competency analytics data ---------- */

/** @typedef {{id: string, practice: string, attemptedAt: string, obtained: number, total: number, mcq: number, saqs: number, laqs: number, questionBreakdown: Object<string, {count: number, total: number}>}} AnalyticsAttempt */

/** Migrate legacy completed sessions using the same scoring functions as practice review. */
export function restoreCompletedPracticeHistory(
  card,
  sessions,
  scoreSession,
  totalMarks,
) {
  return {
    ...card,
    practiceSessions: sessions.map((session) => {
      const original =
        card.practiceSessions?.find(
          (item) => String(item.id) === String(session.id),
        ) ?? {};
      session = { ...original, ...session };
      const history = session.practiceAttemptHistory ?? [];
      const completed =
        session.practiceSubmitted ||
        ["completed", "expired"].includes(
          String(session.status).trim().toLowerCase(),
        );
      if (history.length || !completed) return session;
      const score = scoreSession(session);
      return {
        ...session,
        practiceAttemptHistory: [
          {
            ...score,
            tagSnapshot: getPracticeTagSnapshot(session),
            questionBreakdown: getPracticeQuestionBreakdown(session),
            id: `${session.id}-legacy-completed`,
            status: session.status === "Expired" ? "Expired" : "Completed",
            attemptedAt: session.attemptedAt || session.completedAt || "",
            total: totalMarks(session, score.total),
            answers: session.practiceAnswers ?? {},
            tryLaterKeys: session.practiceTryLaterKeys ?? [],
          },
        ],
      };
    }),
  };
}

/** Normalise saved completed attempts without including the current retake draft. */
function buildCompetencyAnalytics(card = {}, questionSources = []) {
  const sessions = (
    Array.isArray(card.practiceSessions) ? card.practiceSessions : []
  ).map((session) => enrichPracticeTagSession(session, questionSources));
  const attempts = sessions
    .flatMap((session, index) =>
      (Array.isArray(session.practiceAttemptHistory)
        ? session.practiceAttemptHistory
        : []
      )
        .filter(
          (record) =>
            record &&
            (!record.status ||
              ["completed", "expired"].includes(
                String(record.status).toLowerCase(),
              )),
        )
        .sort(
          (a, b) =>
            (Date.parse(a.attemptedAt) || 0) - (Date.parse(b.attemptedAt) || 0),
        )
        .map((record, recordIndex) => ({
          id: String(record.id ?? `${session.id}-${recordIndex}`),
          practice: `Practice ${session.practiceNo || index + 1}`,
          attemptNumber: recordIndex + 1,
          attemptedAt: record.attemptedAt || "",
          obtained: Math.max(0, Number(record.obtained) || 0),
          total: Math.max(0, Number(record.total) || 0),
          mcq: Math.max(0, Number(record.mcq) || 0),
          saqs: Math.max(0, Number(record.saqs) || 0),
          laqs: Math.max(0, Number(record.laqs) || 0),
          tagSnapshot: resolvePracticeTagSnapshot(record.tagSnapshot, session),
          questionBreakdown:
            record.questionBreakdown ?? getPracticeQuestionBreakdown(session),
          types: ["MCQ", "SAQ", "LAQ"]
            .filter(
              (_, typeIndex) =>
                Number(session[["mcq", "saqs", "laqs"][typeIndex]]) > 0,
            )
            .join(", "),
        })),
    )
    .sort(
      (a, b) =>
        (Date.parse(a.attemptedAt) || 0) - (Date.parse(b.attemptedAt) || 0),
    );
  const breakdown = ["mcq", "saqs", "laqs"].map((key, index) => ({
    label: ["MCQ", "SAQ", "LAQ"][index],
    ...attempts.reduce(
      (sum, attempt) => ({
        obtained: sum.obtained + attempt[key],
        total: sum.total + (attempt.questionBreakdown[key]?.total || 0),
        count: sum.count + (attempt.questionBreakdown[key]?.count || 0),
      }),
      { obtained: 0, total: 0, count: 0 },
    ),
  }));
  return {
    code: card.competencyCode || "",
    name: card.competencyName || "",
    practiceCount: sessions.length,
    attempts,
    breakdown,
    tagAnalytics: buildPracticeTagAnalytics(
      attempts.map((attempt) => attempt.tagSnapshot),
    ),
  };
}

/** Async adapter for future API integration. @returns {Promise<ReturnType<typeof buildCompetencyAnalytics>>} */
async function getCompetencyAnalytics(card) {
  const sources = [];
  if (typeof window !== "undefined") {
    for (const key of [
      "vx-question-bank-published-questions",
      "vx-question-bank-uploaded-questions",
      "vx-question-bank-questions",
    ]) {
      try {
        const records = JSON.parse(window.localStorage.getItem(key) || "[]");
        if (Array.isArray(records)) sources.push(...records);
      } catch {
        /* A damaged storage entry must not prevent analytics from loading. */
      }
    }
  }
  return buildCompetencyAnalytics(card, sources);
}

/* ---------- Graphs ---------- */

/** @param {{items: Array<{label: string, value: number, percentage: number}>, label?: string}} props All categories, including zero values, and their accessible chart name. */
function SkillFocusCoverageGraph({ items, label = "Skill focus coverage" }) {
  const root = useRef(null);
  const tooltipId = useId();
  const [width, setWidth] = useState(800);
  const [active, setActive] = useState(null);
  useEffect(() => {
    const element = root.current;
    const measure = () => setWidth(Math.max(1, element.clientWidth));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    const dismiss = (event) => {
      if (!element.contains(event.target)) setActive(null);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => {
      observer.disconnect();
      document.removeEventListener("pointerdown", dismiss);
    };
  }, []);
  const plotWidth = Math.max(1, width - 48);
  const columnWidth = plotWidth / Math.max(1, items.length);
  // Stagger short labels on narrow screens without splitting or scrolling the graph.
  const labelRows = Math.min(
    items.length || 1,
    Math.max(1, Math.ceil(56 / columnWidth)),
  );
  const labelWidth = columnWidth * labelRows;
  const characterLimit = Math.max(
    3,
    Math.min(6, Math.floor(labelWidth / 7) - 1),
  );
  const chartHeight = 168 + labelRows * 40;
  const points = items.map((item, i) => ({
    ...item,
    x: 36 + (i + 0.5) * columnWidth,
    y: 160 - Math.max(0, Math.min(100, item.percentage)) * 1.4,
  }));
  const activePoint = points.find((point) => point.label === active);
  const line = points
    .map((point, i) => (i ? " L " : "M ") + point.x + " " + point.y)
    .join("");
  const area = points.length
    ? line + " L " + points.at(-1).x + " 160 L " + points[0].x + " 160 Z"
    : "";
  const tooltipWidth = Math.min(208, width);
  return (
    <div
      ref={root}
      className="skill-coverage clg-skill-content"
      aria-label={label}
    >
      <svg
        viewBox={"0 0 " + width + " " + chartHeight}
        role="group"
        aria-label={label + ": all categories in one chart"}
      >
        {[0, 20, 40, 60, 80, 100].map((value) => (
          <g key={value} aria-hidden="true">
            <line
              className="skill-coverage-grid"
              x1="36"
              x2={width - 12}
              y1={160 - value * 1.4}
              y2={160 - value * 1.4}
            />
            <text x="28" y={164 - value * 1.4} textAnchor="end">
              {value}%
            </text>
          </g>
        ))}
        <path className="skill-coverage-area" d={area} />
        <path className="skill-coverage-line" d={line} />
        {points.map((point, index) => {
          const labelY = 184 + (index % labelRows) * 40;
          const shortLabel =
            point.label.length > characterLimit
              ? point.label.slice(0, characterLimit) + "…"
              : point.label;
          const labelX = Math.max(
            labelWidth / 2,
            Math.min(width - labelWidth / 2, point.x),
          );
          return (
            <g
              key={point.label}
              tabIndex={0}
              className={
                "skill-coverage-point " +
                (active === point.label ? "is-active" : "")
              }
              onPointerEnter={() => setActive(point.label)}
              onPointerLeave={(event) => {
                if (document.activeElement !== event.currentTarget)
                  setActive(null);
              }}
              onFocus={() => setActive(point.label)}
              onBlur={() => setActive(null)}
              onClick={() => setActive(point.label)}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setActive(null);
                  event.stopPropagation();
                }
              }}
              aria-describedby={active === point.label ? tooltipId : undefined}
              aria-label={
                point.label +
                ": " +
                point.percentage +
                " percent, " +
                point.value +
                " questions"
              }
            >
              <circle
                className="skill-coverage-hit"
                cx={point.x}
                cy={point.y}
                r="10"
              />
              <circle
                cx={point.x}
                cy={point.y}
                r={active === point.label ? 5 : 3}
              />
              <text
                className="skill-coverage-label"
                x={labelX}
                y={labelY}
                textAnchor="middle"
              >
                {shortLabel}
              </text>
              <text x={labelX} y={labelY + 16} textAnchor="middle">
                {point.percentage}%
              </text>
            </g>
          );
        })}
      </svg>
      {activePoint && (
        <div
          id={tooltipId}
          role="tooltip"
          className="skill-coverage-tooltip"
          style={{
            width: tooltipWidth,
            left: Math.max(
              0,
              Math.min(width - tooltipWidth, activePoint.x - tooltipWidth / 2),
            ),
            top: Math.max(0, activePoint.y - 76),
          }}
        >
          <strong>{activePoint.label}</strong>
          <span>
            {activePoint.percentage}% · {activePoint.value}{" "}
            {activePoint.value === 1 ? "Question" : "Questions"}
          </span>
        </div>
      )}
    </div>
  );
}

const clamp = (value) => Math.max(0, Math.min(100, Number(value) || 0));
const MASTERY_LABELS = {
  "Direct Comprehension": "Direct",
  "Reasoning Skills": "Reasoning",
  "Critical Thinking": "Critical",
  Application: "Application",
};
const MASTERY_COLORS = ["#0f6844", "#bd8734", "#5c8cb7", "#7c73b6"];

function PanelHeading({ icon, title, subtitle, action }) {
  const Icon = icon;
  return (
    <header className="aoa-panel-heading">
      <span className="aoa-panel-icon">
        <Icon size={17} />
      </span>
      <span>
        <strong>{title}</strong>
        <small>{subtitle}</small>
      </span>
      {action}
    </header>
  );
}

function EmptyGraph({ label = "No tagged questions available" }) {
  return (
    <div className="aoa-empty-inline">
      <FileQuestion size={20} />
      {label}
    </div>
  );
}

function MasteryGaugeGraph({ items }) {
  const [hoverLabel, setHoverLabel] = useState(null);
  if (!items.length || !items.some((item) => Number(item.value) > 0))
    return <EmptyGraph />;
  const total = items.reduce((sum, item) => sum + item.value, 0);
  const largestItem = items.reduce(
    (largest, item) =>
      item.percentage > (largest?.percentage || -1) ? item : largest,
    null,
  );
  const segments = items.map((item, index) => {
    const start = items
      .slice(0, index)
      .reduce((sum, previousItem) => sum + clamp(previousItem.percentage), 0);
    return {
      ...item,
      displayLabel: MASTERY_LABELS[item.label] || item.label,
      start,
      color: MASTERY_COLORS[index % MASTERY_COLORS.length],
    };
  });
  const activeSegment =
    segments.find((item) => item.label === hoverLabel) ||
    largestItem ||
    segments[0];

  return (
    <div
      className="aoa-mastery-gauge"
      style={{ "--mastery-color": activeSegment.color }}
    >
      <div
        className="aoa-mastery-hero"
        aria-label={`Progress Based Mastery: ${total} questions`}
      >
        <div className="aoa-mastery-visual">
          <svg
            viewBox="0 0 220 220"
            role="img"
            aria-label={`Progress Based Mastery: ${total} questions`}
          >
            <circle className="aoa-mastery-track" cx="110" cy="110" r="78" />
            {segments.map((item) => {
              const segmentLength = Math.max(0, clamp(item.percentage) - 1.5);
              return item.percentage > 0 ? (
                <circle
                  key={item.label}
                  className={`aoa-mastery-segment ${activeSegment.label === item.label ? "is-active" : ""}`}
                  style={{ "--segment-color": item.color }}
                  cx="110"
                  cy="110"
                  r="78"
                  pathLength="100"
                  strokeDasharray={`${segmentLength} ${100 - segmentLength}`}
                  strokeDashoffset={-item.start}
                  tabIndex="0"
                  onMouseEnter={() => setHoverLabel(item.label)}
                  onMouseLeave={() => setHoverLabel(null)}
                  onFocus={() => setHoverLabel(item.label)}
                  onBlur={() => setHoverLabel(null)}
                >
                  <title>{`${item.displayLabel}: ${item.value} questions · ${item.percentage}%`}</title>
                </circle>
              ) : null;
            })}
          </svg>
          <div className="aoa-mastery-reading">
            <span>Your mastery</span>
            <strong>{activeSegment.percentage}%</strong>
          </div>
          {hoverLabel && (
            <div className="aoa-mastery-tooltip" role="status">
              <strong>{activeSegment.displayLabel}</strong>
              <span>
                {activeSegment.value} question
                {activeSegment.value === 1 ? "" : "s"} ·{" "}
                {activeSegment.percentage}%
              </span>
            </div>
          )}
        </div>
      </div>
      <div className="aoa-mastery-legend" aria-label="Mastery category summary">
        {segments.map((item) => (
          <span key={item.label} style={{ "--segment-color": item.color }}>
            <i />
            <em>{item.displayLabel}</em>
            <b>{item.percentage}%</b>
          </span>
        ))}
      </div>
    </div>
  );
}

function ThinkingGaugeGraph({ items, coverage = false }) {
  const [selectedLabel, setSelectedLabel] = useState(null);
  const [previewLabel, setPreviewLabel] = useState(null);
  if (
    !items.length ||
    (!coverage && !items.some((item) => Number(item.value) > 0))
  )
    return <EmptyGraph />;
  const hotItem =
    items.find((item) => /hot|higher/i.test(item.label)) || items[0];
  const SummaryElement = coverage ? "div" : "button";
  const activeItem = coverage
    ? hotItem
    : items.find((item) => item.label === previewLabel) ||
      items.find((item) => item.label === selectedLabel) ||
      hotItem;
  const gaugePercentage = Math.max(
    0,
    Math.min(100, activeItem?.percentage || 0),
  );
  const isHot = /hot|higher/i.test(activeItem?.label || "");
  const gaugeColor = isHot ? "#35c8a4" : "#dfb34c";
  const classifiedCount = items.reduce((sum, item) => sum + item.value, 0);
  const needlePercentage =
    coverage && classifiedCount
      ? (hotItem.value / classifiedCount) * 100
      : gaugePercentage;
  const angle = -180 + needlePercentage * 1.8;
  const arcLength = 314.16;
  const progressLength = (gaugePercentage / 100) * arcLength;
  const gaugeTicks = [0, 25, 50, 75, 100].map((value) => {
    const angleRadians = Math.PI - (value / 100) * Math.PI;
    const outerRadius = 112;
    const innerRadius = value === 50 ? 96 : 101;
    return {
      value,
      x1: 130 + Math.cos(angleRadians) * outerRadius,
      y1: 130 - Math.sin(angleRadians) * outerRadius,
      x2: 130 + Math.cos(angleRadians) * innerRadius,
      y2: 130 - Math.sin(angleRadians) * innerRadius,
    };
  });

  return (
    <div className="aoa-thinking-gauge">
      <div
        className={`aoa-gauge-visual ${isHot ? "is-hot" : "is-lot"} ${coverage && !classifiedCount ? "is-unclassified" : ""}`}
        style={{
          "--gauge-color": gaugeColor,
          "--gauge-angle": `${angle}deg`,
          "--gauge-offset": progressLength,
          "--gauge-arc": arcLength,
        }}
      >
        <svg
          viewBox="0 0 260 160"
          role="img"
          aria-label={`${activeItem?.label || "Thinking level"} ${gaugePercentage}%`}
        >
          <path
            className="aoa-gauge-track"
            d="M 30 130 A 100 100 0 0 1 230 130"
          />
          <path
            visibility={coverage && !classifiedCount ? "hidden" : undefined}
            key={`arc-${activeItem?.label}`}
            className="aoa-gauge-progress"
            d="M 30 130 A 100 100 0 0 1 230 130"
            strokeDasharray={`${progressLength} ${arcLength}`}
          />
          <g className="aoa-gauge-ticks" aria-hidden="true">
            {gaugeTicks.map((tick) => (
              <line
                key={tick.value}
                x1={tick.x1}
                y1={tick.y1}
                x2={tick.x2}
                y2={tick.y2}
              />
            ))}
          </g>
          <line
            visibility={coverage && !classifiedCount ? "hidden" : undefined}
            key={`needle-${activeItem?.label}`}
            className="aoa-gauge-needle"
            x1="130"
            y1="130"
            x2="188"
            y2="130"
          />
          <circle className="aoa-gauge-hub" cx="130" cy="130" r="8" />
          <text className="aoa-gauge-end-label" x="25" y="153">
            LoT
          </text>
          <text className="aoa-gauge-mid-label" x="130" y="13">
            Balanced
          </text>
          <text className="aoa-gauge-end-label" x="235" y="153">
            HoT
          </text>
        </svg>
        <div className="aoa-gauge-reading">
          {coverage ? (
            <em>
              {classifiedCount
                ? "Higher order thinking coverage"
                : "Unclassified"}
            </em>
          ) : (
            <>
              <em>Current thinking focus</em>
              <strong>{gaugePercentage}%</strong>
            </>
          )}
        </div>
      </div>
      <div className="aoa-gauge-breakdown" aria-label="Thinking level summary">
        {items.map((item, index) => (
          <SummaryElement
            type={coverage ? undefined : "button"}
            key={item.label}
            className={activeItem?.label === item.label ? "is-active" : ""}
            style={{
              "--gauge-item-color":
                item.color ||
                (/hot|higher/i.test(item.label)
                  ? "#35c8a4"
                  : index % 2
                    ? "#efc93d"
                    : "#35c8a4"),
            }}
            aria-pressed={coverage ? undefined : selectedLabel === item.label}
            onClick={coverage ? undefined : () => setSelectedLabel(item.label)}
            onMouseEnter={
              coverage ? undefined : () => setPreviewLabel(item.label)
            }
            onMouseLeave={coverage ? undefined : () => setPreviewLabel(null)}
            onFocus={coverage ? undefined : () => setPreviewLabel(item.label)}
            onBlur={coverage ? undefined : () => setPreviewLabel(null)}
          >
            <span>
              <i />
              <b>{item.label}</b>
            </span>
            <strong>{item.percentage}%</strong>
            <small>
              {item.value} question{item.value === 1 ? "" : "s"}
            </small>
          </SummaryElement>
        ))}
      </div>
    </div>
  );
}

function RadarGraph({ items, thresholds = {}, coverage = false }) {
  const [activePoint, setActivePoint] = useState(null);
  const [view, setView] = useState("cohort");
  if (
    !items.length ||
    (!coverage && !items.some((item) => Number(item.value) > 0))
  )
    return <EmptyGraph />;
  const size = 420;
  const center = size / 2;
  const radius = coverage ? 112 : 138;
  const count = Math.max(items.length, 3);
  const getPoint = (index, valueRadius) => {
    const angle = -Math.PI / 2 + (index / count) * Math.PI * 2;
    return {
      x: center + Math.cos(angle) * valueRadius,
      y: center + Math.sin(angle) * valueRadius,
    };
  };
  const rings = [25, 50, 75, 100];
  const thresholdKeys = {
    Remember: "remember",
    Understand: "understand",
    Apply: "apply",
    Analyse: "analyze",
    Evaluate: "evaluate",
  };
  const cohortItems = items.map((item) => {
    const key = thresholdKeys[item.label];
    const rawThreshold =
      key === "analyze"
        ? (thresholds?.analyze ?? thresholds?.analyse)
        : thresholds?.[key];
    const targetPercentage =
      rawThreshold === "" ||
      rawThreshold == null ||
      !Number.isFinite(Number(rawThreshold))
        ? null
        : clamp(rawThreshold);
    return { ...item, targetPercentage };
  });
  const hasTargetSeries = cohortItems.some(
    (item) => item.targetPercentage !== null,
  );
  const totalQuestions = items.reduce(
    (total, item) => total + Number(item.value || 0),
    0,
  );
  const youItems = cohortItems.map((item) => ({
    ...item,
    percentage: item.targetPercentage ?? item.percentage,
    value:
      item.targetPercentage == null
        ? item.value
        : Math.round((item.targetPercentage / 100) * totalQuestions),
  }));
  const chartItems = view === "cohort" ? cohortItems : youItems;
  const comparisonItems = view === "cohort" ? youItems : cohortItems;
  const dataPoints = chartItems.map((item, index) => ({
    ...item,
    ...getPoint(index, radius * (clamp(item.percentage) / 100)),
  }));
  const targetPoints = hasTargetSeries
    ? comparisonItems.map((item, index) =>
        getPoint(index, radius * (clamp(item.percentage) / 100)),
      )
    : [];
  const polygon = dataPoints.map((point) => `${point.x},${point.y}`).join(" ");
  const targetPolygon = targetPoints
    .map((point) => `${point.x},${point.y}`)
    .join(" ");
  return (
    <div className="aoa-radar-wrap">
      <svg
        className="aoa-radar-chart"
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label="Cognitive Levels Bloom's Taxonomy radar chart"
      >
        {rings.map((ring) => (
          <polygon
            key={ring}
            className="aoa-radar-grid"
            points={items
              .map((_, index) => {
                const point = getPoint(index, (radius * ring) / 100);
                return `${point.x},${point.y}`;
              })
              .join(" ")}
          />
        ))}
        {items.map((item, index) => {
          const point = getPoint(index, radius);
          return (
            <line
              key={`axis-${item.label}`}
              className="aoa-radar-axis"
              x1={center}
              y1={center}
              x2={point.x}
              y2={point.y}
            />
          );
        })}
        {hasTargetSeries && (
          <>
            <polygon className="aoa-radar-target-area" points={targetPolygon} />
            <polyline
              className="aoa-radar-target-line"
              points={`${targetPolygon} ${targetPoints[0]?.x},${targetPoints[0]?.y}`}
            />
          </>
        )}
        <polygon className="aoa-radar-area" points={polygon} />
        <polyline
          className="aoa-radar-line"
          points={`${polygon} ${dataPoints[0]?.x},${dataPoints[0]?.y}`}
        />
        {dataPoints.map((point) => (
          <g
            key={`point-${point.label}`}
            className="aoa-radar-point"
            tabIndex="0"
            aria-label={`${point.label}: ${point.percentage}% · ${point.value} questions`}
            onMouseEnter={() => setActivePoint(point)}
            onMouseLeave={() => setActivePoint(null)}
            onFocus={() => setActivePoint(point)}
            onBlur={() => setActivePoint(null)}
          >
            <circle cx={point.x} cy={point.y} r="12" />
            <circle cx={point.x} cy={point.y} r="4" />
          </g>
        ))}
        {chartItems.map((item, index) => {
          const point = getPoint(index, radius + 28);
          const anchor =
            point.x < center - 8
              ? "end"
              : point.x > center + 8
                ? "start"
                : "middle";
          return (
            <g key={`label-${item.label}`}>
              <text
                className="aoa-radar-label"
                x={point.x}
                y={point.y - 4}
                textAnchor={anchor}
              >
                {item.label}
              </text>
              <text
                className="aoa-radar-value"
                x={point.x}
                y={point.y + 13}
                textAnchor={anchor}
              >
                {item.percentage}% · {item.value} Qus
              </text>
            </g>
          );
        })}
      </svg>
      {activePoint && (
        <div
          className="aoa-radar-tooltip"
          role="status"
          style={{
            left: `${Math.max(18, Math.min(82, (activePoint.x / size) * 100))}%`,
            top: `${Math.max(12, Math.min(72, (activePoint.y / size) * 100))}%`,
          }}
        >
          <strong>{activePoint.label}</strong>
          <span>
            {activePoint.percentage}% · {activePoint.value} question
            {activePoint.value === 1 ? "" : "s"}
          </span>
        </div>
      )}
      {!coverage && (
        <div
          className="aoa-radar-view-switch"
          role="tablist"
          aria-label="Bloom's taxonomy comparison"
        >
          <button
            type="button"
            role="tab"
            aria-selected={view === "you"}
            className={view === "you" ? "is-active" : ""}
            onClick={() => setView("you")}
          >
            You
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === "cohort"}
            className={view === "cohort" ? "is-active" : ""}
            onClick={() => setView("cohort")}
          >
            Cohort avg
          </button>
        </div>
      )}
    </div>
  );
}

/** Horizontal category distribution; label follows the data supplied by the panel. */
function BubbleGraph({
  items,
  coverage = false,
  label = "Cognitive Function distribution",
}) {
  if (
    !items.length ||
    (!coverage && !items.some((item) => Number(item.value) > 0))
  )
    return <EmptyGraph />;
  const palette = ["#168d6b", "#4b7bec", "#7a58c8", "#d98b35", "#3d99ab"];
  const sortedItems = coverage
    ? items
    : [...items].sort((left, right) => right.percentage - left.percentage);
  return (
    <div className="aoa-function-bars" aria-label={label}>
      {sortedItems.map((item, index) => {
        const color = item.color || palette[index % palette.length];
        const percentage = clamp(item.percentage);
        const questionLabel = `${item.value} question${item.value === 1 ? "" : "s"}`;
        return (
          <article
            key={item.label}
            style={{
              "--function-color": color,
              "--function-value": `${percentage}%`,
            }}
            tabIndex="0"
            aria-label={`${item.label}: ${percentage}% (${questionLabel})`}
          >
            <div className="aoa-function-bar-label">
              <i aria-hidden="true" />
              <span>{item.label}</span>
            </div>
            <div className="aoa-function-bar-metric">
              <small>{questionLabel}</small>
              <p aria-hidden="true">
                <b />
              </p>
              <strong>{percentage}%</strong>
            </div>
          </article>
        );
      })}
    </div>
  );
}

/** Area chart. showAll includes every category; label names the supplied dataset. */
function SkillFocusGraph({
  items,
  coverage = false,
  showAll = false,
  label = "Skill Focus Categories coverage chart",
}) {
  const Container = coverage ? "div" : Fragment;
  const [activePoint, setActivePoint] = useState(null);
  const chartRef = useRef(null);
  const [renderedWidth, setRenderedWidth] = useState(1200);
  useEffect(() => {
    if (!showAll || !chartRef.current) return undefined;
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0)
        setRenderedWidth(entry.contentRect.width);
    });
    observer.observe(chartRef.current);
    return () => observer.disconnect();
  }, [showAll, items]);
  const relevantItems = items
    .filter((item) => Number(item.value) > 0 || Number(item.percentage) > 0)
    .sort((left, right) => right.percentage - left.percentage);
  const defaultItems = items.filter((item) => !relevantItems.includes(item));
  const visibleItems =
    coverage || showAll
      ? items
      : [...relevantItems, ...defaultItems].slice(0, 5);
  if (
    !visibleItems.length ||
    (!coverage && !visibleItems.some((item) => Number(item.value) > 0))
  )
    return <EmptyGraph />;
  const average = Math.round(
    visibleItems.reduce((sum, item) => sum + item.percentage, 0) /
      visibleItems.length,
  );
  const chartWidth = coverage
    ? Math.max(700, visibleItems.length * 140)
    : showAll
      ? renderedWidth
      : 900;
  const chartHeight = showAll ? 280 : 320;
  // Match the inner horizontal gutters so the first and last plotted categories
  // have the same visual breathing room as the labels below them.
  const bounds = {
    left: showAll ? 88 : 64,
    right: showAll ? 88 : 64,
    top: 16,
    bottom: showAll ? 84 : 80,
  };
  const plotWidth = chartWidth - bounds.left - bounds.right;
  const plotHeight = chartHeight - bounds.top - bounds.bottom;
  const points = visibleItems.map((item, index) => ({
    ...item,
    x:
      bounds.left +
      (visibleItems.length === 1 ? 0.5 : index / (visibleItems.length - 1)) *
        plotWidth,
    y: bounds.top + ((100 - clamp(item.percentage)) / 100) * plotHeight,
  }));
  const linePath = points.reduce((path, point, index) => {
    if (!index) return `M ${point.x} ${point.y}`;
    const previous = points[index - 1];
    const controlX = (previous.x + point.x) / 2;
    return `${path} Q ${controlX} ${previous.y}, ${point.x} ${point.y}`;
  }, "");
  const areaPath = points.length
    ? `${linePath} L ${points[points.length - 1].x} ${bounds.top + plotHeight} L ${points[0].x} ${bounds.top + plotHeight} Z`
    : "";
  return (
    <Container {...(coverage ? { className: "clg-skill-content" } : {})}>
      <div
        className="aoa-skill-area-chart"
        tabIndex={coverage ? 0 : undefined}
        role={coverage ? "region" : undefined}
        aria-label={
          coverage
            ? "Skill coverage chart. Scroll horizontally to explore all categories."
            : undefined
        }
      >
        {!coverage && <span className="aoa-skill-average">{average}% avg</span>}
        <svg
          ref={chartRef}
          style={
            coverage
              ? { minWidth: Math.max(560, visibleItems.length * 112) }
              : undefined
          }
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          role="img"
          aria-label={label}
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <linearGradient
              id="aoa-skill-area-fill"
              x1="0"
              x2="0"
              y1="0"
              y2="1"
            >
              <stop offset="0%" stopColor="#26a786" stopOpacity=".28" />
              <stop offset="100%" stopColor="#26a786" stopOpacity=".02" />
            </linearGradient>
          </defs>
          {[0, 20, 40, 60, 80, 100].map((value) => {
            const y = bounds.top + ((100 - value) / 100) * plotHeight;
            return (
              <g key={value}>
                <line
                  className="aoa-skill-gridline"
                  x1={bounds.left}
                  x2={chartWidth - bounds.right}
                  y1={y}
                  y2={y}
                />
                <text
                  className="aoa-skill-y-label"
                  x={bounds.left - 10}
                  y={y + 3}
                  textAnchor="end"
                >
                  {value}%
                </text>
              </g>
            );
          })}
          <path className="aoa-skill-area" d={areaPath} />
          <path className="aoa-skill-line" d={linePath} />
          {points.map((item) => {
            const compactLabel =
              item.label.length > 16
                ? `${item.label.slice(0, 15)}…`
                : item.label;
            const labelLines = showAll
              ? item.label
                  .replaceAll("/", "/ ")
                  .split(/\s+/)
                  .reduce((lines, word) => {
                    const last = lines.length - 1;
                    if (
                      last >= 0 &&
                      `${lines[last]} ${word}`.length <=
                        (chartWidth < 1000 ? 16 : 22)
                    )
                      lines[last] += ` ${word}`;
                    else lines.push(word);
                    return lines;
                  }, [])
              : [compactLabel];
            return (
              <g
                key={item.label}
                className="aoa-skill-point"
                tabIndex="0"
                aria-label={`${item.label}: ${item.percentage}% · ${item.value} questions`}
                onMouseEnter={() => setActivePoint(item)}
                onMouseLeave={() => setActivePoint(null)}
                onFocus={() => setActivePoint(item)}
                onBlur={() => setActivePoint(null)}
              >
                <circle cx={item.x} cy={item.y} r="5" />
                <text
                  className="aoa-skill-x-label"
                  x={item.x}
                  y={showAll ? chartHeight - 60 : chartHeight - 44}
                  textAnchor="middle"
                >
                  {labelLines.map((line, index) => (
                    <tspan key={index} x={item.x} dy={index ? 16 : 0}>
                      {line}
                    </tspan>
                  ))}
                </text>
                <text
                  className="aoa-skill-value-label"
                  x={item.x}
                  y={chartHeight - (showAll ? 12 : 24)}
                  textAnchor="middle"
                >
                  {item.percentage}% · {item.value} Qus
                </text>
              </g>
            );
          })}
        </svg>
        {activePoint && (
          <div
            className="aoa-skill-tooltip"
            role="status"
            style={{
              left: `${Math.max(16, Math.min(84, (activePoint.x / chartWidth) * 100))}%`,
              top: `${Math.min(72, Math.max(14, (activePoint.y / chartHeight) * 100 + 8))}%`,
            }}
          >
            <strong>{activePoint.label}</strong>
            <span>
              {activePoint.percentage}% · {activePoint.value} questions
            </span>
          </div>
        )}
      </div>
    </Container>
  );
}

/** swapFunctionSkillVisuals displays skill progress tiles and a cognitive coverage chart. */
function AssessmentAnalyticsGraphGrid({
  tagAnalytics,
  bloomThresholds = {},
  className = "",
  coverage = false,
  swapFunctionSkillVisuals = false,
}) {
  return (
    <div
      className={`aoa-graph-grid ${swapFunctionSkillVisuals ? "has-swapped-category-charts" : ""} ${className}`.trim()}
    >
      {!coverage && (
        <article className="aoa-panel is-mastery">
          <PanelHeading
            icon={Award}
            title="Progress Based Mastery"
            subtitle="Question distribution by mastery category"
          />
          <MasteryGaugeGraph items={tagAnalytics.questionCategory} />
        </article>
      )}
      <article className="aoa-panel is-bloom">
        <PanelHeading
          icon={GraduationCap}
          title={
            coverage
              ? "Cognitive levels - Bloom's taxonomy"
              : "Cognitive Levels - Bloom's Taxonomy"
          }
          subtitle="Coverage across Bloom's cognitive levels"
        />
        <RadarGraph
          items={tagAnalytics.cognitiveLevel}
          thresholds={bloomThresholds}
          coverage={coverage}
        />
      </article>
      <article className="aoa-panel is-thinking">
        <PanelHeading
          icon={TrendingUp}
          title={coverage ? "Thinking level" : "Thinking Level"}
          subtitle="Higher and lower order thinking balance"
        />
        <ThinkingGaugeGraph
          items={tagAnalytics.thinkingLevel}
          coverage={coverage}
        />
      </article>
      {swapFunctionSkillVisuals ? (
        <>
          <article className="aoa-panel is-skill">
            <PanelHeading
              icon={Target}
              title={
                coverage ? "Skill focus categories" : "Skill Focus Categories"
              }
              subtitle="Clinical and professional skill coverage"
            />
            <BubbleGraph
              items={tagAnalytics.skillFocus}
              coverage={coverage}
              label="Skill Focus Categories distribution"
            />
          </article>
          <article className="aoa-panel is-function">
            <PanelHeading
              icon={ClipboardCheck}
              title={coverage ? "Cognitive function" : "Cognitive Function"}
              subtitle="Mental processes represented by the questions"
            />
            {coverage ? (
              <SkillFocusCoverageGraph
                items={tagAnalytics.cognitiveFunction}
                label="Cognitive function coverage"
              />
            ) : (
              <SkillFocusGraph
                items={tagAnalytics.cognitiveFunction}
                showAll
                label="Cognitive Function coverage chart"
              />
            )}
          </article>
        </>
      ) : (
        <>
          <article className="aoa-panel is-function">
            <PanelHeading
              icon={ClipboardCheck}
              title={coverage ? "Cognitive function" : "Cognitive Function"}
              subtitle="Mental processes represented by the questions"
            />
            <BubbleGraph
              items={tagAnalytics.cognitiveFunction}
              coverage={coverage}
            />
          </article>
          <article className="aoa-panel is-skill">
            <PanelHeading
              icon={Target}
              title={
                coverage ? "Skill focus categories" : "Skill Focus Categories"
              }
              subtitle="Clinical and professional skill coverage"
            />
            <>
              {coverage ? (
                <SkillFocusCoverageGraph items={tagAnalytics.skillFocus} />
              ) : (
                <SkillFocusGraph items={tagAnalytics.skillFocus} />
              )}
            </>
          </article>
        </>
      )}
    </div>
  );
}

/**
 * Read-only coverage graphs with keyboard navigation between chart data points.
 * @param {{analytics: Object<string, {total: number, unclassified: number, items: Array<{label: string, value: number, percentage: number}>}>}} props
 */
function CompetencyLearningGraphs({ analytics: sourceAnalytics }) {
  const analytics = completePracticeTagAnalytics(sourceAnalytics);
  const root = useRef(null);
  useEffect(() => {
    if (
      !root.current ||
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.add("clg-revealed");
            observer.unobserve(entry.target);
          }
      },
      { threshold: 0.15 },
    );
    root.current
      .querySelectorAll(".aoa-panel")
      .forEach((panel) => observer.observe(panel));
    return () => observer.disconnect();
  }, []);
  const items = Object.fromEntries(
    Object.entries(analytics).map(([key, group]) => [key, group.items]),
  );
  const navigatePoints = (event) => {
    if (
      ![
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown",
        "Home",
        "End",
      ].includes(event.key)
    )
      return;
    const chart = event.target.closest(".aoa-panel");
    const points = [...(chart?.querySelectorAll('[tabindex="0"]') ?? [])];
    const index = points.indexOf(event.target);
    if (index < 0) return;
    event.preventDefault();
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? points.length - 1
          : (index +
              (["ArrowRight", "ArrowDown"].includes(event.key) ? 1 : -1) +
              points.length) %
            points.length;
    points[next].focus();
  };
  return (
    <section
      ref={root}
      className="clg"
      aria-label="Learning coverage across completed attempts"
      onKeyDown={navigatePoints}
    >
      <AssessmentAnalyticsGraphGrid
        tagAnalytics={items}
        coverage
        swapFunctionSkillVisuals
      />
    </section>
  );
}

/**
 * Native modal uses the browser top layer for focus trapping and shell-independent stacking.
 * @param {{attempt: {practice: string, tagSnapshot?: object}, submittedLabel: string, onClose: function}} props
 * tagSnapshot is the selected completed attempt's saved question-tag counts.
 */
function AttemptBloomDialog({ attempt, submittedLabel, onClose }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();
  const group = buildPracticeTagAnalytics(
    attempt.tagSnapshot ? [attempt.tagSnapshot] : [],
  ).cognitiveLevel;
  useEffect(() => {
    const dialog = dialogRef.current;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, []);
  const navigatePoints = (event) => {
    if (
      ![
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown",
        "Home",
        "End",
      ].includes(event.key)
    )
      return;
    const points = [...dialogRef.current.querySelectorAll(".aoa-radar-point")];
    const index = points.indexOf(event.target);
    if (index < 0) return;
    event.preventDefault();
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? points.length - 1
          : (index +
              (["ArrowRight", "ArrowDown"].includes(event.key) ? 1 : -1) +
              points.length) %
            points.length;
    points[next].focus();
  };
  return (
    <dialog
      ref={dialogRef}
      className="ca-attempt-dialog"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={navigatePoints}
    >
      <header className="ca-attempt-dialog-header">
        <div>
          <h2 id={titleId}>Cognitive levels – Bloom’s taxonomy</h2>
          <p id={descriptionId}>
            {attempt.practice} · {submittedLabel}
          </p>
        </div>
        <button
          type="button"
          className="ca-attempt-close"
          aria-label="Close analytics"
          title="Close"
          onClick={onClose}
        >
          <X size={18} />
        </button>
      </header>
      <div className="clg ca-attempt-chart">
        <RadarGraph items={group.items} coverage />
      </div>
      {(!group.total || group.unclassified === group.total) && (
        <p className="ca-attempt-empty">
          No cognitive-level tags were recorded for this attempt.
        </p>
      )}
    </dialog>
  );
}

/* ---------- Page ---------- */

const percentage = (attempt) =>
  attempt?.total > 0
    ? Math.round((attempt.obtained / attempt.total) * 100)
    : null;
const score = (attempt) =>
  attempt ? `${attempt.obtained}/${attempt.total}` : "-";
const date = (value) =>
  Number.isFinite(Date.parse(value))
    ? new Intl.DateTimeFormat("en-GB", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(value))
    : "Date unavailable";

/** @param {{card?: object, onBack: function, backLabel?: string, studentLabel?: string}} props Selected competency and caller-owned back navigation. */
export default function CompetencyAnalyticsPage({
  card,
  onBack,
  backLabel = "Back to practice",
  studentLabel,
}) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [reload, setReload] = useState(0);
  const [selectedAttempt, setSelectedAttempt] = useState(null);
  useEffect(() => {
    let cancelled = false;
    let requestId = 0;
    setData(null);
    setError(false);
    setSelectedAttempt(null);
    const load = async () => {
      const currentRequest = ++requestId;
      try {
        const selected =
          card ??
          JSON.parse(
            sessionStorage.getItem("vx-start-practice-selected-card") || "{}",
          );
        const result = await getCompetencyAnalytics(selected || {});
        if (!cancelled && currentRequest === requestId) {
          setData(result);
          setError(false);
        }
      } catch {
        if (!cancelled && currentRequest === requestId) setError(true);
      }
    };
    load();
    const sourceEvents = [
      "question-bank-published-questions",
      "question-bank-uploaded-questions",
      "learn-practice-shared-cards",
      "focus",
    ];
    const refreshStoredSources = (event) => {
      if (
        !event.key ||
        [
          "vx-question-bank-published-questions",
          "vx-question-bank-uploaded-questions",
          "vx-question-bank-questions",
        ].includes(event.key)
      )
        load();
    };
    sourceEvents.forEach((event) => window.addEventListener(event, load));
    window.addEventListener("storage", refreshStoredSources);
    return () => {
      cancelled = true;
      sourceEvents.forEach((event) => window.removeEventListener(event, load));
      window.removeEventListener("storage", refreshStoredSources);
    };
  }, [card, reload]);
  const practiceAttemptCounts = new Map();
  const attempts = (data?.attempts ?? []).map((attempt) => {
    const practiceKey = attempt.practiceId ?? attempt.practice;
    const number = (practiceAttemptCounts.get(practiceKey) ?? 0) + 1;
    practiceAttemptCounts.set(practiceKey, number);
    return { ...attempt, attemptNumber: attempt.attemptNumber ?? number };
  });
  const latest = attempts.at(-1);
  const best = attempts
    .filter((attempt) => percentage(attempt) !== null)
    .reduce(
      (current, attempt) =>
        !current || percentage(attempt) > percentage(current)
          ? attempt
          : current,
      null,
    );

  return (
    <main className="vx-content learn-practice-page competency-analytics">
      <header className="competency-analytics-header">
        <button
          className="ca-back"
          type="button"
          title={backLabel}
          aria-label={backLabel}
          onClick={() => onBack?.()}
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>
        <div className="ca-heading">
          {studentLabel && <strong>{studentLabel}</strong>}
          {data?.code && <span className="ca-code">{data.code}</span>}
          {data?.name && (
            <p className="ca-competency-description" title={data.name}>
              {data.name}
            </p>
          )}
        </div>
      </header>
      {error ? (
        <div className="ca-empty" role="alert">
          <h2>Analytics could not be loaded</h2>
          <button type="button" onClick={() => setReload((value) => value + 1)}>
            <RefreshCw size={16} />
            Retry
          </button>
        </div>
      ) : !data ? (
        <div className="ca-empty" role="status">
          <RefreshCw size={24} />
          <p>Loading analytics…</p>
        </div>
      ) : (
        <>
          <div className="ca-overview">
            <dl className="ca-metrics" aria-label="Practice summary">
              {[
                ["Practices", data.practiceCount, "Available practices"],
                ["Attempts", attempts.length, "Completed submissions"],
                ["Latest score", score(latest), "Most recent attempt"],
                ["Best score", score(best), "Highest percentage"],
              ].map(([label, value, hint]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                  <span className="ca-metric-hint">{hint}</span>
                </div>
              ))}
            </dl>
            <section className="ca-breakdown-card">
              <h2>Question type breakdown</h2>
              <p className="ca-caption">
                Marks and question counts across completed attempts
              </p>
              <div className="ca-breakdown">
                {data.breakdown.map(({ label, obtained, total, count }) => (
                  <div key={label}>
                    <div className="ca-breakdown-label">
                      <span>
                        {label} · <span className="ca-number">{count}</span>{" "}
                        {count === 1 ? "question" : "questions"}
                      </span>
                      <strong className="ca-number">
                        {obtained}/{total} marks
                      </strong>
                    </div>
                    <meter
                      min="0"
                      max={total || 1}
                      value={Math.min(obtained, total)}
                      aria-label={`${label}: ${count} ${count === 1 ? "question" : "questions"}, ${obtained} out of ${total} marks`}
                    />
                  </div>
                ))}
              </div>
            </section>
          </div>
          <CompetencyLearningGraphs analytics={data.tagAnalytics} />
          {!attempts.length ? (
            <section className="ca-empty">
              <BarChart3 size={32} />
              <h2>No completed attempts yet</h2>
              <p>
                {data.code
                  ? studentLabel
                    ? "No completed attempts are available for this student."
                    : "Submit a practice to see your results here."
                  : "Choose a competency from the practice list to view its results."}
              </p>
              <button type="button" onClick={() => onBack?.()}>
                {backLabel}
              </button>
            </section>
          ) : (
            <>
              <section className="ca-history">
                <div className="ca-section-heading">
                  <h2>Attempt history</h2>
                  <span className="ca-code">
                    {attempts.length}{" "}
                    {attempts.length === 1 ? "attempt" : "attempts"}
                  </span>
                </div>
                <div
                  className="ca-table-scroll"
                  tabIndex={0}
                  role="region"
                  aria-label="Attempt history"
                >
                  <table>
                    <thead>
                      <tr>
                        {[
                          "Practice",
                          "Submitted",
                          "Question types",
                          "Attempts",
                          "Marks",
                          "Score",
                          "View",
                        ].map((label) => (
                          <th key={label} scope="col">
                            {label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {[...attempts].reverse().map((attempt) => (
                        <tr key={attempt.id}>
                          <td data-label="Practice">{attempt.practice}</td>
                          <td data-label="Submitted">
                            {date(attempt.attemptedAt)}
                          </td>
                          <td data-label="Question types">
                            {attempt.types || "-"}
                          </td>
                          <td data-label="Attempts" className="ca-number">
                            {attempt.attemptNumber}
                          </td>
                          <td data-label="Marks" className="ca-number">
                            {score(attempt)}
                          </td>
                          <td data-label="Score" className="ca-number">
                            <span className="ca-score">
                              {percentage(attempt) === null
                                ? "-"
                                : `${percentage(attempt)}%`}
                            </span>
                          </td>
                          <td data-label="View" className="ca-view-cell">
                            <button
                              type="button"
                              className="ca-view-analytics"
                              title="View analytics"
                              aria-label={`View analytics for ${attempt.practice}, ${date(attempt.attemptedAt)}`}
                              onClick={() => setSelectedAttempt(attempt)}
                            >
                              <BarChart3 size={18} aria-hidden="true" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}
        </>
      )}
      {selectedAttempt && (
        <AttemptBloomDialog
          attempt={selectedAttempt}
          submittedLabel={date(selectedAttempt.attemptedAt)}
          onClose={() => setSelectedAttempt(null)}
        />
      )}
    </main>
  );
}
