/** Map stored result.analytics (schema v2) to chart props — no scoring in the browser. */

export function isStoredAnalytics(payload) {
  return Boolean(payload && Number(payload.schemaVersion) >= 2)
}

/** Prefer the server's exact whole number; older payloads use QA's temporary display fallback.
 * @param {Object} row Stored analytics record. @param {string} key Percentage field.
 * @returns {number|null} Display percentage, never a recalculated score.
 */
export const storedPercentage = (row, key = 'percentage') => {
  const value = row?.[`${key}Whole`] ?? row?.[key]
  return value == null || value === '' || !Number.isFinite(Number(value)) ? null : Math.round(Number(value))
}

/** Resolve a readable year from API names; never display a curriculum identifier.
 * @param {Object} assessment Assessment with optional setup and year names.
 * @returns {string} Display year, or an explicit unavailable label.
 */
export const assessmentYearLabel = (assessment = {}) => {
  const names = [assessment.yearName, assessment.setup?.yearName, assessment.assignTo, assessment.year, assessment.setup?.year]
  const years = { '1': 'First Year', '2': 'Second Year', '3': 'Third Year', '4': 'Fourth Year', 'Year 1': 'First Year', 'Year 2': 'Second Year', 'Year 3': 'Third Year', 'Year 4': 'Fourth Year' }
  for (const value of names) {
    const label = String(value ?? '').trim()
    if (years[label]) return years[label]
    if (label && label !== '-' && !/^[A-Z]{1,8}\d{0,4}(?:-[A-Z0-9]{1,8})?$/i.test(label)) return label
  }
  return 'Year unavailable'
}

/** @param {Object} section Stored section. @returns {string} Display title. */
export const sectionTitle = (section) => {
  const title = section.title || section.key || ''
  return ({ mcq: 'MCQ', mcqs: 'MCQ', saq: 'SAQ', saqs: 'SAQ', laq: 'LAQ', laqs: 'LAQ' })[title.toLowerCase()] || title
}

const mapRows = (rows, colors, { includeUnassessed = false } = {}) => (rows || []).map((row, index) => ({
  label: ({ Analyze: 'Analyse', 'Prioritisation/Executive Function': 'Prioritization/Executive Function', 'Attention & CueDetection': 'Attention & Cue Detection', 'Judgement & DecisionMaking': 'Judgement & Decision Making', 'Metacognition(Reflection)': 'Metacognition (Reflection)', HOT: 'HoT', LOT: 'LoT' })[row.key] || row.key,
  value: row.questions ?? row.display ?? 0,
  percentage: row.assessed === false ? null : (storedPercentage(row)),
  hasData: row.assessed !== false,
  target: row.target,
  targetMet: row.targetMet,
  color: colors[index % colors.length],
}))

export function studentChartsFromAnalytics(analytics, colors = []) {
  if (!isStoredAnalytics(analytics)) return null
  const mastery = (analytics.mastery?.categories || []).map((c, index) => ({
    label: c.key,
    value: c.questions ?? 0,
    display: c.display,
    ownPercentage: storedPercentage(c),
    percentage: c.assessed === false ? null : (c.display ?? c.score),
    hasData: c.assessed !== false,
    color: colors[index % colors.length],
  }))
  return {
    questionCategory: mastery,
    thinkingLevel: mapRows(analytics.thinking, colors),
    cognitiveLevel: mapRows(analytics.blooms, colors, { includeUnassessed: true }),
    cognitiveFunction: mapRows(analytics.functions, colors, { includeUnassessed: true }),
    skillFocus: mapRows(analytics.skills, colors, { includeUnassessed: true }),
    masteryTotal: storedPercentage(analytics.mastery, 'total'),
    total: analytics.total,
  }
}