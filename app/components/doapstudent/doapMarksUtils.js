/**
 * DOAP student activity: read marks from API objects (activity form + scaffolded)
 * and compute totals as the sum of per-item marks (not averages / activity-level totals).
 */

export function toNumberOrNullForMarks(value) {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  const parsed = Number.parseFloat(String(value).trim());
  return Number.isFinite(parsed) ? parsed : null;
}

const MARK_KEYS = [
  "marks",
  "mark",
  "max_mark",
  "max_marks",
  "maxMark",
  "maxMarks",
  "allocated_marks",
  "points",
  "score",
];

/**
 * First numeric mark found on a question / scaffolded item (dict or API shape).
 */
export function extractNumericMark(obj) {
  if (!obj || typeof obj !== "object") return null;
  for (const key of MARK_KEYS) {
    const value = obj[key];
    if (value === 0) return 0;
    if (value === null || value === undefined || value === "") continue;
    const n = toNumberOrNullForMarks(value);
    if (n !== null) return n;
  }
  return null;
}

/**
 * Label for "Max Mark" on each question card.
 */
export function formatMaxMarkDisplay(obj) {
  const n = extractNumericMark(obj);
  if (n !== null) {
    if (Number.isInteger(n)) return String(n);
    const rounded = Math.round(n * 100) / 100;
    return String(rounded);
  }
  return "—";
}

export function sumMarksFromItems(list) {
  if (!Array.isArray(list)) return 0;
  return list.reduce((sum, item) => sum + (extractNumericMark(item) ?? 0), 0);
}

/**
 * Total marks shown in header = sum(activity form questions) + sum(scaffolded), when present.
 */
export function computeStudentActivityTotalMarks(activityData) {
  if (!activityData || typeof activityData !== "object") return 0;
  const form = sumMarksFromItems(activityData.questions);
  const scaffolded = sumMarksFromItems(
    activityData.scaffolded_questions || activityData.scaffoldedQuestions
  );
  const total = form + scaffolded;
  return Math.round(total * 100) / 100;
}
