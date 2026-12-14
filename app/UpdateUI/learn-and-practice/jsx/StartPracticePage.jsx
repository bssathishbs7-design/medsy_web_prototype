import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  ArrowLeft,
  BarChart3,
  BookOpenCheck,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Home,
  Info,
  Play,
  RotateCcw,
  Timer,
  Trophy,
  X,
} from '../../components/icons.jsx'
import {
  LEARN_PRACTICE_SHARED_CARDS_EVENT,
  LEARN_PRACTICE_SHARED_CARDS_KEY,
  START_PRACTICE_SELECTED_CARD_KEY,
  getCardSubject,
  getCardYear,
} from './learnPracticeUtils'
import {
  PRACTICE_EVALUATION_DURATION_MS,
  PRACTICE_TIMEOUT_NOTICE_MS,
  appendPracticeAttemptRecord,
  buildQuestionSections,
  cleanRevealAnswerText,
  clearSelectedPracticeCard,
  combinePartEvaluations,
  evaluateDescriptiveAnswer,
  evaluateQuestionReview,
  findOptionIndexByAnswer,
  formatCount,
  formatDateTime,
  getAnswerText,
  getDescriptiveFeedbackSections,
  getFallbackMcqOptions,
  getLatestPracticeMarks,
  getMcqCorrectOptionKey,
  getOptionKey,
  getOptionText,
  getPracticeRows,
  getPracticeSessionPageSize,
  getPracticeSessionTotalMarks,
  getPracticeSessions,
  getQuestionAnswerKeys,
  getQuestionKey,
  getQuestionMarks,
  getQuestionOptions,
  getQuestionParts,
  getQuestionText,
  getQuestionType,
  getReviewClassName,
  getSessionScore,
  hydratePracticeCard,
  isFinishedPracticeStatus,
  mergeNewPracticeSessions,
  persistSelectedPracticeCard,
  readDefaultPracticeFilter,
  readSelectedPracticeCard,
  updatePracticeSessionInCard,
  writePracticeSessionAttempt,
  writePracticeSessionStatus,
} from './practiceEngine'
import PageNavigationHeader from './PageNavigationHeader'
import '../../../css-styles/css/Assessment/assessment-pages.css'
import '../css/start-practice-page.css'
import '../css/practice-activity-theme.css'
import '../css/start-practice-logbook.css'
import '../css/start-practice-player.css'
import '../css/practice-leave-dialog.css'

const SESSION_FILTERS = [['all', 'All'], ['scheduled', 'Scheduled'], ['normal', 'Normal']]

const hasAnswerValue = (answer) => (Array.isArray(answer) ? answer.length > 0 : Boolean(String(answer ?? '').trim()))

const getVisibleOptions = (item) => {
  const options = getQuestionOptions(item.question)
  return item.type === 'MCQ' && !options.length ? getFallbackMcqOptions() : options
}

const getPartEvaluations = (item, answers) => (
  getQuestionParts(item.question, item.key).map((part) => (
    evaluateDescriptiveAnswer(answers[part.key] ?? '', getAnswerText(part) || getAnswerText(item.question), part.marks)
  ))
)

function FeedbackSections({ sections }) {
  return sections.map((section) => (
    <section className={`start-practice-feedback-section ${section.summary ? 'is-summary-row' : ''}`} key={section.heading}>
      {section.summary ? (
        <>
          <p className="start-practice-feedback-summary-item">
            <strong>Evaluation Report :</strong>
            <span>{section.body}</span>
          </p>
          <p className="start-practice-feedback-summary-item">
            <strong>Status :</strong>
            <span className={`start-practice-feedback-status ${getReviewClassName(section.status)}`}>{section.status}</span>
          </p>
        </>
      ) : (
        <>
          <strong>{section.heading}</strong>
          {section.body ? <p>{section.body}</p> : null}
        </>
      )}
    </section>
  ))
}

/** Confirmation for leaving an unsubmitted attempt; progress is saved on leave. */
function PracticeLeaveDialog({ onClose, onSave }) {
  const dialogRef = useRef(null)
  const closeRef = useRef(onClose)
  useEffect(() => { closeRef.current = onClose }, [onClose])

  useEffect(() => {
    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const dialog = dialogRef.current
    dialog.querySelector('[data-initial-focus]')?.focus()

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeRef.current()
      }
      if (event.key !== 'Tab') return
      const buttons = [...dialog.querySelectorAll('button:not(:disabled)')]
      const first = buttons[0]
      const last = buttons[buttons.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    dialog.addEventListener('keydown', handleKeyDown)
    return () => {
      dialog.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      if (previousFocus?.isConnected) previousFocus.focus()
    }
  }, [])

  return createPortal(
    <div
      className="start-practice-confirm-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        ref={dialogRef}
        className="start-practice-confirm-modal practice-leave-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="practice-leave-title"
        aria-describedby="practice-leave-description"
      >
        <div className="practice-leave-dialog-heading">
          <strong id="practice-leave-title">Leave practice?</strong>
          <button type="button" className="practice-leave-dialog-close" aria-label="Close" title="Close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <p id="practice-leave-description">Your progress will be saved. You can return and continue later.</p>
        <div className="start-practice-confirm-actions">
          <button type="button" className="is-secondary" data-initial-focus onClick={onClose}>Continue practice</button>
          <button type="button" className="is-primary" onClick={onSave}>Save and leave</button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

export default function StartPracticePage({ onBack, onOpenAnalytics }) {
  const [selectedCard, setSelectedCard] = useState(readSelectedPracticeCard)

  useEffect(() => {
    const syncSharedSessions = (event) => {
      if (event?.type === 'storage' && event.key !== LEARN_PRACTICE_SHARED_CARDS_KEY && event.key !== null) return
      let cards
      try {
        cards = JSON.parse(window.localStorage.getItem(LEARN_PRACTICE_SHARED_CARDS_KEY) || '[]')
      } catch {
        return
      }
      if (!Array.isArray(cards)) return
      setSelectedCard((current) => {
        if (!current) return current
        const incoming = cards.find((card) => card && (
          (current.id && String(card.id) === String(current.id))
          || (current.competencyCode && card.competencyCode === current.competencyCode)
        ))
        if (!incoming) return current
        const base = current.practiceSessions?.length ? current : { ...current, practiceSessions: getPracticeSessions(current) }
        const next = mergeNewPracticeSessions(base, incoming)
        return next === base ? current : hydratePracticeCard(next)
      })
    }

    window.addEventListener(LEARN_PRACTICE_SHARED_CARDS_EVENT, syncSharedSessions)
    window.addEventListener('storage', syncSharedSessions)
    syncSharedSessions()
    return () => {
      window.removeEventListener(LEARN_PRACTICE_SHARED_CARDS_EVENT, syncSharedSessions)
      window.removeEventListener('storage', syncSharedSessions)
    }
  }, [])

  useEffect(() => {
    if (!selectedCard) return
    try {
      window.sessionStorage.setItem(START_PRACTICE_SELECTED_CARD_KEY, JSON.stringify(selectedCard))
    } catch {
      // Live updates remain available when storage cannot be written.
    }
  }, [selectedCard])

  const [mode, setMode] = useState('sessions')
  const [activeIndex, setActiveIndex] = useState(0)
  const [now, setNow] = useState(() => new Date())
  const [sessionStatuses, setSessionStatuses] = useState({})
  const [sessionAttempts, setSessionAttempts] = useState({})
  const [isReviewingAttempt, setIsReviewingAttempt] = useState(false)
  const [sessionFilter, setSessionFilter] = useState(readDefaultPracticeFilter)
  const previousSessionFilter = useRef(sessionFilter)
  const [answers, setAnswers] = useState({})
  const [tryLaterQuestions, setTryLaterQuestions] = useState(() => new Set())
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false)
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false)
  const [showScoreDialog, setShowScoreDialog] = useState(false)
  const [scoreSessionId, setScoreSessionId] = useState('')
  const [timedOutSessionId, setTimedOutSessionId] = useState('')
  const [showTimeCompletedNotice, setShowTimeCompletedNotice] = useState(false)
  const [isEvaluatingPractice, setIsEvaluatingPractice] = useState(false)
  const [evaluationStartedAt, setEvaluationStartedAt] = useState(0)
  const [evaluationProgress, setEvaluationProgress] = useState(0)
  const [isPracticeSubmitted, setIsPracticeSubmitted] = useState(false)
  const [sessionPage, setSessionPage] = useState(0)
  const [sessionPageSize, setSessionPageSize] = useState(getPracticeSessionPageSize)
  const [activeSessionId, setActiveSessionId] = useState('')
  const questionCardRefs = useRef({})

  const closeScoreDialog = useCallback(() => {
    setShowScoreDialog(false)
    setScoreSessionId('')
  }, [])

  const practiceRows = useMemo(() => {
    const sessionsById = new Map(getPracticeSessions(selectedCard).map((session) => [String(session.id), session]))

    return getPracticeRows(selectedCard, now).map((row) => {
      const status = sessionStatuses[row.id] || row.status
      const session = sessionsById.get(String(row.id)) ?? row
      return {
        ...row,
        status,
        hasCompletedAttempt: Boolean(session.practiceAttemptHistory?.length || session.practiceSubmitted),
        isRetakeInProgress: Boolean(session.practiceAttemptHistory?.length) && String(status).toLowerCase() === 'in progress',
        marks: session.practiceAttemptHistory?.length || isFinishedPracticeStatus(status)
          ? getLatestPracticeMarks({ ...session, status })
          : '-',
      }
    })
  }, [now, selectedCard, sessionStatuses])

  const visiblePracticeRows = useMemo(() => practiceRows.filter((row) => {
    if (sessionFilter === 'all') return true
    if (sessionFilter === 'in-progress') return String(row.status).trim().toLowerCase() === 'in progress'
    return row.type.toLowerCase() === sessionFilter
  }), [practiceRows, sessionFilter])
  const sessionPageCount = Math.max(1, Math.ceil(visiblePracticeRows.length / sessionPageSize))
  const currentSessionPage = Math.min(sessionPage, sessionPageCount - 1)
  const paginatedPracticeRows = useMemo(() => {
    const startIndex = currentSessionPage * sessionPageSize
    return visiblePracticeRows.slice(startIndex, startIndex + sessionPageSize)
  }, [currentSessionPage, sessionPageSize, visiblePracticeRows])
  const sessionFilterCounts = useMemo(() => ({
    all: practiceRows.length,
    scheduled: practiceRows.filter((row) => row.type === 'Scheduled').length,
    normal: practiceRows.filter((row) => row.type === 'Normal').length,
    inProgress: practiceRows.filter((row) => String(row.status).trim().toLowerCase() === 'in progress').length,
  }), [practiceRows])

  const activeSession = practiceRows.find((row) => row.id === activeSessionId) ?? practiceRows[0] ?? null
  const activeSessionTimeoutKey = activeSession?.id ?? ''
  const activeSessionCountdown = activeSession?.countdown ?? ''
  const activeSessionType = activeSession?.type ?? ''

  const completedScoreRows = useMemo(() => {
    const sessionsById = new Map(getPracticeSessions(selectedCard).map((session) => [String(session.id), session]))
    const finishedRows = practiceRows.filter((row) => (
      (row.hasCompletedAttempt || isFinishedPracticeStatus(row.status))
      && (!scoreSessionId || String(row.id) === String(scoreSessionId))
    ))
    let attemptIndex = 0

    return finishedRows.flatMap((row) => {
      const session = sessionsById.get(String(row.id)) ?? row
      const attemptHistory = Array.isArray(session.practiceAttemptHistory) ? session.practiceAttemptHistory : []
      const sessionTotalMarks = getPracticeSessionTotalMarks(session)
      if (attemptHistory.length) {
        return attemptHistory.map((record) => {
          attemptIndex += 1
          return {
            id: String(record.id ?? `${row.id}-attempt-${attemptIndex}`),
            attempt: `Attempt ${attemptIndex}`,
            dateTime: formatDateTime(record.attemptedAt) || row.dateTime || '-',
            mcq: Number(row.mcq || 0) > 0 ? Number(record.mcq || 0) : '-',
            saqs: Number(row.saqs || 0) > 0 ? Number(record.saqs || 0) : '-',
            laqs: Number(row.laqs || 0) > 0 ? Number(record.laqs || 0) : '-',
            obtained: Number(record.obtained || 0),
            total: sessionTotalMarks || Number(record.total || 0),
          }
        })
      }

      const liveAttempt = activeSessionTimeoutKey === row.id
        ? { answers, tryLaterKeys: Array.from(tryLaterQuestions), isSubmitted: isPracticeSubmitted }
        : null
      const attempt = liveAttempt ?? sessionAttempts[row.id]
      const sessionForScore = attempt
        ? {
            ...session,
            practiceAnswers: attempt.answers ?? session.practiceAnswers ?? {},
            practiceTryLaterKeys: attempt.tryLaterKeys ?? session.practiceTryLaterKeys ?? [],
            practiceSubmitted: Boolean(attempt.isSubmitted ?? session.practiceSubmitted),
          }
        : session
      const score = getSessionScore(sessionForScore)
      attemptIndex += 1

      return [{
        id: row.id,
        attempt: `Attempt ${attemptIndex}`,
        dateTime: row.dateTime || '-',
        mcq: Number(row.mcq || 0) > 0 ? score.mcq : '-',
        saqs: Number(row.saqs || 0) > 0 ? score.saqs : '-',
        laqs: Number(row.laqs || 0) > 0 ? score.laqs : '-',
        obtained: score.obtained,
        total: getPracticeSessionTotalMarks(session, score.total),
      }]
    })
  }, [activeSessionTimeoutKey, answers, isPracticeSubmitted, practiceRows, scoreSessionId, selectedCard, sessionAttempts, tryLaterQuestions])

  const scoreRows = useMemo(() => {
    if (completedScoreRows.length <= 2) return completedScoreRows
    const recentAttempt = completedScoreRows[completedScoreRows.length - 1]
    return [completedScoreRows[0], completedScoreRows[1], { ...recentAttempt, attempt: 'Recent Attempt' }]
  }, [completedScoreRows])

  const questions = useMemo(() => (Array.isArray(activeSession?.questions) ? activeSession.questions : []), [activeSession])
  const questionSections = useMemo(() => buildQuestionSections(questions), [questions])
  const orderedQuestionItems = useMemo(() => questionSections.flatMap((section) => section.items), [questionSections])
  const totalMarks = useMemo(() => questions.reduce((total, question) => total + getQuestionMarks(question), 0), [questions])
  const typeCounts = useMemo(() => questions.reduce((counts, question) => {
    const type = getQuestionType(question)
    return {
      mcq: counts.mcq + (type === 'MCQ' ? 1 : 0),
      saqs: counts.saqs + (type === 'SAQs' ? 1 : 0),
      laqs: counts.laqs + (type === 'LAQs' ? 1 : 0),
    }
  }, { mcq: 0, saqs: 0, laqs: 0 }), [questions])
  const answeredCount = useMemo(() => questions.filter((question, index) => (
    getQuestionAnswerKeys(question, index).some((key) => hasAnswerValue(answers[key]))
  )).length, [answers, questions])

  const competencyName = selectedCard?.competencyName || `Competency ${selectedCard?.competencyCode ?? ''}`
  const practiceSubject = selectedCard ? getCardSubject(selectedCard) : ''
  const practiceYear = selectedCard ? getCardYear(selectedCard) : ''

  useEffect(() => {
    if (previousSessionFilter.current !== sessionFilter) setSessionPage(0)
    previousSessionFilter.current = sessionFilter
  }, [sessionFilter])

  useEffect(() => {
    if (sessionFilter === 'in-progress' && sessionFilterCounts.inProgress === 0) setSessionFilter('all')
  }, [sessionFilter, sessionFilterCounts.inProgress])

  useEffect(() => {
    const updatePageSize = () => setSessionPageSize(getPracticeSessionPageSize())
    window.addEventListener('resize', updatePageSize)
    window.visualViewport?.addEventListener('resize', updatePageSize)
    return () => {
      window.removeEventListener('resize', updatePageSize)
      window.visualViewport?.removeEventListener('resize', updatePageSize)
    }
  }, [])

  useEffect(() => {
    setSessionPage((currentPage) => Math.min(currentPage, sessionPageCount - 1))
  }, [sessionPageCount])

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!showSubmitConfirm && !showScoreDialog) return undefined
    const handleKeyDown = (event) => {
      if (event.key !== 'Escape') return
      setShowSubmitConfirm(false)
      closeScoreDialog()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [closeScoreDialog, showScoreDialog, showSubmitConfirm])

  // Autosave the live attempt so leaving or refreshing keeps answers.
  useEffect(() => {
    if (mode !== 'player' || !activeSessionTimeoutKey || isReviewingAttempt) return
    const attempt = { answers, tryLaterKeys: Array.from(tryLaterQuestions), isSubmitted: isPracticeSubmitted }
    setSessionAttempts((current) => ({ ...current, [activeSessionTimeoutKey]: attempt }))
    writePracticeSessionAttempt(selectedCard, activeSessionTimeoutKey, attempt)
  }, [activeSessionTimeoutKey, answers, isPracticeSubmitted, isReviewingAttempt, mode, selectedCard, tryLaterQuestions])

  // Scheduled sessions whose window has closed become Expired.
  useEffect(() => {
    const expiredRows = practiceRows.filter((row) => (
      row.type === 'Scheduled' && row.countdown === '00:00:00' && row.status !== 'Completed' && row.status !== 'Expired'
    ))
    if (!expiredRows.length) return

    expiredRows.forEach((row) => writePracticeSessionStatus(selectedCard, row.id, 'Expired'))
    setSessionStatuses((current) => {
      let changed = false
      const next = { ...current }
      expiredRows.forEach((row) => {
        if (current[row.id] !== 'Completed' && current[row.id] !== 'Expired') {
          next[row.id] = 'Expired'
          changed = true
        }
      })
      return changed ? next : current
    })
  }, [practiceRows, selectedCard])

  const finishAttempt = useCallback((status) => {
    const finalAttempt = { answers, tryLaterKeys: Array.from(tryLaterQuestions), isSubmitted: true }
    setIsEvaluatingPractice(false)
    setIsPracticeSubmitted(true)
    setEvaluationStartedAt(0)
    if (!activeSessionTimeoutKey) return

    setSessionAttempts((current) => ({ ...current, [activeSessionTimeoutKey]: finalAttempt }))
    writePracticeSessionAttempt(selectedCard, activeSessionTimeoutKey, finalAttempt)
    writePracticeSessionStatus(selectedCard, activeSessionTimeoutKey, status)
    setSelectedCard((current) => {
      const nextCard = appendPracticeAttemptRecord(current, activeSessionTimeoutKey, finalAttempt, status)
      persistSelectedPracticeCard(nextCard)
      return nextCard
    })
    setSessionStatuses((current) => ({ ...current, [activeSessionTimeoutKey]: status }))
  }, [activeSessionTimeoutKey, answers, selectedCard, tryLaterQuestions])

  useEffect(() => {
    if (!isEvaluatingPractice || !evaluationStartedAt) return undefined

    const updateProgress = () => {
      const elapsed = Date.now() - evaluationStartedAt
      setEvaluationProgress(Math.min(100, Math.round((elapsed / PRACTICE_EVALUATION_DURATION_MS) * 100)))
      if (elapsed >= PRACTICE_EVALUATION_DURATION_MS) finishAttempt('Completed')
    }

    updateProgress()
    const timer = window.setInterval(updateProgress, 500)
    return () => window.clearInterval(timer)
  }, [evaluationStartedAt, finishAttempt, isEvaluatingPractice])

  useEffect(() => {
    if (
      mode !== 'player'
      || !activeSessionTimeoutKey
      || activeSessionType !== 'Scheduled'
      || activeSessionCountdown !== '00:00:00'
      || isPracticeSubmitted
      || isEvaluatingPractice
      || showTimeCompletedNotice
      || timedOutSessionId === activeSessionTimeoutKey
    ) return

    setTimedOutSessionId(activeSessionTimeoutKey)
    setShowSubmitConfirm(false)
    setShowTimeCompletedNotice(true)
  }, [activeSessionCountdown, activeSessionTimeoutKey, activeSessionType, isEvaluatingPractice, isPracticeSubmitted, mode, showTimeCompletedNotice, timedOutSessionId])

  useEffect(() => {
    if (!showTimeCompletedNotice) return undefined
    const revealTimer = window.setTimeout(() => {
      setShowTimeCompletedNotice(false)
      setEvaluationProgress(100)
      finishAttempt('Expired')
    }, PRACTICE_TIMEOUT_NOTICE_MS)
    return () => window.clearTimeout(revealTimer)
  }, [finishAttempt, showTimeCompletedNotice])

  const leavePractice = () => {
    clearSelectedPracticeCard()
    onBack?.()
  }

  if (!selectedCard) {
    return (
      <section className="vx-content assessment-page start-practice-page logbook-scope">
        <div className="start-practice-empty">
          <span aria-hidden="true"><BookOpenCheck size={26} strokeWidth={2.2} /></span>
          <strong>No practice set selected</strong>
          <p>Choose a competency card from Learn &amp; Practice to start a session.</p>
          <button type="button" onClick={leavePractice}>
            <ArrowLeft size={15} strokeWidth={2.4} />
            Back to Learn &amp; Practice
          </button>
        </div>
      </section>
    )
  }

  const isLocked = isPracticeSubmitted || isEvaluatingPractice || showTimeCompletedNotice

  const setAnswerValue = (questionKey, value) => {
    if (isLocked) return
    setAnswers((current) => ({ ...current, [questionKey]: value }))
  }

  const toggleTryLater = (questionKey) => {
    if (isLocked) return
    setTryLaterQuestions((current) => {
      const next = new Set(current)
      if (next.has(questionKey)) next.delete(questionKey)
      else next.add(questionKey)
      return next
    })
  }

  const focusQuestionCard = (questionIndex) => {
    setActiveIndex(questionIndex)
    window.requestAnimationFrame(() => {
      const card = questionCardRefs.current[String(questionIndex)]
      if (!card) return
      const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      card.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'center', inline: 'nearest' })
      card.focus({ preventScroll: true })
    })
  }

  const getQuestionStatus = (questionKey) => {
    if (tryLaterQuestions.has(questionKey)) return 'try-later'
    const questionIndex = questions.findIndex((question, index) => getQuestionKey(question, index) === questionKey)
    const answerKeys = questionIndex >= 0 ? getQuestionAnswerKeys(questions[questionIndex], questionIndex) : [questionKey]
    return answerKeys.some((key) => hasAnswerValue(answers[key])) ? 'answered' : 'not-viewed'
  }

  const getItemEvaluation = (item) => (
    combinePartEvaluations(getPartEvaluations(item, answers))
    || evaluateQuestionReview(item.question, answers[item.key], getVisibleOptions(item), item.marks)
  )

  const getSummaryReviewClass = (item = {}) => {
    if (!isPracticeSubmitted || !item.question) return ''
    return `is-result-${getItemEvaluation(item).status.toLowerCase().replace(/\s+/g, '-')}`
  }

  const startPracticeEvaluation = () => {
    setShowSubmitConfirm(false)
    setEvaluationProgress(0)
    setEvaluationStartedAt(Date.now())
    setIsEvaluatingPractice(true)
  }

  const resetPlayerState = ({ answers: nextAnswers = {}, tryLaterKeys = [], isSubmitted = false } = {}) => {
    setActiveIndex(0)
    setAnswers(nextAnswers)
    setTryLaterQuestions(new Set(tryLaterKeys))
    setShowSubmitConfirm(false)
    setShowTimeCompletedNotice(false)
    setIsEvaluatingPractice(false)
    setEvaluationStartedAt(0)
    setEvaluationProgress(0)
    setIsPracticeSubmitted(isSubmitted)
  }

  const openPracticeSession = (row, options = {}) => {
    setShowLeaveConfirm(false)
    const isRetake = Boolean(options.retake)
    const session = getPracticeSessions(selectedCard).find((item) => String(item.id) === String(row.id)) ?? row
    const latestAttempt = [...(session.practiceAttemptHistory ?? [])]
      .sort((a, b) => (Date.parse(b.attemptedAt) || 0) - (Date.parse(a.attemptedAt) || 0))[0]
    const isReview = !isRetake && !options.resume && (row.hasCompletedAttempt || isFinishedPracticeStatus(row.status))
    setIsReviewingAttempt(isReview)
    const savedAttempt = isReview && latestAttempt
      ? { ...latestAttempt, isSubmitted: true }
      : sessionAttempts[row.id] ?? {
          answers: row.practiceAnswers ?? {},
          tryLaterKeys: row.practiceTryLaterKeys ?? [],
          isSubmitted: Boolean(row.practiceSubmitted),
        }

    if (isRetake) {
      const freshAttempt = { answers: {}, tryLaterKeys: [], isSubmitted: false }
      // Preserve older completed sessions that predate attempt-history storage.
      const cardWithHistory = !latestAttempt && row.hasCompletedAttempt
        ? appendPracticeAttemptRecord(selectedCard, row.id, savedAttempt, 'Completed')
        : selectedCard
      const nextCard = hydratePracticeCard(updatePracticeSessionInCard(cardWithHistory, row.id, {
        status: 'In Progress',
        practiceAnswers: {},
        practiceTryLaterKeys: [],
        practiceSubmitted: false,
      }))

      setSelectedCard(nextCard)
      persistSelectedPracticeCard(nextCard)
      writePracticeSessionAttempt(nextCard, row.id, freshAttempt)
      writePracticeSessionStatus(nextCard, row.id, 'In Progress')
      setSessionStatuses((current) => ({ ...current, [row.id]: 'In Progress' }))
      setSessionAttempts((current) => ({ ...current, [row.id]: freshAttempt }))
      setActiveSessionId(row.id)
      resetPlayerState()
      setMode('player')
      return
    }

    setActiveSessionId(row.id)
    resetPlayerState({
      answers: savedAttempt.answers ?? {},
      tryLaterKeys: savedAttempt.tryLaterKeys ?? [],
      isSubmitted: isReview || Boolean(savedAttempt.isSubmitted),
    })
    setMode('player')
  }

  const handleHomeClick = () => {
    if (mode === 'player') {
      if (!isReviewingAttempt && !isPracticeSubmitted) {
        setShowLeaveConfirm(true)
        return
      }
      setMode('sessions')
      return
    }
    leavePractice()
  }

  const renderQuestion = (item, orderedIndex) => {
    const questionKey = item.key
    const visibleOptions = getVisibleOptions(item)
    const descriptiveParts = getQuestionParts(item.question, questionKey)
    const selectedAnswer = answers[questionKey]
    const itemEvaluation = isPracticeSubmitted
      ? evaluateQuestionReview(item.question, selectedAnswer, visibleOptions, item.marks)
      : null
    const correctOptionKey = itemEvaluation?.correctKey || (item.type === 'MCQ' ? getMcqCorrectOptionKey(item.question, visibleOptions) : '')
    const reviewStatus = itemEvaluation?.status || ''
    const partEvaluations = getPartEvaluations(item, answers)
    const cardEvaluation = combinePartEvaluations(partEvaluations) || itemEvaluation
    const className = [
      'start-practice-answer-question',
      descriptiveParts.length ? 'is-laq-case' : '',
      `is-${getQuestionStatus(questionKey)}`,
      item.index === activeIndex ? 'is-active' : '',
      isPracticeSubmitted && cardEvaluation ? getReviewClassName(cardEvaluation.status) : '',
    ].filter(Boolean).join(' ')

    return (
      <article
        key={questionKey}
        ref={(node) => {
          if (node) questionCardRefs.current[String(item.index)] = node
          else delete questionCardRefs.current[String(item.index)]
        }}
        className={className}
        tabIndex={-1}
        onClick={() => setActiveIndex(item.index)}
      >
        {descriptiveParts.length ? (
          <div className="start-practice-laq-parts">
            <div className="start-practice-laq-case-stem">
              <strong><span>{orderedIndex + 1}.</span> Clinical Case Scenario</strong>
              <p>{getQuestionText(item.question)}</p>
            </div>
            {descriptiveParts.map((part, partIndex) => {
              const partEvaluation = partEvaluations[partIndex]
              const partAnswer = answers[part.key] ?? ''
              return (
                <label className="start-practice-laq-part" key={part.key}>
                  <span>
                    <strong>{part.label}.</strong>
                    <p>{part.text}</p>
                    {isPracticeSubmitted ? (
                      <b className={`start-practice-review-status ${getReviewClassName(partEvaluation?.status)}`}>
                        {partEvaluation?.status}
                      </b>
                    ) : null}
                    <em>{isPracticeSubmitted ? `${partEvaluation?.earnedMarks ?? 0} / ${part.marks}` : `${part.marks} Marks`}</em>
                  </span>
                  {isPracticeSubmitted ? (
                    <p className="start-practice-written-answer">{partAnswer.trim() || 'No answer written.'}</p>
                  ) : (
                    <textarea
                      rows={7}
                      value={partAnswer}
                      placeholder="Type your practice answer here..."
                      onChange={(event) => setAnswerValue(part.key, event.target.value)}
                    />
                  )}
                  {isPracticeSubmitted ? (
                    <div className={`start-practice-review-block is-descriptive-feedback ${partEvaluation?.status === 'Wrong' ? 'is-feedback-wrong' : ''}`}>
                      <FeedbackSections
                        sections={getDescriptiveFeedbackSections({
                          answer: partAnswer,
                          evaluation: partEvaluation,
                          guidance: getAnswerText(part) || getAnswerText(item.question),
                          marks: part.marks,
                        })}
                      />
                    </div>
                  ) : null}
                </label>
              )
            })}
          </div>
        ) : (
          <>
            <div className="start-practice-answer-question-head">
              <span>{orderedIndex + 1}.</span>
              <p>{getQuestionText(item.question)}</p>
              {isPracticeSubmitted ? (
                <strong className={`start-practice-review-status ${getReviewClassName(reviewStatus)}`}>{reviewStatus}</strong>
              ) : null}
              <em>{isPracticeSubmitted && itemEvaluation ? `${itemEvaluation.earnedMarks} / ${itemEvaluation.maxMarks}` : `${item.marks} Marks`}</em>
            </div>

            {item.type === 'MCQ' ? (
              <div className="start-practice-answer-options">
                {visibleOptions.map((option, optionIndex) => {
                  const optionKey = getOptionKey(option, optionIndex)
                  const isSelected = selectedAnswer === optionKey || findOptionIndexByAnswer(selectedAnswer, visibleOptions) === optionIndex
                  const isCorrect = isPracticeSubmitted && findOptionIndexByAnswer(correctOptionKey, visibleOptions) === optionIndex
                  const isWrongSelection = isPracticeSubmitted && isSelected && reviewStatus === 'Wrong'
                  return (
                    <button
                      key={optionKey}
                      type="button"
                      className={[isSelected && 'is-selected', isCorrect && 'is-correct-option', isWrongSelection && 'is-wrong-option'].filter(Boolean).join(' ')}
                      disabled={isPracticeSubmitted}
                      aria-pressed={isSelected}
                      onClick={() => setAnswerValue(questionKey, optionKey)}
                    >
                      <strong>{String.fromCharCode(65 + optionIndex)}.</strong>
                      {getOptionText(option)}
                    </button>
                  )
                })}
              </div>
            ) : isPracticeSubmitted ? (
              <p className="start-practice-written-answer">{answers[questionKey]?.trim() || 'No answer written.'}</p>
            ) : (
              <textarea
                rows={item.type === 'LAQs' ? 7 : 5}
                value={answers[questionKey] ?? ''}
                placeholder="Type your practice answer here..."
                onChange={(event) => setAnswerValue(questionKey, event.target.value)}
              />
            )}

            {isPracticeSubmitted ? (
              item.type === 'MCQ' ? (
                <div className="start-practice-review-block is-mcq">
                  <strong>Answer key &amp; rationale</strong>
                  <p>{cleanRevealAnswerText(getAnswerText(item.question))}</p>
                </div>
              ) : (
                <div className={`start-practice-review-block is-descriptive-feedback ${itemEvaluation?.status === 'Wrong' ? 'is-feedback-wrong' : ''}`}>
                  <FeedbackSections
                    sections={getDescriptiveFeedbackSections({
                      answer: answers[questionKey] ?? '',
                      evaluation: itemEvaluation,
                      guidance: getAnswerText(item.question),
                      marks: item.marks,
                    })}
                  />
                </div>
              )
            ) : null}
          </>
        )}
      </article>
    )
  }

  const renderPracticePlayer = () => {
    if (!questions.length) {
      return (
        <div className="start-practice-empty">
          <span aria-hidden="true"><CheckCircle2 size={24} strokeWidth={2.2} /></span>
          <p>No questions are available in this practice set.</p>
        </div>
      )
    }

    const activeQuestionKey = getQuestionKey(questions[activeIndex], activeIndex)
    let questionOffset = 0

    return (
      <main className="start-practice-answer-layout">
        <section className="start-practice-answer-main" aria-label="Practice questions">
          <section className="start-practice-section is-practice">
            <div className="start-practice-section-questions">
          {questionSections.map((section) => {
            const sectionOffset = questionOffset
            questionOffset += section.items.length
            return (
              <div key={section.key} className={`start-practice-answer-group is-${section.accent}`}>
                <header className="start-practice-answer-group-head">
                  <strong>{section.label}</strong>
                  <span>{formatCount(section.items.length)} Questions - {formatCount(section.marks)} Marks</span>
                </header>
                {section.items.map((item, sectionIndex) => renderQuestion(item, sectionOffset + sectionIndex))}
              </div>
            )
          })}
            </div>
          </section>
        </section>

        <aside className="start-practice-summary-panel" aria-label="Practice summary">
          <div className="start-practice-summary-card">
            <strong>Practice Summary</strong>
            <div className="start-practice-summary-mix">
              <span><em>{formatCount(typeCounts.mcq)}</em><small>MCQ</small></span>
              <span><em>{formatCount(typeCounts.saqs)}</em><small>SAQs</small></span>
              <span><em>{formatCount(typeCounts.laqs)}</em><small>LAQs</small></span>
            </div>
            <div className="start-practice-summary-progress">
              <span>Schedule</span>
              {activeSession ? (
                <strong className={`start-practice-title-schedule ${activeSession.type === 'Scheduled' ? 'is-scheduled' : 'is-normal'} ${activeSession.countdown === '00:00:00' ? 'is-expired' : ''}`}>
                  {activeSession.type === 'Scheduled' ? (
                    <>
                      <Timer size={12} strokeWidth={2.2} />
                      {activeSession.countdown}
                    </>
                  ) : 'Normal'}
                </strong>
              ) : null}
            </div>
            <div className="start-practice-summary-nav" aria-label="Question status">
              {orderedQuestionItems.map((item, index) => (
                <button
                  key={item.key}
                  type="button"
                  className={[`is-${getQuestionStatus(item.key)}`, getSummaryReviewClass(item), item.index === activeIndex ? 'is-active' : ''].filter(Boolean).join(' ')}
                  aria-label={`Question ${index + 1}`}
                  onClick={() => focusQuestionCard(item.index)}
                >
                  {index + 1}
                </button>
              ))}
            </div>
            {!isPracticeSubmitted ? (
              <>
                <div className="start-practice-summary-legend">
                  <span className="is-answered">Answered</span>
                  <span className="is-try-later">Try Later</span>
                  <span className="is-not-viewed">Not Viewed</span>
                  <span className="is-viewed">Viewed</span>
                </div>
                <button
                  type="button"
                  className={`start-practice-summary-try-later ${tryLaterQuestions.has(activeQuestionKey) ? 'is-marked' : ''}`}
                  disabled={isEvaluatingPractice || showTimeCompletedNotice}
                  onClick={() => toggleTryLater(activeQuestionKey)}
                >
                  Try Later
                </button>
              </>
            ) : null}
            <button
              type="button"
              className={`start-practice-submit-btn ${isPracticeSubmitted ? 'is-reset' : ''}`}
              disabled={isPracticeSubmitted || isEvaluatingPractice || showTimeCompletedNotice}
              onClick={() => setShowSubmitConfirm(true)}
            >
              {isPracticeSubmitted ? (activeSession?.isRetakeInProgress ? 'Resume Retake' : 'Retake Practice') : 'Submit Practice'}
            </button>
          </div>
        </aside>
      </main>
    )
  }

  const renderSessions = () => (
    <>
      <div className="start-practice-title-actions">
        <div className="start-practice-session-filters" role="group" aria-label="Filter practice sessions">
          {SESSION_FILTERS.map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={sessionFilter === value ? 'is-active' : ''}
              aria-pressed={sessionFilter === value}
              onClick={() => setSessionFilter(value)}
            >
              {label}
              <span>{sessionFilterCounts[value]}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          className={`start-practice-title-progress ${sessionFilter === 'in-progress' ? 'is-active' : ''} ${sessionFilterCounts.inProgress > 0 ? 'has-live-count' : 'is-empty'}`}
          aria-pressed={sessionFilter === 'in-progress'}
          onClick={() => setSessionFilter('in-progress')}
        >
          Live practice
          <span>{sessionFilterCounts.inProgress}</span>
        </button>
      </div>

      <section className="start-practice-session-card" aria-label={`${selectedCard.competencyCode} practice sessions`}>
        <div className="start-practice-session-grid" role="table" aria-label="Practice sessions">
          <div className="start-practice-session-grid-head" role="row">
            <span role="columnheader">Practice</span>
            <span role="columnheader">Schedule</span>
            <span role="columnheader">Question mix</span>
            <span role="columnheader">Status</span>
            <span role="columnheader">Marks</span>
            <span role="columnheader">Action</span>
          </div>
          {paginatedPracticeRows.length ? paginatedPracticeRows.map((row) => {
            const isFinishedRow = row.hasCompletedAttempt || isFinishedPracticeStatus(row.status)
            const statusLabel = row.isRetakeInProgress ? 'Completed' : row.status

            return (
              <div className={`start-practice-session-row ${isFinishedRow ? 'is-finished' : ''}`} role="row" key={row.id}>
                <span className="start-practice-session-primary" role="cell">
                  <strong><BookOpenCheck size={14} strokeWidth={2.2} />{row.label}</strong>
                  <em><CalendarDays size={13} strokeWidth={2.1} />{row.dateTime}</em>
                </span>
                <span className="start-practice-session-detail is-schedule" role="cell">
                  {row.type === 'Scheduled' ? (
                    <strong className={`start-practice-countdown-badge ${row.countdown === '00:00:00' ? 'is-expired' : 'is-live'}`}>
                      <Timer size={13} strokeWidth={2.1} />
                      {row.countdown}
                    </strong>
                  ) : (
                    <strong className="start-practice-normal-badge">Normal</strong>
                  )}
                </span>
                <span className="start-practice-session-mix" role="cell" aria-label={`${row.mcq} MCQ, ${row.laqs} LAQs, ${row.saqs} SAQs`}>
                  <span><strong>{row.mcq}</strong><em>MCQ</em></span>
                  <span><strong>{row.laqs}</strong><em>LAQs</em></span>
                  <span><strong>{row.saqs}</strong><em>SAQs</em></span>
                </span>
                <span role="cell">
                  <span className={`start-practice-status is-${String(statusLabel).toLowerCase().replace(/\s+/g, '-')}`}>{statusLabel}</span>
                </span>
                <span className="start-practice-session-marks" role="cell" aria-label={`Marks ${row.marks}`}>{row.marks}</span>
                <span className="start-practice-session-action" role="cell">
                  <button
                    type="button"
                    className="start-practice-row-score"
                    disabled={!isFinishedRow}
                    onClick={() => {
                      setScoreSessionId(row.id)
                      setShowScoreDialog(true)
                    }}
                  >
                    <Trophy size={13} strokeWidth={2.3} />
                    Score
                  </button>
                  <button
                    type="button"
                    className={`start-practice-row-start ${isFinishedRow ? 'is-view-retake' : ''}`}
                    onClick={() => openPracticeSession(row)}
                  >
                    {isFinishedRow ? <Eye size={13} strokeWidth={2.4} /> : <Play size={13} strokeWidth={2.4} />}
                    {isFinishedRow ? 'Review' : Object.keys(row.practiceAnswers ?? {}).length ? 'Resume' : 'Start'}
                  </button>
                  <button
                    type="button"
                    className="start-practice-row-retake"
                    disabled
                    onClick={() => openPracticeSession(row, row.isRetakeInProgress ? { resume: true } : { retake: true })}
                  >
                    <RotateCcw size={13} strokeWidth={2.4} />
                    Retake
                  </button>
                </span>
              </div>
            )
          }) : (
            <div className="start-practice-session-row is-empty" role="row">
              <span className="start-practice-session-empty" role="cell">No practice sessions match this filter.</span>
            </div>
          )}
        </div>
        <footer className="start-practice-session-footer" aria-label="Practice session pagination">
          <button type="button" onClick={() => setSessionPage((page) => Math.max(0, page - 1))} disabled={currentSessionPage <= 0}>
            <ChevronLeft size={15} strokeWidth={2.4} />
            Previous
          </button>
          <span>Page {visiblePracticeRows.length ? currentSessionPage + 1 : 0} of {visiblePracticeRows.length ? sessionPageCount : 0}</span>
          <button
            type="button"
            onClick={() => setSessionPage((page) => Math.min(sessionPageCount - 1, page + 1))}
            disabled={currentSessionPage >= sessionPageCount - 1 || !visiblePracticeRows.length}
          >
            Next
            <ChevronRight size={15} strokeWidth={2.4} />
          </button>
        </footer>
      </section>
    </>
  )

  return (
    <section className={`vx-content assessment-page start-practice-page logbook-scope is-${mode}`}>
      <div className="start-practice-shell">
        {mode === 'sessions' ? (
          <PageNavigationHeader
            items={['My Pages', { label: 'Learn & Practice', onClick: leavePractice }, 'Start practice']}
            onBack={leavePractice}
            canForward={false}
          />
        ) : null}
        <header className={`start-practice-title-bar ${mode === 'player' ? 'is-player-header' : ''}`}>
          <div className="start-practice-title-main">
            <button
              type="button"
              className="start-practice-title-back"
              aria-label="Home"
              title="Home"
              onClick={handleHomeClick}
            >
              <Home size={15} strokeWidth={2.3} />
            </button>
            <div className="start-practice-heading-copy">
              <div className="start-practice-heading-line">
                {mode === 'sessions' ? (
                  <strong>{practiceSubject} <span aria-hidden="true">&middot;</span> {practiceYear}</strong>
                ) : (
                  <strong className="start-practice-competency-badge" tabIndex={0}>
                    {selectedCard.competencyCode}
                    <Info size={11} strokeWidth={2.4} />
                    <span role="tooltip">{competencyName}</span>
                  </strong>
                )}
              </div>
              {mode === 'sessions' ? (
                <span>{selectedCard.competencyCode ? <><b>{selectedCard.competencyCode}</b> &middot; </> : null}{competencyName}</span>
              ) : null}
            </div>
          </div>
          {mode === 'sessions' ? (
            <button
              type="button"
              className="start-practice-title-analytics"
              disabled={!onOpenAnalytics}
              onClick={() => onOpenAnalytics?.({
                ...selectedCard,
                practiceSessions: getPracticeSessions(selectedCard).map((session) => ({
                  ...session,
                  status: sessionStatuses[session.id] || session.status,
                })),
              })}
            >
              <BarChart3 size={15} strokeWidth={2.2} />
              View analytics
            </button>
          ) : (
            <div className="start-practice-title-meta" aria-label="Practice session summary">
              <span className="start-practice-title-attended">
                <em>Attended</em>
                <strong>{answeredCount} / {questions.length}</strong>
              </span>
              <div className="start-practice-title-totals">
                <span><em>Total ques</em><strong>{formatCount(questions.length)}</strong></span>
                <span><em>Total Marks</em><strong>{formatCount(totalMarks)}</strong></span>
              </div>
            </div>
          )}
        </header>

        {mode === 'sessions' ? renderSessions() : renderPracticePlayer()}
      </div>

      {showSubmitConfirm ? createPortal(
        <div
          className="start-practice-confirm-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowSubmitConfirm(false)
          }}
        >
          <div className="start-practice-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="start-practice-submit-title">
            <strong id="start-practice-submit-title">Do you want to submit this Practice now?</strong>
            <div className="start-practice-confirm-summary" aria-label="Submission summary">
              <span><em>Answered</em><strong>{answeredCount} / {questions.length}</strong></span>
              <span><em>Total Marks</em><strong>{formatCount(totalMarks)}</strong></span>
            </div>
            <div className="start-practice-confirm-actions">
              <button type="button" className="is-secondary" onClick={() => setShowSubmitConfirm(false)}>No</button>
              <button type="button" className="is-primary" onClick={startPracticeEvaluation}>Yes</button>
            </div>
          </div>
        </div>,
        document.body,
      ) : null}

      {showLeaveConfirm && !isLocked ? (
        <PracticeLeaveDialog
          onClose={() => setShowLeaveConfirm(false)}
          onSave={() => {
            const nextCard = updatePracticeSessionInCard(selectedCard, activeSessionTimeoutKey, {
              practiceAnswers: answers,
              practiceTryLaterKeys: Array.from(tryLaterQuestions),
              practiceSubmitted: false,
            })
            setSelectedCard(nextCard)
            persistSelectedPracticeCard(nextCard)
            setShowLeaveConfirm(false)
            setMode('sessions')
          }}
        />
      ) : null}

      {showTimeCompletedNotice ? createPortal(
        <div className="start-practice-confirm-backdrop is-time-completed" role="presentation">
          <div
            className="start-practice-confirm-modal start-practice-time-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="start-practice-time-title"
            aria-describedby="start-practice-time-copy"
          >
            <span aria-hidden="true"><Timer size={24} strokeWidth={2.2} /></span>
            <strong id="start-practice-time-title">Time completed</strong>
            <p id="start-practice-time-copy">Your scheduled practice time is over. Answers will now be evaluated and revealed.</p>
          </div>
        </div>,
        document.body,
      ) : null}

      {showScoreDialog ? createPortal(
        <div
          className="start-practice-confirm-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeScoreDialog()
          }}
        >
          <div className="start-practice-confirm-modal start-practice-score-modal" role="dialog" aria-modal="true" aria-labelledby="start-practice-score-title">
            <header className="start-practice-score-head">
              <strong id="start-practice-score-title">
                <Trophy size={17} strokeWidth={2.3} />
                Practice Score
              </strong>
              <button type="button" onClick={closeScoreDialog} aria-label="Close score">
                <X size={16} strokeWidth={2.4} />
              </button>
            </header>
            <div className="start-practice-score-table-wrap">
              <table className="start-practice-score-table">
                <thead>
                  <tr>
                    <th>Practice Score</th>
                    <th>Date &amp; Time</th>
                    <th>MCQ</th>
                    <th>SAQs</th>
                    <th>LAQs</th>
                    <th>Obt. Marks</th>
                    <th>Total Marks</th>
                  </tr>
                </thead>
                <tbody>
                  {scoreRows.length ? scoreRows.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <span className={`start-practice-score-attempt-badge ${row.attempt === 'Recent Attempt' ? 'is-recent' : ''}`}>{row.attempt}</span>
                      </td>
                      <td>{row.dateTime}</td>
                      <td>{row.mcq}</td>
                      <td>{row.saqs}</td>
                      <td>{row.laqs}</td>
                      <td>{row.obtained}</td>
                      <td>{row.total}</td>
                    </tr>
                  )) : (
                    <tr><td colSpan="7">No score is available yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <button type="button" className="start-practice-score-close" onClick={closeScoreDialog}>Close</button>
          </div>
        </div>,
        document.body,
      ) : null}

      {isEvaluatingPractice ? createPortal(
        <div className="start-practice-confirm-backdrop is-evaluating" role="presentation">
          <div
            className="start-practice-confirm-modal start-practice-evaluation-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="start-practice-evaluation-title"
            aria-describedby="start-practice-evaluation-message"
          >
            <div
              className="start-practice-evaluation-ring"
              style={{ '--evaluation-progress': `${evaluationProgress * 3.6}deg` }}
              aria-label={`Evaluation ${evaluationProgress}% complete`}
            >
              <span>{evaluationProgress}%</span>
            </div>
            <strong id="start-practice-evaluation-title">Evaluating practice</strong>
            <p>Checking your answers and preparing feedback.</p>
            <small id="start-practice-evaluation-message">Please wait. Do not close or refresh this page.</small>
          </div>
        </div>,
        document.body,
      ) : null}
    </section>
  )
}
