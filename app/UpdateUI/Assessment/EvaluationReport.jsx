/**
 * Evaluation Report card for one SAQ/LAQ answer or sub-part (student View Result).
 * Same card as the admin faculty result (medsy-admin-frontend EvaluationReport.jsx).
 *
 * result: one faculty_evaluation entry { marks, status, feedback, feedbackReport, aiEvaluated,
 * autoEvaluated, facultyOverride }. AI sections show only for AI marks; a mark the faculty
 * entered by hand shows the header (and guidance) only.
 */

import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

const TONE_LABELS = { correct: 'Correct', partial: 'Partially correct', wrong: 'Wrong' }

const toNumber = (value) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

const formatMark = (value) => {
  const number = toNumber(value)
  return Number.isInteger(number) ? String(number) : number.toFixed(1)
}

const plainText = (value) => String(value ?? '')
  .replace(/<\s*br\s*\/?>/gi, '\n')
  .replace(/<\/?[A-Za-z][^>]*>/g, ' ')
  .replace(/&nbsp;/g, ' ')
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .replace(/&amp;/g, '&')
  .replace(/[ \t]+/g, ' ')
  .trim()

/** True once this answer has a final mark (not pending / invalid). */
export const hasEvaluationMarks = (result) => {
  if (!result || typeof result !== 'object') return false
  if (result.status === 'not-attempted') return true
  if (['pending', 'invalid'].includes(result.status)) return false
  return result.marks !== undefined && result.marks !== null && String(result.marks).trim() !== ''
}

/** correct = full marks, wrong = 0 marks, partial = anything in between. */
export const getEvaluationTone = (result = {}, maxMarks = 0) => {
  const max = toNumber(maxMarks || result.max_marks || result.maxMarks)
  const marks = result.status === 'not-attempted' ? 0 : toNumber(result.marks)
  if (marks <= 0) return 'wrong'
  if (max > 0 && marks >= max) return 'correct'
  return 'partial'
}

/** Stored question explanation used as "Guidance for a Perfect Answer". */
export const getGuidanceText = (question = {}) => plainText(
  question?.explanation
  || question?.descriptiveGuide
  || question?.modelExplanation
  || '',
)

const isFacultyMark = (result = {}) => Boolean(result.facultyOverride) || result.autoEvaluated === false

const getAiSections = (result = {}) => {
  if (isFacultyMark(result)) return []
  const report = result.feedbackReport && typeof result.feedbackReport === 'object' ? result.feedbackReport : {}
  const rationale = plainText(report.rationale) || plainText(result.feedback)
  return [
    ['Assessment Rationale', rationale],
    ['Your Strengths', plainText(report.strengths)],
    ['Areas for Improvement', plainText(report.improvements)],
  ].filter(([, text]) => text)
}

export function EvaluationReport({ result, maxMarks, guidance = '' }) {
  if (!hasEvaluationMarks(result)) return null
  const tone = getEvaluationTone(result, maxMarks)
  const max = toNumber(maxMarks || result.max_marks || result.maxMarks)
  const marks = result.status === 'not-attempted' ? 0 : toNumber(result.marks)
  const rows = getAiSections(result)
  if (guidance) rows.push(['Guidance for a Perfect Answer', guidance])

  return (
    <section className={`evaluation-report is-${tone}`} aria-label="Evaluation report">
      <header className="evaluation-report-head">
        <strong>Evaluation Report : {formatMark(marks)}/{formatMark(max)}</strong>
        <span className="evaluation-report-status-label">Status:</span>
        <span className="evaluation-report-status">{TONE_LABELS[tone]}</span>
      </header>
      {rows.map(([title, text]) => (
        <div key={title} className="evaluation-report-row">
          <h4>{title}</h4>
          <div className="assessment-answer-key-markdown">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{text}</ReactMarkdown>
          </div>
        </div>
      ))}
    </section>
  )
}

/** Guidance shown once under a question that has sub-parts. */
export function EvaluationGuidance({ text }) {
  if (!text) return null
  return (
    <section className="evaluation-report is-guidance" aria-label="Guidance for a perfect answer">
      <div className="evaluation-report-row">
        <h4>Guidance for a Perfect Answer</h4>
        <div className="assessment-answer-key-markdown">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{text}</ReactMarkdown>
        </div>
      </div>
    </section>
  )
}
