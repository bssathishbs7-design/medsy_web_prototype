import React from 'react'
import '../css/start-practice-player.css'

/**
 * Shared Learn question header; counts come from the existing answer state.
 * @param {{eyebrow: string, title: string, description: string, answeredCount: number, totalCount: number, progressLabel?: string}} props
 */
export default function QuestionProgressHeader({ eyebrow, title, description, answeredCount, totalCount, progressLabel = 'questions answered' }) {
  const total = Math.max(0, Number(totalCount) || 0)
  const answered = Math.min(total, Math.max(0, Number(answeredCount) || 0))

  return (
    <header className="subject-descriptive-intro question-progress-header">
      <div><span>{eyebrow}</span><h2>{title}</h2><p>{description}</p></div>
      <div className="subject-descriptive-completion">
        <strong>{answered}<small> / {total}</small></strong>
        <span>{progressLabel}</span>
        <progress value={answered} max={total || 1} aria-label={progressLabel} aria-valuetext={`${answered} of ${total} ${progressLabel}`} />
      </div>
    </header>
  )
}
