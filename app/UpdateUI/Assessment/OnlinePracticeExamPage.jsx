"use client";
import { DescriptiveAnswerEditor, hasAnswerContent } from './OnlineProctoredExamPage'
import FlagOutlined from '@mui/icons-material/OutlinedFlag'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AlertTriangle, ArrowLeft, Award, CalendarDays, Check, Eye, CheckCircle2, ChevronLeft, ChevronRight, Clock3, BookOpenCheck, FileText, Hash, Info, ListChecks, LogOut, ScanLine, Moon, Sun, Timer, X } from '../components/icons'
import '../../css-styles/css/Assessment/assessment-pages.css'
import { useTheme } from '../../components/themeContent'
import { getStudentAuthToken, getLoggedInStudentId } from '../../commonFunction/commonFunction'
import { confirmLiveStart, restoreEncryptedExamPaper, serverNowMs, submitNewUiAssessment, getNewUiAssessments } from '../../helper/apicalls/components/assessment'
import { getExamCollegeLogo, writeExamSessionAssessment } from './examSessionStorage'
import { nmcSectionKey, nmcSectionTitleFromKey } from './nmcClassification'

const APP_PAGES = {
  MY_ASSESSMENT: 'my-assessment',
}

const ONLINE_PRACTICE_EXAM_STORAGE_KEY = 'vx-online-practice-exam-assessment'
const ASSESSMENT_PUBLISHED_STORAGE_KEY = 'vx-assessment-published'
const CREATE_ASSESSMENT_SECTION_TITLES_KEY = 'vx-create-assessment-section-titles'
const CREATE_ASSESSMENT_SECTION_ORDER_KEY = 'vx-create-assessment-section-order'
const CREATE_ASSESSMENT_CUSTOM_SECTIONS_KEY = 'vx-create-assessment-custom-sections'
const STUDENT_EXAM_TIME_EXTENSIONS_KEY = 'vx-student-exam-time-extensions'
const STUDENT_EXAM_TIME_EXTENSION_EVENT = 'vx-student-exam-time-extension-changed'
const STUDENT_EXAM_SUBMISSION_STATUS_KEY = 'vx-student-exam-submission-status'
const STUDENT_EXAM_SUBMISSION_STATUS_EVENT = 'vx-student-exam-submission-status-changed'
const STUDENT_EXAM_SESSION_KEY = 'vx-student-exam-session'
const STUDENT_EXAM_SESSION_EVENT = 'vx-student-exam-session-changed'
const STUDENT_EXAM_RESET_KEY = 'vx-student-exam-reset-state'
const STUDENT_EXAM_RESET_EVENT = 'vx-student-exam-reset-changed'
const ONLINE_PRACTICE_ATTEMPT_STORAGE_KEY = 'vx-online-practice-exam-attempts'
const ASSESSMENT_PUBLISHED_CHANGED_EVENT = 'vx-assessment-published-changed'
// Browser-saved attempt state is kept per logged-in student, so two students sharing one
// browser never see each other's answers (same rule as the proctored exam page).
const resolvePracticeStudentId = (assessment) => getLoggedInStudentId(assessment) || 'anonymous-student'
const PREVIEW_SECTION_CONFIG = [
  { key: 'MCQ', defaultTitle: 'Multiple Choice Question' },
  { key: 'SAQs', defaultTitle: 'Short Answer Questions' },
  { key: 'MEQs', defaultTitle: 'Modified Essay Questions' },
  { key: 'LAQs', defaultTitle: 'Long Answer Questions' },
]

const readSelectedAssessment = () => {
  try {
    const parsed = JSON.parse(window.sessionStorage.getItem(ONLINE_PRACTICE_EXAM_STORAGE_KEY) || 'null')
    if (parsed && typeof parsed === 'object') {
      // Keep attempt answers so Resume & Extend (keep answers) can restore them.
      return parsed
    }
    return null
  } catch {
    return null
  }
}

const getAssessmentId = (assessment) => (
  assessment?.id || assessment?.assessmentId || assessment?.setup?.assessmentId || 'selected-assessment'
)

const readStudentTimeExtension = (assessment, studentId = resolvePracticeStudentId(assessment)) => {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STUDENT_EXAM_TIME_EXTENSIONS_KEY) || 'null')
    const assessmentExtensions = parsed?.[getAssessmentId(assessment)]
    const studentExtension = assessmentExtensions?.[studentId]
    return studentExtension && typeof studentExtension === 'object' ? studentExtension : {}
  } catch {
    return {}
  }
}

const readStudentExamReset = (assessment, studentId = resolvePracticeStudentId(assessment)) => {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STUDENT_EXAM_RESET_KEY) || 'null')
    const reset = parsed?.[getAssessmentId(assessment)]?.[studentId]
    return reset && typeof reset === 'object' ? reset : null
  } catch {
    return null
  }
}

const readStoredAttempt = (assessment, studentId = resolvePracticeStudentId(assessment)) => {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(ONLINE_PRACTICE_ATTEMPT_STORAGE_KEY) || 'null')
    const attempt = parsed?.[getAssessmentId(assessment)]?.[studentId]
    return attempt && typeof attempt === 'object' ? attempt : null
  } catch {
    return null
  }
}

/** Read the existing nested or flat server draft contract without treating attempt metadata as answers. */
const readServerDraft = (assessment) => {
  const attempt = assessment?.attempt || {}
  const payload = attempt.answers && typeof attempt.answers === 'object' ? attempt.answers : {}
  const objectMap = (value) => value && typeof value === 'object' && !Array.isArray(value) ? value : {}
  const mcq = payload.mcq && typeof payload.mcq === 'object' ? objectMap(payload.mcq)
    : Object.fromEntries(Object.entries(payload).filter(([key]) => !['descriptive', 'mcq_statuses', 'mcqStatuses'].includes(key)))
  return {
    answers: mcq,
    descriptiveAnswers: objectMap(payload.descriptive || attempt.descriptive_answers),
    mcqQuestionStatuses: objectMap(payload.mcq_statuses || payload.mcqStatuses || attempt.mcq_statuses),
  }
}

const getInitialStoredAttempt = (assessment, studentId = resolvePracticeStudentId(assessment)) => {
  const attempt = readStoredAttempt(assessment, studentId)
  const reset = readStudentExamReset(assessment, studentId)
  if (!reset?.version) return attempt
  if (attempt?.appliedResetVersion === reset.version) return attempt
  if (reset.mode === 'clear') return { appliedResetVersion: reset.version }
  return {
    ...(attempt || {}),
    hasStarted: false,
    examStartedAt: null,
    isMcqSubmitted: false,
    isDescriptiveSubmitted: false,
    isAssessmentSubmitted: false,
    appliedResetVersion: reset.version,
  }
}

const writeStoredAttempt = (assessment, attempt, studentId = resolvePracticeStudentId(assessment)) => {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(ONLINE_PRACTICE_ATTEMPT_STORAGE_KEY) || 'null')
    const attempts = parsed && typeof parsed === 'object' ? parsed : {}
    const assessmentId = getAssessmentId(assessment)
    const assessmentAttempts = attempts[assessmentId] || {}
    window.localStorage.setItem(ONLINE_PRACTICE_ATTEMPT_STORAGE_KEY, JSON.stringify({
      ...attempts,
      [assessmentId]: {
        ...assessmentAttempts,
        [studentId]: {
          ...attempt,
          updatedAt: new Date().toISOString(),
        },
      },
    }))
  } catch {
    // Attempt restore is best-effort.
  }
}

const writeStudentSubmissionStatus = (assessment, status, studentId = resolvePracticeStudentId(assessment)) => {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STUDENT_EXAM_SUBMISSION_STATUS_KEY) || 'null')
    const statuses = parsed && typeof parsed === 'object' ? parsed : {}
    const assessmentId = getAssessmentId(assessment)
    const assessmentStatuses = statuses[assessmentId] || {}
    const nextStatuses = {
      ...statuses,
      [assessmentId]: {
        ...assessmentStatuses,
        [studentId]: {
          status,
          updatedAt: new Date().toISOString(),
        },
      },
    }

    window.localStorage.setItem(STUDENT_EXAM_SUBMISSION_STATUS_KEY, JSON.stringify(nextStatuses))
    window.dispatchEvent(new CustomEvent(STUDENT_EXAM_SUBMISSION_STATUS_EVENT, {
      detail: { assessmentId, studentId, status },
    }))
  } catch {
    // Submission status sharing is best-effort for the faculty controls page.
  }
}

const writeStudentExamSession = (assessment, loginTime, studentId = resolvePracticeStudentId(assessment)) => {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STUDENT_EXAM_SESSION_KEY) || 'null')
    const sessions = parsed && typeof parsed === 'object' ? parsed : {}
    const assessmentId = getAssessmentId(assessment)
    const assessmentSessions = sessions[assessmentId] || {}
    const nextSessions = {
      ...sessions,
      [assessmentId]: {
        ...assessmentSessions,
        [studentId]: {
          ...(assessmentSessions[studentId] || {}),
          loginTime: new Date(loginTime).toISOString(),
          examType: 'Practice',
          attendance: 'P',
          updatedAt: new Date().toISOString(),
        },
      },
    }

    window.localStorage.setItem(STUDENT_EXAM_SESSION_KEY, JSON.stringify(nextSessions))
    window.dispatchEvent(new CustomEvent(STUDENT_EXAM_SESSION_EVENT, {
      detail: { assessmentId, studentId, loginTime },
    }))
  } catch {
    // Session sharing is best-effort for the faculty controls page.
  }
}

const stripHtml = (value) => String(value ?? '')
  .replace(/<\/?[A-Za-z][^>]*>/g, ' ')
  .replace(/&nbsp;/g, ' ')
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .replace(/&amp;/g, '&')
  .replace(/\s+/g, ' ')
  .trim()

const formatDisplayDate = (value) => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-GB').replace(/\//g, '-')
}

const parseAssessmentDate = (value) => {
  if (!value) return null
  const normalized = String(value).trim()
  const isoMatch = normalized.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  const displayMatch = normalized.match(/^(\d{2})-(\d{2})-(\d{4})$/)

  if (isoMatch) return new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]))
  if (displayMatch) return new Date(Number(displayMatch[3]), Number(displayMatch[2]) - 1, Number(displayMatch[1]))

  const parsed = new Date(normalized)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

const applyAssessmentTime = (date, value) => {
  if (!date) return null
  const nextDate = new Date(date)
  const match = String(value || '').trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?$/i)

  if (!match) {
    nextDate.setHours(0, 0, 0, 0)
    return nextDate
  }

  let hours = Number(match[1])
  const minutes = Number(match[2] || 0)
  const period = String(match[3] || '').toUpperCase()

  if (period === 'PM' && hours < 12) hours += 12
  if (period === 'AM' && hours === 12) hours = 0

  nextDate.setHours(hours, minutes, 0, 0)
  return nextDate
}

const isDescriptiveQuestionType = (type) => (
  type === 'Descriptive Question'
  || String(type ?? '').toLowerCase().includes('descriptive')
  || String(type ?? '').includes('SAQs')
  || String(type ?? '').includes('MEQs')
  || String(type ?? '').includes('LAQs')
)

const getQuestionText = (question) => (
  stripHtml(question?.questionText)
  || stripHtml(question?.title)
  || stripHtml(question?.question)
  || 'Question text not available'
)

const getOptionText = (option) => (
  stripHtml(option?.label ?? option?.text ?? option?.value ?? option) || 'Option'
)

const getMarks = (question) => (
  question?.marks
  ?? question?.totalMarks
  ?? question?.mark
  ?? '-'
)

const formatMarksLabel = (value) => {
  const marks = getMarks(value)
  return marks === '-' ? '- Marks' : `${String(marks).padStart(2, '0')} Marks`
}

const hasVisibleMarks = (value) => {
  const text = String(value ?? '').trim()
  return text !== '' && text !== '-' && Number(text) !== 0
}

const getNumericMarks = (value) => {
  const marks = Number(getMarks(value))
  return Number.isFinite(marks) ? marks : 0
}

const parseMarksValue = (value) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

const getQuestionMarksTotal = (question) => {
  if (!isDescriptiveQuestionType(question?.type)) {
    if (question?.type === 'MCQ' && !parseMarksValue(question?.marks)) return 1
    return parseMarksValue(getMarks(question))
  }

  const sections = Array.isArray(question?.descriptiveSections) ? question.descriptiveSections : []
  const sectionMarks = sections.reduce((total, section) => {
    const children = Array.isArray(section.children) ? section.children : []
    const childMarks = children.reduce((sum, child) => sum + parseMarksValue(child.marks), 0)
    const ownMarks = children.length ? 0 : parseMarksValue(section.marks)
    return total + ownMarks + childMarks
  }, 0)

  return (sections.length ? 0 : parseMarksValue(getMarks(question))) + sectionMarks
}

const formatQuestionMarksBadge = (question) => {
  const totalMarks = getQuestionMarksTotal(question)
  if (totalMarks > 0) return `${totalMarks} Marks`

  const marks = getMarks(question)
  return marks == null || String(marks).trim() === '' || marks === '-' ? '\u2014 Marks' : `${marks} Marks`
}

const renderQuestionImages = (images, className = '', onPreview) => (
  Array.isArray(images) && images.length ? (
    <div className={`online-practice-question-images ${className}`.trim()} aria-label="Question images">
      {images.map((image, imageIndex) => (
        <figure key={image.id ?? `${image.name || 'image'}-${imageIndex}`}>
          <button type="button" onClick={() => onPreview?.(images, imageIndex)} aria-label={`Preview question image ${String.fromCharCode(65 + imageIndex)}`}>
            <img src={image.url} alt={image.name || `Question image ${imageIndex + 1}`} />
          </button>
          <figcaption><strong>Image {String.fromCharCode(65 + imageIndex)}</strong><span>Click to enlarge</span></figcaption>
        </figure>
      ))}
    </div>
  ) : null
)

const toRoman = (value) => {
  const numerals = [
    ['X', 10],
    ['IX', 9],
    ['V', 5],
    ['IV', 4],
    ['I', 1],
  ]
  let remaining = Math.max(1, value)
  let output = ''

  numerals.forEach(([symbol, amount]) => {
    while (remaining >= amount) {
      output += symbol
      remaining -= amount
    }
  })

  return output
}

const toLowerRoman = (value) => toRoman(value).toLowerCase()

const isCustomPreviewSectionKey = (key) => String(key ?? '').startsWith('custom-section-')

const getSummaryTypeLabel = (type) => {
  if (type === 'MCQ') return 'MCQ'
  if (String(type).includes('MEQs')) return 'MEQs'
  if (String(type).includes('LAQs')) return 'LAQs'
  if (String(type).includes('SAQs') || type === 'Descriptive Question') return 'SAQs'
  return type || 'Question'
}

/** Same section as the preview. AETCOM stays AETCOM. A custom section is kept. */
const getPreviewSectionKey = (item) => (
  nmcSectionKey(item) || getSummaryTypeLabel(item?.type)
)

const getAssessmentStorageSuffix = (setup = {}) => {
  if (setup.assessmentId) return String(setup.assessmentId)
  const signature = [
    setup.collegeName,
    setup.assessmentName,
    setup.academicYear,
    setup.examCategory,
    setup.course,
    setup.year,
  ].filter(Boolean).join('|')
  return signature ? signature.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : 'draft'
}

const readJsonStorage = (key, fallback) => {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(key) || 'null')
    return parsed ?? fallback
  } catch {
    return fallback
  }
}

const getPreviewSectionTitles = (setup = {}) => {
  const suffix = getAssessmentStorageSuffix(setup)
  const defaults = PREVIEW_SECTION_CONFIG.reduce((titles, section) => ({
    ...titles,
    [section.key]: section.defaultTitle,
  }), {})
  const customSections = Array.isArray(setup.customSections) ? setup.customSections : readJsonStorage(`${CREATE_ASSESSMENT_CUSTOM_SECTIONS_KEY}:${suffix}`, [])
  const customTitles = Array.isArray(customSections)
    ? Object.fromEntries(customSections.map((section) => [
      section.key,
      section.title || section.defaultTitle || 'New Section',
    ]))
    : {}
  const savedTitles = readJsonStorage(`${CREATE_ASSESSMENT_SECTION_TITLES_KEY}:${suffix}`, {})

  // Faculty saves lowercase standard keys; student groups use MCQ/SAQs/MEQs/LAQs.
  // Normalize each source before merging so API titles override browser fallback titles.
  const normalizeTitles = (titles) => Object.fromEntries(
    Object.entries(titles && typeof titles === 'object' && !Array.isArray(titles) ? titles : {})
      .map(([key, title]) => [
        ({ mcq: 'MCQ', saqs: 'SAQs', meqs: 'MEQs', laqs: 'LAQs' })[key.toLowerCase()] || key,
        title,
      ]),
  )
  return {
    ...defaults,
    ...normalizeTitles(customTitles),
    ...normalizeTitles(savedTitles),
    ...normalizeTitles(setup.sectionTitles),
  }
}

const getPreviewSectionOrder = (setup = {}, questions = []) => {
  const suffix = getAssessmentStorageSuffix(setup)
  const defaultOrder = PREVIEW_SECTION_CONFIG.map((section) => section.key)
  const savedOrder = readJsonStorage(`${CREATE_ASSESSMENT_SECTION_ORDER_KEY}:${suffix}`, [])
  const questionKeys = questions.map(getPreviewSectionKey).filter(Boolean)
  const orderedKeys = Array.isArray(setup.sectionOrder) ? setup.sectionOrder : Array.isArray(savedOrder) ? savedOrder : []

  return [
    ...orderedKeys,
    ...defaultOrder,
    ...questionKeys,
  ].filter((key, index, rows) => rows.indexOf(key) === index)
}

const getPreviewOrderedQuestionNumbers = (setup = {}, questions = []) => {
  const sectionOrder = getPreviewSectionOrder(setup, questions)
  const numbers = {}
  let displayNumber = 1

  sectionOrder.forEach((sectionKey) => {
    questions
      .filter((question) => getPreviewSectionKey(question) === sectionKey)
      .forEach((question, index) => {
        const globalIndex = questions.indexOf(question)
        numbers[question.id ?? `${sectionKey}-${globalIndex}`] = displayNumber
        displayNumber += 1
      })
  })

  return numbers
}

const getPreviewSectionToneClass = (key) => {
  if (key === 'MCQ') return 'type-mcq'
  if (key === 'SAQs') return 'type-saqs'
  if (key === 'MEQs') return 'type-meqs'
  if (key === 'LAQs') return 'type-laqs'
  if (isCustomPreviewSectionKey(key)) return 'type-custom'
  return 'type-custom'
}

const getDescriptiveSectionTitle = (type) => {
  const normalized = String(type || 'Descriptive Questions')
    .replace(/\bSAQs?\b/gi, '')
    .replace(/\bDirect\b/gi, 'Direct')
    .replace(/\bModified\s+Essay\b/gi, 'Essay')
    .replace(/\bDescriptive\s+Question\b/gi, 'Descriptive Questions')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  return normalized || 'Descriptive Questions'
}

const getDescriptiveSubQuestions = (question) => {
  const sections = Array.isArray(question?.descriptiveSections) ? question.descriptiveSections : []
  if (sections.length) return sections
  const subQuestions = Array.isArray(question?.subQuestions) ? question.subQuestions : []
  if (subQuestions.length) return subQuestions
  return []
}

const getInstructionLines = (value) => String(value ?? '')
  .replace(/<br\s*\/?\s*>|<\/(?:p|div|li|h[1-6])\s*>/gi, '\n')
  .split(/\n+|(?:\s*•\s*)/)
  .map(stripHtml)
  .filter(Boolean)

const parseDurationToSeconds = (value) => {
  if (typeof value === 'number' && Number.isFinite(value)) return Math.max(0, Math.round(value * 60))
  const text = String(value ?? '').trim()
  if (!text) return 0
  const parts = text.split(':').map((part) => Number(part.trim()))
  if (parts.some((part) => Number.isNaN(part))) return 0
  if (parts.length === 3) return Math.max(0, (parts[0] * 3600) + (parts[1] * 60) + parts[2])
  if (parts.length === 2) return Math.max(0, (parts[0] * 3600) + (parts[1] * 60))
  return Math.max(0, parts[0] * 60)
}

/** Display long practice durations without changing exam deadlines. */
const formatPracticeDuration = (seconds) => {
  if (seconds == null || !Number.isFinite(seconds)) return '-'
  let remaining = Math.max(0, Math.floor(seconds))
  if (remaining < 86400) return [Math.floor(remaining / 3600), Math.floor(remaining / 60) % 60, remaining % 60].map(value => String(value).padStart(2, '0')).join(':')
  const units = []
  for (const [size, label] of [[604800, 'week'], [86400, 'day'], [3600, 'hr'], [60, 'min']]) {
    const value = Math.floor(remaining / size)
    remaining %= size
    if (value) units.push(value + ' ' + label + (value === 1 ? '' : 's'))
  }
  return units.join(' ')
}

const formatCountdown = (seconds) => {
  const remaining = Math.max(0, Math.floor(seconds))
  const hours = Math.floor(remaining / 3600)
  const minutes = Math.floor((remaining % 3600) / 60)
  const secs = remaining % 60
  const pad = (value) => String(value).padStart(2, '0')

  if (hours > 0) return `${pad(hours)}:${pad(minutes)}:${pad(secs)}`
  return `${pad(minutes)}:${pad(secs)}`
}

const getDescriptiveSectionDomId = (key) => `online-practice-desc-${String(key || 'section').replace(/[^a-zA-Z0-9_-]/g, '-')}`
const getMcqQuestionKey = (question, index) => String(question?.id ?? `mcq-${index}`)
const isAnswerInputMode = (value) => String(value || '').toLowerCase().includes('answer')
const isOnlinePracticeAssessment = (assessment) => (
  String(assessment?.examMode || '').toLowerCase() === 'online'
  && String(assessment?.supervisionType || '').toLowerCase().includes('practice')
)

function OnlinePracticeExamPage({ onExit, theme: providedTheme, onToggleTheme: providedToggleTheme }) {
  const [isCompactExam, setCompactExam] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches)
  const [questionNavOpen, setQuestionNavOpen] = useState(false)
  const [isPracticeFullscreen, setPracticeFullscreen] = useState(false)
  const [fullscreenNotice, setFullscreenNotice] = useState('')
  useEffect(() => {
    const update = () => setPracticeFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', update)
    update()
    return () => document.removeEventListener('fullscreenchange', update)
  }, [])
  const togglePracticeFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
      setFullscreenNotice('')
    } catch {
      setFullscreenNotice('Fullscreen is unavailable in this browser. You can continue the practice exam.')
    }
  }

  const [viewedDescriptiveQuestions, setViewedDescriptiveQuestions] = useState({})
  const [isInformationOpen, setIsInformationOpen] = useState(false)
  const questionDialogRef = useRef(null)
  const informationDialogRef = useRef(null)
  const NavigationSurface = isCompactExam ? 'dialog' : 'div'
  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)')
    const update = () => { setCompactExam(media.matches); setQuestionNavOpen(false) }
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  const { theme: appTheme, toggleTheme } = useTheme()
  const theme = providedTheme ?? appTheme ?? 'light'
  const onToggleTheme = providedToggleTheme ?? (() => toggleTheme(theme === 'dark' ? 'light' : 'dark'))
  const [assessment, setAssessment] = useState(readSelectedAssessment)
  const [initialAttempt] = useState(() => {
    const local = getInitialStoredAttempt(assessment) || {}
    const server = readServerDraft(assessment)
    const status = String(assessment?.attempt?.status || assessment?.studentStatus || '').toLowerCase()
    const clearAt = String(assessment?.result?.answers_cleared_at || assessment?.result?.resume_unlocked_at || '')
    const cleared = Boolean(assessment?.result?.answers_cleared)
      && (!local.handledClearAt || Date.parse(clearAt) > Date.parse(local.handledClearAt))
    return {
      ...local,
      handledClearAt: cleared ? clearAt : local.handledClearAt || '',
      answers: { ...server.answers, ...(cleared ? {} : local.answers) },
      descriptiveAnswers: { ...server.descriptiveAnswers, ...(cleared ? {} : local.descriptiveAnswers) },
      mcqQuestionStatuses: { ...server.mcqQuestionStatuses, ...(cleared ? {} : local.mcqQuestionStatuses) },
      isAssessmentSubmitted: ['submitted', 'evaluated'].includes(status) || Boolean(local.isAssessmentSubmitted),
    }
  })
  const [descriptiveView, setDescriptiveView] = useState(initialAttempt.descriptiveView === 'all' ? 'all' : 'single')
  const positionRestoredRef = useRef(false)
  const agreementKey = `exam-lobby-agreement:${resolvePracticeStudentId(assessment)}:${getAssessmentId(assessment)}`
  const [hasAgreed, setHasAgreed] = useState(() => {
    try { return window.sessionStorage.getItem(agreementKey) === 'true' } catch { return false }
  })
  const [agreementPrompt, setAgreementPrompt] = useState(false)
  const [agreementShake, setAgreementShake] = useState(false)
  const agreementRef = useRef(null)
  const lobbyFooterRef = useRef(null)
  const reminderStageRef = useRef('')
  useEffect(() => {
    try { setHasAgreed(window.sessionStorage.getItem(agreementKey) === 'true') } catch { setHasAgreed(false) }
    setAgreementPrompt(false)
    reminderStageRef.current = ''
  }, [agreementKey])

  /** Persist acknowledgement only for this student's exam in the current browser tab. */
  const updateAgreement = (checked) => {
    setHasAgreed(checked)
    setAgreementPrompt(false)
    setAgreementShake(false)
    try { window.sessionStorage.setItem(agreementKey, String(checked)) } catch { /* Storage may be unavailable. */ }
  }

  const promptForAgreement = () => {
    setAgreementPrompt(true)
    setAgreementShake(true)
    agreementRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    agreementRef.current?.querySelector('input')?.focus({ preventScroll: true })
  }
  const [hasStarted, setHasStarted] = useState(Boolean(initialAttempt.hasStarted))
  useEffect(() => {
    const id = assessment?.id || assessment?.assessmentId || assessment?.setup?.assessmentId
    const rows = assessment?.questionRows
    if (!hasStarted || !id || (Array.isArray(rows) && rows.length)) return undefined
    let cancelled = false
    restoreEncryptedExamPaper(getStudentAuthToken(), id)
      .then((data) => {
        if (cancelled || !Array.isArray(data?.questionRows) || !data.questionRows.length) return
        setAssessment((current) => ({
          ...current,
          ...data,
          setup: { ...current?.setup, ...data.setup, questions: data.questionRows },
        }))
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [hasStarted, assessment?.id, assessment?.assessmentId, assessment?.setup?.assessmentId, assessment?.questionRows?.length])
  const [isInstructionsOpen, setIsInstructionsOpen] = useState(true)
  useEffect(() => {
    if (!hasStarted) return
    const page = document.querySelector('.student-exam-workspace')
    if (!page) return
    const update = () => {
      page.style.setProperty('--exam-footer-height', `${page.querySelector('.exam-controls-footer')?.getBoundingClientRect().height || 80}px`)
      page.style.setProperty('--exam-header-height', `${page.querySelector('.online-practice-header')?.getBoundingClientRect().height || 80}px`)
    }
    const observer = new ResizeObserver(update)
    page.querySelectorAll('.exam-controls-footer, .online-practice-header').forEach(element => observer.observe(element))
    update()
    return () => observer.disconnect()
  }, [hasStarted])
  const [examStartedAt, setExamStartedAt] = useState(initialAttempt.examStartedAt || null)
  const [timerNow, setTimerNow] = useState(() => serverNowMs())
  const [activeSection, setActiveSection] = useState(initialAttempt.activeSection || 'mcq')
  const [activeDescriptiveGroupKey, setActiveDescriptiveGroupKey] = useState(initialAttempt.activeDescriptiveGroupKey || '')
  const [descriptiveQuestionIndex, setDescriptiveQuestionIndex] = useState(initialAttempt.descriptiveQuestionIndex || 0)
  const [activeQuestionIndex, setActiveQuestionIndex] = useState(Number(initialAttempt.activeQuestionIndex || 0))
  const [answers, setAnswers] = useState(initialAttempt.answers || {})
  const [mcqQuestionStatuses, setMcqQuestionStatuses] = useState(initialAttempt.mcqQuestionStatuses || {})
  const [descriptiveAnswers, setDescriptiveAnswers] = useState(initialAttempt.descriptiveAnswers || {})
  const [submitModal, setSubmitModal] = useState(null)
  const [isMcqSubmitted, setIsMcqSubmitted] = useState(Boolean(initialAttempt.isMcqSubmitted))
  const [isDescriptiveSubmitted, setIsDescriptiveSubmitted] = useState(Boolean(initialAttempt.isDescriptiveSubmitted))
  const [isAssessmentSubmitted, setIsAssessmentSubmitted] = useState(Boolean(initialAttempt.isAssessmentSubmitted))
  const [appliedResetVersion, setAppliedResetVersion] = useState(Number(initialAttempt.appliedResetVersion || 0))
  const [isExitModalOpen, setIsExitModalOpen] = useState(false)
  const [isTimeLimitModalOpen, setIsTimeLimitModalOpen] = useState(false)
  const [imagePreview, setImagePreview] = useState(null)
  const [timeExtension, setTimeExtension] = useState(() => readStudentTimeExtension(assessment))
  const [assessmentError, setAssessmentError] = useState('')
  const [isStarting, setIsStarting] = useState(false)
  const startInFlightRef = useRef(false)
  const examMountedRef = useRef(true)
  useEffect(() => {
    examMountedRef.current = true
    return () => { examMountedRef.current = false }
  }, [])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submissionBusyRef = useRef(false)
  const submissionCompletedRef = useRef(false)
  const draftBusyRef = useRef(null)
  const draftSnapshotRef = useRef(null)
  const draftRequestedRef = useRef(false)
  const draftSignatureRef = useRef(null)
  const draftGenerationRef = useRef(0)
  const [handledClearAt, setHandledClearAt] = useState(initialAttempt.handledClearAt || '')
  const handledClearAtRef = useRef(initialAttempt.handledClearAt || '')
  const previousMcqAnswersRef = useRef(answers)
  const previousDescriptiveAnswersRef = useRef(descriptiveAnswers)
  const [draftSaveError, setDraftSaveError] = useState('')
  const [savedDraft, setSavedDraft] = useState(null)
  const autoSubmitRetryRef = useRef({ attempts: 0, at: 0 })

  const questionRows = Array.isArray(assessment?.questionRows) ? assessment.questionRows : []
  const mcqQuestions = useMemo(() => questionRows.filter((item) => {
    const type = String(item?.type ?? '')
    const isDescriptive = type === 'Descriptive Question'
      || type.toLowerCase().includes('descriptive')
      || type.includes('SAQs')
      || type.includes('MEQs')
      || type.includes('LAQs')
    return !isDescriptive
  }), [questionRows])
  const descriptiveQuestions = useMemo(() => questionRows.filter((item) => isDescriptiveQuestionType(item?.type)), [questionRows])
  const mcqTotalMarks = useMemo(() => (
    mcqQuestions.reduce((sum, question) => sum + getQuestionMarksTotal(question), 0)
  ), [mcqQuestions])
  const currentQuestions = activeSection === 'mcq' ? mcqQuestions : descriptiveQuestions
  const currentQuestion = currentQuestions[activeQuestionIndex] ?? null
  const setup = useMemo(() => ({
    ...assessment?.setup,
    sectionTitles: { ...(assessment?.setup?.sectionTitles || {}), ...(assessment?.sectionTitles || {}) },
    sectionOrder: assessment?.sectionOrder ?? assessment?.setup?.sectionOrder,
    customSections: assessment?.customSections ?? assessment?.setup?.customSections,
  }), [assessment])
  const currentMcqStatus = currentQuestion && activeSection === 'mcq'
    ? mcqQuestionStatuses[getMcqQuestionKey(currentQuestion, activeQuestionIndex)]
    : ''
  const examTypeValue = String(assessment?.examType || setup.examType || 'Hybrid').toLowerCase()
  const hasMcqSection = mcqQuestions.length > 0 && examTypeValue !== 'descriptive'
  const hasDescriptiveSection = descriptiveQuestions.length > 0 && examTypeValue !== 'mcq'
  const previewQuestionDisplayNumbers = useMemo(() => (
    getPreviewOrderedQuestionNumbers(setup, questionRows)
  ), [questionRows, setup])
  const currentQuestionDisplayNumber = currentQuestion
    ? previewQuestionDisplayNumbers[currentQuestion.id ?? `${getPreviewSectionKey(currentQuestion)}-${questionRows.indexOf(currentQuestion)}`] ?? activeQuestionIndex + 1
    : activeQuestionIndex + 1
  const descriptiveGroups = useMemo(() => {
    const titleMap = getPreviewSectionTitles(setup)
    const sectionOrder = getPreviewSectionOrder(setup, questionRows)
    const groupsByKey = new Map()

    descriptiveQuestions.forEach((question) => {
      const sectionKey = getPreviewSectionKey(question)
      const nmcTitle = /^(saqs-nmc-|nmc-)/i.test(sectionKey) ? nmcSectionTitleFromKey(sectionKey) : ''
      const title = titleMap[sectionKey] || nmcTitle || getDescriptiveSectionTitle(question?.type)
      const existing = groupsByKey.get(sectionKey)
      if (existing) {
        existing.questions.push(question)
        existing.totalMarks += getQuestionMarksTotal(question)
        return
      }

      groupsByKey.set(sectionKey, {
        key: sectionKey,
        title,
        totalMarks: getQuestionMarksTotal(question),
        questions: [question],
      })
    })

    const visibleSectionOrder = sectionOrder.filter((key) => (
      (key === 'MCQ' && hasMcqSection) || groupsByKey.has(key)
    ))

    return [...groupsByKey.values()]
      .sort((first, second) => sectionOrder.indexOf(first.key) - sectionOrder.indexOf(second.key))
      .map((group) => ({
        ...group,
        roman: `${toRoman(visibleSectionOrder.indexOf(group.key) + 1)}.`,
        toneClass: getPreviewSectionToneClass(group.key),
      }))
  }, [descriptiveQuestions, hasMcqSection, questionRows, setup])
  const descriptiveTotalMarks = useMemo(() => (
    descriptiveGroups.reduce((sum, group) => sum + group.totalMarks, 0)
  ), [descriptiveGroups])
  const mcqSectionTitle = getPreviewSectionTitles(setup).MCQ || 'Multiple Choice Question'
  const mcqSectionRoman = useMemo(() => {
    const sectionOrder = getPreviewSectionOrder(setup, questionRows)
    const mcqIndex = sectionOrder
      .filter((key) => (key === 'MCQ' && hasMcqSection) || descriptiveGroups.some((group) => group.key === key))
      .indexOf('MCQ')
    return `${toRoman(Math.max(0, mcqIndex) + 1)}.`
  }, [descriptiveGroups, hasMcqSection, questionRows, setup])
  const attendedMcqCount = useMemo(() => (
    mcqQuestions.filter((question, index) => (
      mcqQuestionStatuses[getMcqQuestionKey(question, index)] === 'answered'
    )).length
  ), [mcqQuestionStatuses, mcqQuestions])
  const allMcqAttended = useMemo(() => (
    mcqQuestions.length > 0 && mcqQuestions.every((question, index) => {
      const status = mcqQuestionStatuses[getMcqQuestionKey(question, index)]
      return status === 'answered' || status === 'try-later'
    })
  ), [mcqQuestionStatuses, mcqQuestions])
  const mcqAllowsAnswerInput = isAnswerInputMode(setup.mcqAnswerMode || assessment?.mcqAnswerMode || setup.mcqDisplayType || assessment?.mcqDisplayType || 'Answer Input')
  const descriptiveAllowsAnswerInput = isAnswerInputMode(setup.descriptiveAnswerMode || assessment?.descriptiveAnswerMode || setup.descriptiveDisplayType || assessment?.descriptiveDisplayType || 'Answer Input')
  const visibleDescriptiveGroup = descriptiveGroups.find(group => group.key === activeDescriptiveGroupKey) || descriptiveGroups[0]
  const visibleDescriptiveIndex = Math.min(Math.max(0, Number(descriptiveQuestionIndex) || 0), Math.max(0, (visibleDescriptiveGroup?.questions.length || 1) - 1))
  const descriptiveSteps = descriptiveGroups.flatMap(group => group.questions.map((question, index) => ({ groupKey: group.key, index })))
  const descriptiveStepIndex = descriptiveSteps.findIndex(step => step.groupKey === visibleDescriptiveGroup?.key && step.index === visibleDescriptiveIndex)
  useEffect(() => {
    if (!hasStarted || activeSection !== 'descriptive' || !visibleDescriptiveGroup) return
    const key = `${visibleDescriptiveGroup.key}:${visibleDescriptiveIndex}`
    setViewedDescriptiveQuestions(current => current[key] ? current : { ...current, [key]: true })
  }, [hasStarted, activeSection, visibleDescriptiveGroup?.key, visibleDescriptiveIndex])

  /**
   * Read navigation status from the answer keys used by submission validation.
   * @param {Object} question Descriptive question with optional nested parts.
   * @param {string} groupKey Section key.
   * @param {number} index Question index within the section.
   * @returns {string} Answered, partial, viewed, or unviewed navigation state.
   */
  const descriptiveNavigationStatus = (question, groupKey, index) => {
    const sections = getDescriptiveSubQuestions(question)
    const keys = sections.length ? sections.flatMap((section, sectionIndex) =>
      (section.children ?? []).length
        ? section.children.map((child, childIndex) => child.id ?? `${question.id}-child-${sectionIndex}-${childIndex}`)
        : [section.id ?? `${question.id}-section-${sectionIndex}`]
    ) : [question.id ?? `${groupKey}-${index}`]
    const answered = keys.filter(key => hasAnswerContent(descriptiveAnswers[key])).length
    return answered === keys.length ? 'answered' : answered ? 'partially-answered'
      : viewedDescriptiveQuestions[`${groupKey}:${index}`] ? 'viewed' : 'not-viewed'
  }

  const hasPendingMcq = hasMcqSection && !isMcqSubmitted
  const hasPendingDescriptive = hasDescriptiveSection && !isDescriptiveSubmitted
  const isMcqFinalSubmit = activeSection === 'mcq' && hasPendingMcq && !hasPendingDescriptive
  const isDescriptiveFinalSubmit = activeSection === 'descriptive' && hasPendingDescriptive && !hasPendingMcq
  const isUnifiedExamView = true
  const isCombinedSubmission = hasMcqSection && hasDescriptiveSection
  const canContinueToDescriptive = isCombinedSubmission && hasPendingDescriptive && activeSection === 'mcq'
  const shouldShowMcqSubmit = !isCombinedSubmission && activeSection === 'mcq' && hasPendingMcq
  const shouldShowDescriptiveSubmit = !isCombinedSubmission && activeSection === 'descriptive' && hasPendingDescriptive
  const headerLogo = getExamCollegeLogo(assessment)
  const ThemeIcon = theme === 'dark' ? Sun : Moon
  const studentInstructionLines = getInstructionLines(
    setup.studentInstructions || assessment?.studentInstructions || assessment?.instructions || setup.instructions
    || setup.instructionsHtml || assessment?.instructionsHtml || ''
  )
  const canShowStudentInstructions = studentInstructionLines.length > 0
  useEffect(() => {
    if (hasStarted && canShowStudentInstructions && isInstructionsOpen && !isAssessmentSubmitted) {
      setIsInformationOpen(true)
      setIsInstructionsOpen(false)
    }
  }, [hasStarted, canShowStudentInstructions, isInstructionsOpen, isAssessmentSubmitted])
  // API totalDuration already includes faculty extensions, as in the proctored timer.
  const serverExtensionMinutes = Math.max(0, Number(assessment?.extendedMinutes ?? assessment?.extended_minutes ?? setup.extendedMinutes ?? 0) || 0)
  const localExtensionMinutes = Math.max(0, Number(timeExtension?.extensionMinutes || 0) || 0)
  const totalDurationSeconds = useMemo(() => assessment?.baseTotalDuration
    ? parseDurationToSeconds(assessment.baseTotalDuration) + serverExtensionMinutes * 60
    : parseDurationToSeconds(assessment?.totalDuration),
  [assessment?.baseTotalDuration, assessment?.totalDuration, serverExtensionMinutes])
  const extensionMinutes = serverExtensionMinutes + localExtensionMinutes
  const extensionSeconds = extensionMinutes * 60
  const effectiveTotalDurationSeconds = totalDurationSeconds > 0 ? totalDurationSeconds + localExtensionMinutes * 60 : 0
  const scheduledStartAt = useMemo(() => {
    const startDate = parseAssessmentDate(assessment?.startDate)
    return applyAssessmentTime(startDate, assessment?.startTime)
  }, [assessment?.startDate, assessment?.startTime])
  const scheduledStartLabel = scheduledStartAt?.toLocaleTimeString('en-US', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: true }) || '-'
  const scheduledEndAt = useMemo(() => {
    // An explicit extended deadline already includes the extension; do not add it twice.
    const extendedRaw = assessment?.extendedEndAt || assessment?.extended_end_at || setup.extendedEndAt
    if (extendedRaw) {
      const raw = String(extendedRaw).trim().replace(' ', 'T')
      const extended = new Date(/[zZ]|[+-]\d{2}:?\d{2}$/.test(raw) ? raw : `${raw}+05:30`)
      if (Number.isFinite(extended.getTime())) return extended
    }
    const endTime = assessment?.endTime || setup.endTime
    const endDate = parseAssessmentDate(assessment?.endDate || setup.endDate || assessment?.startDate)
    const explicitEnd = endTime ? applyAssessmentTime(endDate, endTime) : null
    if (explicitEnd && Number.isFinite(explicitEnd.getTime())) {
      return new Date(explicitEnd.getTime() + extensionSeconds * 1000)
    }
    return scheduledStartAt && effectiveTotalDurationSeconds > 0
      ? new Date(scheduledStartAt.getTime() + effectiveTotalDurationSeconds * 1000)
      : null
  }, [assessment?.extendedEndAt, assessment?.extended_end_at, setup.extendedEndAt,
    assessment?.endTime, setup.endTime, assessment?.endDate, setup.endDate,
    assessment?.startDate, extensionSeconds, scheduledStartAt, effectiveTotalDurationSeconds])
  const waitingForScheduledStart = Boolean(
    scheduledStartAt && timerNow < scheduledStartAt.getTime()
  )
  const lobbyStartsInSeconds = waitingForScheduledStart
    ? Math.max(1, Math.ceil((scheduledStartAt.getTime() - timerNow) / 1000))
    : 0
  const lobbyReadyCountdown = formatCountdown(lobbyStartsInSeconds)
  const lobbyStartLabel = !hasAgreed
    ? (waitingForScheduledStart ? 'Tick the box to be ready' : 'Tick the box to start')
    : waitingForScheduledStart ? `Ready, starts in ${lobbyReadyCountdown}` : 'Start Exam'
  const lobbyGuidance = !hasAgreed
    ? (waitingForScheduledStart
      ? `Lobby open. Starts in ${lobbyReadyCountdown}. Step 1: tick the box below.`
      : 'The exam has started and your time is running. Tick the box, then press Start.')
    : waitingForScheduledStart
      ? `You are ready. The button opens at ${scheduledStartLabel}.`
      : 'Press Start to open your exam.'
  const agreementReminderStage = waitingForScheduledStart ? (lobbyStartsInSeconds <= 120 ? 'two-minutes' : '') : 'started'
  useEffect(() => {
    if (hasStarted || hasAgreed || !scheduledStartAt || !agreementReminderStage
      || reminderStageRef.current === agreementReminderStage) return
    reminderStageRef.current = agreementReminderStage
    setAgreementPrompt(true)
  }, [hasStarted, hasAgreed, scheduledStartAt, agreementReminderStage])

  // Reserve the actual footer height so instructions remain reachable at every viewport size.
  useEffect(() => {
    const footer = lobbyFooterRef.current
    if (hasStarted || !footer) return undefined
    const page = footer.closest('main')
    const measure = () => page?.style.setProperty('--lobby-footer-height', `${footer.getBoundingClientRect().height}px`)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(footer)
    return () => { observer.disconnect(); page?.style.removeProperty('--lobby-footer-height') }
  }, [hasStarted, assessment])
  const isAssessmentLive = Boolean(
    scheduledStartAt
    && scheduledEndAt
    && timerNow >= scheduledStartAt.getTime()
    && timerNow <= scheduledEndAt.getTime()
  )
  const fallbackEndAt = examStartedAt && effectiveTotalDurationSeconds ? examStartedAt + (effectiveTotalDurationSeconds * 1000) : null
  const deadlineAt = scheduledEndAt?.getTime() || fallbackEndAt
  const shouldShowRemainingTime = Boolean((hasStarted || isAssessmentLive) && deadlineAt)
  const remainingDurationSeconds = shouldShowRemainingTime
    ? Math.max(0, Math.ceil((deadlineAt - timerNow) / 1000))
    : effectiveTotalDurationSeconds
  const practiceClosesLabel = deadlineAt ? new Date(deadlineAt).toLocaleString('en-GB', {
    timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true,
  }) : ''
  const timeExpired = hasStarted && shouldShowRemainingTime && remainingDurationSeconds <= 0
  const isMcqLocked = isSubmitting || isMcqSubmitted || isAssessmentSubmitted || timeExpired
  const isDescriptiveLocked = isSubmitting || isDescriptiveSubmitted || isAssessmentSubmitted || timeExpired
  const isExamActionLocked = isAssessmentSubmitted || timeExpired
  const totalPracticeSeconds = scheduledStartAt && scheduledEndAt && scheduledEndAt >= scheduledStartAt
    ? (scheduledEndAt.getTime() - scheduledStartAt.getTime()) / 1000 : effectiveTotalDurationSeconds || null
  const formattedTotalDuration = formatPracticeDuration(totalPracticeSeconds)
  const totalDurationDisplay = formattedTotalDuration !== '-'
    ? formattedTotalDuration
    : (assessment?.totalDuration || '-')
  const durationDisplay = shouldShowRemainingTime ? formatPracticeDuration(remainingDurationSeconds) : totalDurationDisplay
  const isTimeLimitCritical = shouldShowRemainingTime && remainingDurationSeconds > 0 && remainingDurationSeconds <= 300
  const headerChips = [
    { label: 'Type', value: assessment?.examType || '-', tone: 'type' },
    { label: 'Total Duration', value: totalDurationDisplay, tone: 'duration' },
    ...(shouldShowRemainingTime ? [{ label: 'Remaining Time', value: durationDisplay, tone: 'duration', isCritical: isTimeLimitCritical }] : []),
    ...(extensionMinutes > 0 ? [{ label: 'Extended', value: `+${extensionMinutes} mins`, tone: 'extended' }] : []),
    { label: 'Marks', value: assessment?.totalMarks ?? '-', tone: 'marks' },
  ]
  const detailItems = [
    { label: 'Total Marks', value: assessment?.totalMarks ?? '-', icon: Award },
    { label: 'Questions', value: assessment?.questionCount ?? setup.questionCount ?? questionRows.length, icon: Hash },
    { label: 'Total Duration', value: totalDurationDisplay, icon: Timer },
    ...(shouldShowRemainingTime ? [{ label: 'Remaining Time', value: durationDisplay, icon: Timer }] : []),
    { label: 'Start Date', value: formatDisplayDate(assessment?.startDate), icon: CalendarDays },
    { label: 'Start Time', value: scheduledStartLabel, icon: Clock3 },
    { label: 'End Date', value: formatDisplayDate(assessment?.endDate), icon: CalendarDays },
  ]
  const unattemptedQuestions = []
  if (submitModal && submitModal.phase !== 'success') {
    if (mcqAllowsAnswerInput && (submitModal.isFinal || submitModal.section === 'mcq')) {
      mcqQuestions.forEach((question, index) => {
        if (answers[getMcqQuestionKey(question, index)] == null) unattemptedQuestions.push(`MCQ ${index + 1}`)
      })
    }
    if (descriptiveAllowsAnswerInput && (submitModal.isFinal || submitModal.section === 'descriptive')) {
      descriptiveGroups.forEach((group) => group.questions.forEach((question, index) => {
        const sections = getDescriptiveSubQuestions(question)
        const keys = sections.length ? sections.flatMap((section, sectionIndex) =>
          (section.children ?? []).length
            ? section.children.map((child, childIndex) => child.id ?? `${question.id}-child-${sectionIndex}-${childIndex}`)
            : [section.id ?? `${question.id}-section-${sectionIndex}`]
        ) : [question.id ?? `${group.key}-${index}`]
        const complete = keys.every(key => hasAnswerContent(descriptiveAnswers[key]))
        if (!complete) unattemptedQuestions.push(`${group.key} ${index + 1}`)
      }))
    }
  }

  const submitModalCopy = submitModal?.isFinal
    ? {
      title: 'Submit Assessment?',
      message: `You are about to submit the complete assessment for ${assessment?.name || 'this assessment'}. Once confirmed, this assessment will be marked as completed.`,
      success: `${assessment?.name || 'Assessment'} has been completed successfully.`,
      questions: questionRows.length,
      marks: assessment?.totalMarks ?? (mcqTotalMarks + descriptiveTotalMarks),
      answered: null,
    }
    : submitModal?.section === 'descriptive'
      ? {
        title: 'Submit Descriptive Assessment?',
        message: `You are about to submit the descriptive section for ${assessment?.name || 'this assessment'}. After confirmation, descriptive responses will be locked and the MCQ section will open.`,
        success: 'Descriptive section submitted successfully.',
        questions: descriptiveQuestions.length,
        marks: descriptiveTotalMarks,
        answered: null,
      }
      : {
        title: 'Submit MCQ Assessment?',
        message: `You are about to submit the MCQ section for ${assessment?.name || 'this assessment'}. After confirmation, MCQ answers will be locked and the descriptive section will open.`,
        success: 'MCQ section submitted successfully.',
        questions: mcqQuestions.length,
        marks: mcqTotalMarks,
        answered: `${attendedMcqCount} / ${mcqQuestions.length} answered`,
      }

  const switchSection = (section) => {
    if (section === 'mcq' && !hasMcqSection) return
    if (section === 'descriptive' && !hasDescriptiveSection) return
    if (section === 'mcq' && isMcqSubmitted) return
    if (section === 'descriptive' && isDescriptiveSubmitted) return
    setActiveSection(section)
    setActiveQuestionIndex(0)
    if (section === 'descriptive' && descriptiveGroups.length) {
      setActiveDescriptiveGroupKey(descriptiveGroups[0].key)
    }
  }

  const setMcqStatus = (question, index, status) => {
    const key = getMcqQuestionKey(question, index)
    setMcqQuestionStatuses((current) => ({
      ...current,
      [key]: status,
    }))
  }

  const selectMcqOption = (question, index, optionIndex) => {
    if (!mcqAllowsAnswerInput) return
    if (isMcqLocked) return
    const key = getMcqQuestionKey(question, index)
    const isCurrentlySelected = answers[key] === optionIndex
    if (isCurrentlySelected) {
      const { [key]: _, ...rest } = answers
      setAnswers(rest)
      setMcqQuestionStatuses((current) => ({ ...current, [key]: 'viewed' }))
    } else {
      setAnswers((current) => ({ ...current, [key]: optionIndex }))
      setMcqQuestionStatuses((current) => ({ ...current, [key]: 'answered' }))
    }
  }

  const markTryLater = () => {
    if (!currentQuestion) return
    setMcqStatus(currentQuestion, activeQuestionIndex, 'try-later')
    setActiveQuestionIndex((current) => Math.min(currentQuestions.length - 1, current + 1))
  }

  const goToNextQuestion = () => {
    if (!currentQuestion) return
    const key = getMcqQuestionKey(currentQuestion, activeQuestionIndex)
    const status = mcqQuestionStatuses[key]
    if (mcqAllowsAnswerInput && !isMcqLocked && (!status || status === 'viewed' || status === 'not-viewed')) {
      setMcqStatus(currentQuestion, activeQuestionIndex, 'try-later')
    }
    if (activeQuestionIndex >= currentQuestions.length - 1 && canContinueToDescriptive) {
      setDescriptiveQuestionIndex(0)
      switchSection('descriptive')
      return
    }
    setActiveQuestionIndex((current) => Math.min(currentQuestions.length - 1, current + 1))
  }

  const updateDescriptiveAnswer = (key, value) => {
    if (!descriptiveAllowsAnswerInput || isDescriptiveLocked) return
    setDescriptiveAnswers((current) => ({
      ...current,
      [key]: value,
    }))
  }

  const startExam = async () => {
    if (startInFlightRef.current) return
    startInFlightRef.current = true
    try {
      if (isStarting) return
      if (!hasAgreed) { promptForAgreement(); return }
      if (scheduledStartAt && serverNowMs() < scheduledStartAt.getTime()) {
        setAssessmentError('Assessment is not live yet. Wait in the lobby until the start time.')
        return
      }
      setAssessmentError('')
      setIsStarting(true)

      try {
        let result
        // Retry only transient Start failures; retain the existing schedule-change handling.
        for (let attempt = 0; attempt <= 5; attempt += 1) {
          if (!examMountedRef.current) return
          try {
            result = await confirmLiveStart(
              getStudentAuthToken(),
              assessment?.id || assessment?.assessmentId || assessment?.setup?.assessmentId,
              scheduledStartAt?.getTime(),
            )
            break
          } catch (error) {
            const status = Number(error?.status)
            const transient = status === 401 || (status >= 500 && status < 600)
              || (!status && /timed out|unable to reach|failed to fetch|network/i.test(error?.message || ''))
            if (!transient || attempt === 5) throw error
            await new Promise(resolve => window.setTimeout(resolve, 2000 + Math.floor(Math.random() * 3001)))
          }
        }
        if (!examMountedRef.current) return
        if (!result.ok) {
          if (result.response?.data) {
            setAssessment((current) => ({
              ...current,
              ...result.response.data,
              setup: { ...current?.setup, ...result.response.data.setup },
            }))
          }
          const nextTime = result.response?.data?.startTime || ''
          setAssessmentError(nextTime
            ? `The start time has changed to ${nextTime}.`
            : 'The start time has changed.')
          return
        }
        const response = result.response
        if (response?.data) {
          const server = readServerDraft(response.data)
          const restoredAnswers = { ...server.answers, ...answers }
          const restoredDescriptive = { ...server.descriptiveAnswers, ...descriptiveAnswers }
          previousMcqAnswersRef.current = restoredAnswers
          previousDescriptiveAnswersRef.current = restoredDescriptive
          setAnswers(restoredAnswers)
          setDescriptiveAnswers(restoredDescriptive)
          setMcqQuestionStatuses(current => ({ ...server.mcqQuestionStatuses, ...current }))
          setAssessment((current) => ({
            ...current,
            ...response.data,
            setup: { ...current?.setup, ...response.data.setup },
          }))
          writeExamSessionAssessment(
            ONLINE_PRACTICE_EXAM_STORAGE_KEY,
            {
              ...assessment,
              ...response.data,
              id: response.data.id || assessment?.id,
              assessmentId: response.data.assessmentId || assessment?.assessmentId,
            },
          )
        }
      } catch (error) {
        if (!examMountedRef.current) return
        setAssessmentError(error?.message || 'Unable to start this assessment right now.')
        return
      } finally {
        if (examMountedRef.current) setIsStarting(false)
      }

      const startedAt = serverNowMs()
      setExamStartedAt(startedAt)
      setTimerNow(startedAt)
      setHasStarted(true)
      setIsInstructionsOpen(true)
      writeStudentExamSession(assessment, startedAt)
    } finally {
      startInFlightRef.current = false
    }
  }

  const openSubmitModal = (section) => {
    const isFinal = section === 'final' || (section === 'mcq' ? !hasPendingDescriptive : !hasPendingMcq)
    setSubmitModal({ section, isFinal, phase: 'confirm' })
  }

  const closeSubmitModal = () => {
    if (submitModal?.phase === 'success') return
    setSubmitModal(null)
  }

  const practiceAnswerPayload = useMemo(() => ({
    answers: mcqAllowsAnswerInput ? answers : {},
    descriptive_answers: descriptiveAllowsAnswerInput ? descriptiveAnswers : {},
    mcq_statuses: mcqAllowsAnswerInput ? mcqQuestionStatuses : {},
  }), [mcqAllowsAnswerInput, descriptiveAllowsAnswerInput, answers, descriptiveAnswers, mcqQuestionStatuses])

  draftSnapshotRef.current = {
    assessment_id: getAssessmentId(assessment),
    ...practiceAnswerPayload,
    canSave: hasStarted && !isAssessmentSubmitted && !timeExpired,
  }

  const currentDraftSignature = useMemo(() => JSON.stringify({
    assessment_id: getAssessmentId(assessment),
    ...practiceAnswerPayload,
  }), [assessment, practiceAnswerPayload])
  const isCurrentDraftSaved = !draftSaveError && savedDraft?.signature === currentDraftSignature

  /** Save the latest practice answers without finalizing; serialize overlapping triggers.
   * @param {boolean} force Send an unchanged snapshot for the 30-second background save.
   * @returns {Promise<boolean>} Whether the requested draft save succeeded.
   */
  const savePracticeDraft = useCallback((force = false) => {
    if (!examMountedRef.current || !draftSnapshotRef.current?.canSave
      || submissionBusyRef.current || submissionCompletedRef.current) return Promise.resolve(false)
    draftRequestedRef.current = true
    if (draftBusyRef.current) return draftBusyRef.current
    const save = async () => {
      try {
        while (draftRequestedRef.current && examMountedRef.current
          && draftSnapshotRef.current?.canSave && !submissionBusyRef.current && !submissionCompletedRef.current) {
          draftRequestedRef.current = false
          const { canSave, ...snapshot } = draftSnapshotRef.current
          const generation = draftGenerationRef.current
          const signature = JSON.stringify(snapshot)
          if (!force && signature === draftSignatureRef.current) continue
          force = false
          await submitNewUiAssessment(getStudentAuthToken(), { ...snapshot, finalize: false })
          if (generation !== draftGenerationRef.current) continue
          draftSignatureRef.current = signature
          if (examMountedRef.current) {
            setDraftSaveError('')
            setSavedDraft({ at: serverNowMs(), signature })
          }
        }
        return true
      } catch (error) {
        if (examMountedRef.current) setDraftSaveError(error?.message || 'Answers could not be saved. Retrying at the next autosave.')
        return false
      }
    }
    const pending = save()
    draftBusyRef.current = pending
    pending.finally(() => { if (draftBusyRef.current === pending) draftBusyRef.current = null })
    return pending
  }, [])

  useEffect(() => {
    if (previousMcqAnswersRef.current === answers) return
    previousMcqAnswersRef.current = answers
    void savePracticeDraft()
  }, [answers, savePracticeDraft])

  useEffect(() => {
    if (!hasStarted || isAssessmentSubmitted || timeExpired) return undefined
    const timer = window.setInterval(() => { void savePracticeDraft(true) }, 30000)
    const retry = () => { void savePracticeDraft() }
    window.addEventListener('online', retry)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('online', retry)
    }
  }, [hasStarted, isAssessmentSubmitted, timeExpired, savePracticeDraft])

  useEffect(() => {
    if (previousDescriptiveAnswersRef.current === descriptiveAnswers) return undefined
    if (!hasStarted || isAssessmentSubmitted || timeExpired) return undefined
    const timer = window.setTimeout(() => {
      previousDescriptiveAnswersRef.current = descriptiveAnswers
      void savePracticeDraft()
    }, 1200)
    return () => window.clearTimeout(timer)
  }, [descriptiveAnswers, hasStarted, isAssessmentSubmitted, timeExpired, savePracticeDraft])

  useEffect(() => {
    const assessmentId = getAssessmentId(assessment)
    if (!assessmentId || !hasStarted || isAssessmentSubmitted || !getStudentAuthToken()) return undefined
    let cancelled = false
    let inFlight = false
    let tab = 'live'
    let page = 1
    const poll = async () => {
      if (cancelled || inFlight || submissionBusyRef.current || submissionCompletedRef.current) return
      inFlight = true
      try {
        const response = await getNewUiAssessments(getStudentAuthToken(), { tab, page, limit: 50, includeSummary: false })
        const rows = Array.isArray(response?.data?.data) ? response.data.data : (Array.isArray(response?.data) ? response.data : [])
        const match = rows.find(row => String(row?.id || row?.assessmentId || '') === String(assessmentId))
        if (cancelled || submissionBusyRef.current || submissionCompletedRef.current) return
        if (!match) {
          // Continue scanning without adding a burst of requests to an active exam.
          if (response?.hasMore === true && rows.length > 0) page += 1
          else { tab = tab === 'live' ? 'all' : 'live'; page = 1 }
          return
        }
        const result = match.result || {}
        const clearAt = String(result.answers_cleared_at || result.resume_unlocked_at || '')
        const clearTime = Date.parse(clearAt)
        const handledTime = Date.parse(handledClearAtRef.current)
        const newClear = result.answers_cleared === true && Number.isFinite(clearTime)
          && (!Number.isFinite(handledTime) || clearTime > handledTime)
        if (newClear) {
          handledClearAtRef.current = clearAt
          draftGenerationRef.current += 1
          draftRequestedRef.current = false
          draftSignatureRef.current = null
          draftSnapshotRef.current = {
            ...draftSnapshotRef.current, answers: {}, descriptive_answers: {}, mcq_statuses: {},
          }
          setHandledClearAt(clearAt)
          setAnswers({})
          setDescriptiveAnswers({})
          setMcqQuestionStatuses({})
          setIsMcqSubmitted(false)
          setIsDescriptiveSubmitted(false)
          setSubmitModal(null)
          setSavedDraft(null)
          setDraftSaveError('')
          writeStoredAttempt(assessment, {
            ...(readStoredAttempt(assessment) || {}),
            answers: {}, descriptiveAnswers: {}, mcqQuestionStatuses: {},
            isMcqSubmitted: false, isDescriptiveSubmitted: false, handledClearAt: clearAt,
          })
        }
        // Sync controls without replacing in-progress answers with card payloads.
        setAssessment(current => {
          const next = {
            ...current,
            ...Object.fromEntries(['startDate', 'startTime', 'endDate', 'endTime', 'totalDuration', 'baseTotalDuration', 'result', 'studentStatus']
              .filter(key => Object.prototype.hasOwnProperty.call(match, key)).map(key => [key, match[key]])),
          }
          if (match.extendedMinutes != null || match.extended_minutes != null) {
            next.extendedMinutes = Math.max(0, Number(match.extendedMinutes ?? match.extended_minutes) || 0)
          }
          if (Object.prototype.hasOwnProperty.call(match, 'extendedEndAt')
            || Object.prototype.hasOwnProperty.call(match, 'extended_end_at') || match.result?.complete_time_reset) {
            // Explicit null clears an old extended deadline, including its setup fallback.
            next.extendedEndAt = match.extendedEndAt ?? match.extended_end_at ?? null
            next.extended_end_at = next.extendedEndAt
            next.setup = { ...current.setup, extendedEndAt: next.extendedEndAt }
          }
          writeExamSessionAssessment(ONLINE_PRACTICE_EXAM_STORAGE_KEY, next)
          return next
        })
        const status = String(match.studentStatus || match.attempt?.status || '').toLowerCase()
        if (['submitted', 'evaluated'].includes(status)) {
          submissionCompletedRef.current = true
          setIsAssessmentSubmitted(true)
        }
      } catch {
        // A failed status poll must not interrupt answering; the next interval retries.
      } finally {
        inFlight = false
      }
    }
    let interval
    const first = window.setTimeout(() => {
      void poll()
      interval = window.setInterval(poll, 30000)
    }, Math.floor(Math.random() * 30000))
    return () => { cancelled = true; window.clearTimeout(first); window.clearInterval(interval) }
  }, [assessment?.id, assessment?.assessmentId, hasStarted, isAssessmentSubmitted])

  const submitAssessmentToServer = async ({ finalize = true } = {}) => {
    if (submissionCompletedRef.current) return true
    if (submissionBusyRef.current) return false
    submissionBusyRef.current = true
    setIsSubmitting(true)
    try {
      draftRequestedRef.current = false
      await draftBusyRef.current
      await submitNewUiAssessment(getStudentAuthToken(), {
        assessment_id: getAssessmentId(assessment),
        ...practiceAnswerPayload,
        finalize,
      })
      if (finalize) submissionCompletedRef.current = true
      return true
    } finally {
      submissionBusyRef.current = false
      setIsSubmitting(false)
    }
  }

  const confirmSubmit = async () => {
    const isFinal = Boolean(submitModal?.isFinal)
    // Always persist MCQ answers when that section is submitted; descriptive may be empty.
    if (submitModal?.section === 'mcq' || submitModal?.section === 'descriptive' || isFinal) {
      try {
        if (!await submitAssessmentToServer({ finalize: isFinal })) return
      } catch (error) {
        setAssessmentError(error?.message || 'Unable to submit this assessment.')
        return
      }
    }
    if (submitModal?.section === 'mcq') {
      setIsMcqSubmitted(true)
    }
    if (submitModal?.section === 'descriptive') {
      setIsDescriptiveSubmitted(true)
    }
    if (isFinal) {
      setIsMcqSubmitted(hasMcqSection)
      setIsDescriptiveSubmitted(hasDescriptiveSection)
      setIsAssessmentSubmitted(true)
      writeStudentSubmissionStatus(assessment, 'Manual Submit')
    }
    setSubmitModal((current) => (current ? { ...current, phase: 'success' } : current))
  }

  const persistCompletedAssessment = () => {
    if (!assessment) return
    const completedAssessment = {
      ...assessment,
      status: 'completed',
      completedAt: new Date().toISOString(),
    }

    writeExamSessionAssessment(ONLINE_PRACTICE_EXAM_STORAGE_KEY, completedAssessment)

    try {
      const parsed = JSON.parse(window.localStorage.getItem(ASSESSMENT_PUBLISHED_STORAGE_KEY) || '[]')
      if (!Array.isArray(parsed)) return

      const updatedAssessments = parsed.map((item) => {
        const sameId = item?.id && assessment?.id && item.id === assessment.id
        const sameAssessment = !assessment?.id
          && item?.assessmentName === assessment?.assessmentName
          && item?.startDate === assessment?.startDate
          && item?.startTime === assessment?.startTime

        return sameId || sameAssessment ? { ...item, status: 'completed', completedAt: completedAssessment.completedAt } : item
      })

      window.localStorage.setItem(ASSESSMENT_PUBLISHED_STORAGE_KEY, JSON.stringify(updatedAssessments))
    } catch {
      // Local storage is best-effort here; the session value still keeps this navigation correct.
    } finally {
      try {
        window.dispatchEvent(new CustomEvent(ASSESSMENT_PUBLISHED_CHANGED_EVENT))
      } catch {
        // Ignore event dispatch errors in constrained environments.
      }
    }
  }

  const requestExit = () => {
    if (isAssessmentSubmitted) {
      onExit?.(APP_PAGES.MY_ASSESSMENT)
      return
    }

    setIsExitModalOpen(true)
    void savePracticeDraft()
  }

  const finishTest = () => {
    setIsExitModalOpen(false)
  }

  const exitAnyway = () => {
    setIsExitModalOpen(false)
    onExit?.(APP_PAGES.MY_ASSESSMENT)
  }

  const openImagePreview = (images, index = 0) => {
    if (!Array.isArray(images) || !images.length) return
    setImagePreview({
      images,
      index: Math.min(Math.max(0, index), images.length - 1),
    })
  }

  const closeImagePreview = () => {
    setImagePreview(null)
  }

  const moveImagePreview = (direction) => {
    setImagePreview((current) => {
      if (!current) return current
      const nextIndex = Math.min(Math.max(0, current.index + direction), current.images.length - 1)
      return { ...current, index: nextIndex }
    })
  }

  const examNavigationSteps = [
    ...mcqQuestions.map((question, index) => ({ section: 'mcq', index, question })),
    ...descriptiveSteps.map(step => ({ ...step, section: 'descriptive', question: descriptiveGroups.find(group => group.key === step.groupKey)?.questions[step.index] })),
  ]
  const examNavigationIndex = activeSection === 'mcq' ? activeQuestionIndex : mcqQuestions.length + descriptiveStepIndex
  const examQuestionNumber = activeSection === 'mcq' ? currentQuestionDisplayNumber
    : previewQuestionDisplayNumbers[examNavigationSteps[examNavigationIndex]?.question?.id ?? `${visibleDescriptiveGroup?.key}-${questionRows.indexOf(examNavigationSteps[examNavigationIndex]?.question)}`] ?? examNavigationIndex + 1
  const examNavigationLocked = isSubmitting || isExamActionLocked

  /** Scroll to a question after React has updated the selected section and display mode.
   * @param {Object} step Question navigation entry.
   */
  const scrollToExamStep = (step) => {
    if (!step) return
    window.requestAnimationFrame(() => document.getElementById(step.section === 'mcq'
      ? `exam-mcq-question-${step.index}` : `${getDescriptiveSectionDomId(step.groupKey)}-question-${step.index}`)
      ?.scrollIntoView({ block: 'start', behavior: 'instant' }))
  }

  /** Select a question without altering its answers or submission state.
   * @param {number} index Position in the combined exam navigation.
   */
  const goToExamStep = (index) => {
    const step = examNavigationSteps[index]
    if (!step || examNavigationLocked || (step.section === 'mcq' ? isMcqLocked : isDescriptiveLocked)) return

    setActiveSection(step.section)
    if (step.section === 'mcq') setActiveQuestionIndex(step.index)
    else { setActiveDescriptiveGroupKey(step.groupKey); setDescriptiveQuestionIndex(step.index) }
    scrollToExamStep(step)
  }

  /** Preserve the selected question when changing the whole-exam display mode.
   * @param {'single'|'all'} mode Requested display mode.
   */
  const changeExamView = (mode) => {
    if (examNavigationLocked) return
    setDescriptiveView(mode)
    scrollToExamStep(examNavigationSteps[examNavigationIndex])
  }

  const showDescriptiveSection = (groupKey, questionIndex = 0) => {
    if (isDescriptiveLocked || isExamActionLocked) return
    setActiveSection('descriptive')
    setActiveDescriptiveGroupKey(groupKey)
    setDescriptiveQuestionIndex(questionIndex)
    window.requestAnimationFrame(() => {
      const target = document.getElementById(`${getDescriptiveSectionDomId(groupKey)}-question-${questionIndex}`)
      const header = document.querySelector('.online-practice-header')
      if (!target) return

      const headerOffset = (header?.getBoundingClientRect().height ?? 84) + 14
      window.scrollTo({
        top: target.getBoundingClientRect().top + window.scrollY - headerOffset,
        behavior: 'smooth',
      })
    })
  }

  useEffect(() => {
    const timerId = window.setInterval(() => {
      setTimerNow(serverNowMs())
    }, 1000)

    return () => window.clearInterval(timerId)
  }, [])

  useEffect(() => {
    if (!assessment) return
    writeStoredAttempt(assessment, {
      hasStarted,
      examStartedAt,
      activeSection,
      descriptiveView,
      activeDescriptiveGroupKey,
      descriptiveQuestionIndex,
      activeQuestionIndex,
      answers,
      mcqQuestionStatuses,
      descriptiveAnswers,
      isMcqSubmitted,
      isDescriptiveSubmitted,
      isAssessmentSubmitted,
      appliedResetVersion,
      handledClearAt,
    })
  }, [
    descriptiveView,
    activeDescriptiveGroupKey,
    descriptiveQuestionIndex,
    activeQuestionIndex,
    activeSection,
    answers,
    assessment,
    descriptiveAnswers,
    examStartedAt,
    hasStarted,
    appliedResetVersion,
    handledClearAt,
    isAssessmentSubmitted,
    isDescriptiveSubmitted,
    isMcqSubmitted,
    mcqQuestionStatuses,
  ])

  useEffect(() => {
    const applyReset = () => {
      const reset = readStudentExamReset(assessment)
      const storedAttempt = readStoredAttempt(assessment) || {}
      if (!reset?.version || storedAttempt.appliedResetVersion === reset.version) return

      setHasStarted(false)
      setExamStartedAt(null)
      setActiveQuestionIndex(0)
      setSubmitModal(null)
      setIsExitModalOpen(false)
      setIsTimeLimitModalOpen(false)
      setIsMcqSubmitted(false)
      setIsDescriptiveSubmitted(false)
      setIsAssessmentSubmitted(false)
      submissionCompletedRef.current = false
      autoSubmitRetryRef.current = { attempts: 0, at: 0 }

      if (reset.mode === 'clear') {
        positionRestoredRef.current = false
        setDescriptiveView('single')
        setAppliedResetVersion(reset.version)
        setActiveSection('mcq')
        setActiveDescriptiveGroupKey('')
        setDescriptiveQuestionIndex(0)
        setAnswers({})
        setMcqQuestionStatuses({})
        setDescriptiveAnswers({})
        writeStoredAttempt(assessment, { appliedResetVersion: reset.version })
        return
      }

      positionRestoredRef.current = false
      setActiveQuestionIndex(Number(storedAttempt.activeQuestionIndex || 0))
      setDescriptiveView(storedAttempt.descriptiveView === 'all' ? 'all' : 'single')
      setActiveSection(storedAttempt.activeSection || 'mcq')
      setActiveDescriptiveGroupKey(storedAttempt.activeDescriptiveGroupKey || '')
      setDescriptiveQuestionIndex(storedAttempt.descriptiveQuestionIndex || 0)
      setAnswers(storedAttempt.answers || {})
      setMcqQuestionStatuses(storedAttempt.mcqQuestionStatuses || {})
      setDescriptiveAnswers(storedAttempt.descriptiveAnswers || {})
      setAppliedResetVersion(reset.version)
      writeStoredAttempt(assessment, {
        ...storedAttempt,
        hasStarted: false,
        examStartedAt: null,
        isMcqSubmitted: false,
        isDescriptiveSubmitted: false,
        isAssessmentSubmitted: false,
        appliedResetVersion: reset.version,
      })
    }

    const handleResetEvent = (event) => {
      if (!event.detail || event.detail.assessmentId === getAssessmentId(assessment)) applyReset()
    }
    const handleStorage = (event) => {
      if (event.key === STUDENT_EXAM_RESET_KEY) applyReset()
    }

    applyReset()
    window.addEventListener(STUDENT_EXAM_RESET_EVENT, handleResetEvent)
    window.addEventListener('storage', handleStorage)
    return () => {
      window.removeEventListener(STUDENT_EXAM_RESET_EVENT, handleResetEvent)
      window.removeEventListener('storage', handleStorage)
    }
  }, [assessment])

  useEffect(() => {
    const syncStudentExtension = () => {
      setTimeExtension(readStudentTimeExtension(assessment))
    }

    const handleStorage = (event) => {
      if (event.key === STUDENT_EXAM_TIME_EXTENSIONS_KEY) syncStudentExtension()
    }

    const handleExtensionEvent = (event) => {
      if (!event.detail || event.detail.assessmentId === getAssessmentId(assessment)) {
        syncStudentExtension()
      }
    }

    syncStudentExtension()
    window.addEventListener('storage', handleStorage)
    window.addEventListener(STUDENT_EXAM_TIME_EXTENSION_EVENT, handleExtensionEvent)

    return () => {
      window.removeEventListener('storage', handleStorage)
      window.removeEventListener(STUDENT_EXAM_TIME_EXTENSION_EVENT, handleExtensionEvent)
    }
  }, [assessment])

  useEffect(() => {
    if (!hasStarted || activeSection !== 'mcq' || !currentQuestion) return

    const key = getMcqQuestionKey(currentQuestion, activeQuestionIndex)
    setMcqQuestionStatuses((current) => (
      current[key] ? current : { ...current, [key]: 'viewed' }
    ))
  }, [activeQuestionIndex, activeSection, currentQuestion, hasStarted])

  useEffect(() => {
    if (hasMcqSection && !hasDescriptiveSection && activeSection !== 'mcq') {
      setActiveSection('mcq')
      setActiveQuestionIndex(0)
      return
    }

    if (!hasMcqSection && hasDescriptiveSection && activeSection !== 'descriptive') {
      setActiveSection('descriptive')
      setActiveQuestionIndex(0)
      if (descriptiveGroups.length) setActiveDescriptiveGroupKey(descriptiveGroups[0].key)
    }
  }, [activeSection, descriptiveGroups, hasDescriptiveSection, hasMcqSection])

  const focusedNavigationSection = activeSection === 'mcq' ? 'mcq' : `descriptive-${visibleDescriptiveGroup?.key}`
  const [expandedNavigationSection, setExpandedNavigationSection] = useState(focusedNavigationSection)

  useEffect(() => {
    setExpandedNavigationSection(focusedNavigationSection)
    if (questionDialogRef.current && !isCompactExam) questionDialogRef.current.scrollTop = 0
  }, [focusedNavigationSection, isCompactExam])

  // Restore once after the resumed paper is rendered, before scroll tracking can replace it.
  useEffect(() => {
    if (!hasStarted || isExamActionLocked || isAssessmentSubmitted || positionRestoredRef.current) return undefined
    const frame = window.requestAnimationFrame(() => {
      const index = Math.min(Math.max(0, activeQuestionIndex), Math.max(0, mcqQuestions.length - 1))
      if (activeSection === 'mcq' && index !== activeQuestionIndex) {
        setActiveQuestionIndex(index)
        return
      }
      const id = activeSection === 'mcq'
        ? `exam-mcq-question-${index}`
        : `${getDescriptiveSectionDomId(visibleDescriptiveGroup?.key)}-question-${visibleDescriptiveIndex}`
      const question = document.getElementById(id)
      if (!question || !question.getClientRects().length) return
      question.scrollIntoView({ block: 'start', behavior: 'instant' })
      positionRestoredRef.current = true
    })
    return () => window.cancelAnimationFrame(frame)
  }, [hasStarted, isExamActionLocked, isAssessmentSubmitted, activeSection, activeQuestionIndex,
    mcqQuestions.length, visibleDescriptiveGroup?.key, visibleDescriptiveIndex, descriptiveView])

  // Track the question being read without scrolling or changing answers.
  useEffect(() => {
    if (!hasStarted || (!isUnifiedExamView && activeSection !== 'descriptive') || descriptiveView !== 'all' || isExamActionLocked) return undefined
    let frame = 0
    const updateFocusedQuestion = () => {
      frame = 0
      if (!positionRestoredRef.current) return
      const workspace = document.getElementById('student-exam-workspace')
      if (!workspace || workspace.querySelector('dialog[open], [aria-modal="true"]')) return
      const viewportTop = Math.max(0, workspace.querySelector('.online-practice-header')?.getBoundingClientRect().bottom ?? 0)
      const viewportBottom = Math.min(window.innerHeight, workspace.querySelector('.exam-controls-footer')?.getBoundingClientRect().top ?? window.innerHeight)
      const questions = [...workspace.querySelectorAll(isUnifiedExamView ? '[data-exam-section]' : '.online-practice-descriptive-paper-question')]
        .filter(element => element.getClientRects().length)
      const visible = questions.map(element => ({ element, rect: element.getBoundingClientRect() }))
        .filter(({ rect }) => Math.min(rect.bottom, viewportBottom) > Math.max(rect.top, viewportTop))
      const last = visible.at(-1)
      const scroller = document.scrollingElement
      const paperEndVisible = last?.element === questions.at(-1)
        && last?.rect.bottom <= viewportBottom + 1
        && scroller?.scrollTop > 0
        && scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2
      const readingLine = viewportTop + Math.min(24, (viewportBottom - viewportTop) / 10)
      const candidate = (paperEndVisible ? last : visible.find(({ rect }) => rect.bottom > readingLine))?.element
      if (!candidate) return
      const index = Number(candidate.dataset.questionIndex)
      if (isUnifiedExamView && candidate.dataset.examSection === 'mcq' && Number.isInteger(index)) {
        setActiveSection('mcq')
        setActiveQuestionIndex(current => current === index ? current : index)
        return
      }
      const groupKey = candidate.dataset.groupKey
      if (!groupKey || !Number.isInteger(index)) return
      setActiveSection('descriptive')
      setActiveDescriptiveGroupKey(current => current === groupKey ? current : groupKey)
      setDescriptiveQuestionIndex(current => current === index ? current : index)
    }
    const schedule = event => {
      if (event?.target instanceof Element && event.target.closest('.exam-navigation')) return
      if (!frame) frame = window.requestAnimationFrame(updateFocusedQuestion)
    }
    schedule()
    document.addEventListener('scroll', schedule, { passive: true, capture: true })
    window.addEventListener('resize', schedule)
    const observer = new ResizeObserver(schedule)
    const paper = document.querySelector('#student-exam-workspace .online-practice-exam-main')
    if (paper) observer.observe(paper)
    return () => {
      document.removeEventListener('scroll', schedule, true)
      window.removeEventListener('resize', schedule)
      observer.disconnect()
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [hasStarted, activeSection, descriptiveView, isExamActionLocked, descriptiveGroups, isUnifiedExamView])

  useEffect(() => {
    if (submitModal?.phase !== 'success') return undefined

    const timeoutId = window.setTimeout(() => {
      const submittedSection = submitModal.section
      const isFinalSubmit = submitModal.isFinal
      setSubmitModal(null)

      if (!isFinalSubmit && submittedSection === 'mcq') {
        switchSection('descriptive')
        return
      }

      if (!isFinalSubmit && submittedSection === 'descriptive') {
        switchSection('mcq')
        return
      }

      persistCompletedAssessment()
      onExit?.(APP_PAGES.MY_ASSESSMENT)
    }, 2000)

    return () => window.clearTimeout(timeoutId)
  }, [onExit, submitModal])

  useEffect(() => {
    if (remainingDurationSeconds > 0) autoSubmitRetryRef.current = { attempts: 0, at: 0 }
    if (!hasStarted || !shouldShowRemainingTime || remainingDurationSeconds > 0 || isAssessmentSubmitted) return
    if (submissionBusyRef.current) return
    const retry = autoSubmitRetryRef.current
    if (!retry.at) retry.at = Date.now() + Math.floor(Math.random() * 20001)
    if (Date.now() < retry.at || retry.attempts >= 6) return
    retry.attempts += 1
    submitAssessmentToServer().then(saved => {
      if (!saved) return
      setIsMcqSubmitted(hasMcqSection)
      setIsDescriptiveSubmitted(hasDescriptiveSection)
      setIsAssessmentSubmitted(true)
      setSubmitModal(null)
      setIsExitModalOpen(false)
      setAssessmentError('')
      writeStudentSubmissionStatus(assessment, 'Auto Submit')
      persistCompletedAssessment()
      setIsTimeLimitModalOpen(true)
    }).catch(error => {
      retry.at = Date.now() + Math.min(60000, 2000 * (2 ** (retry.attempts - 1))) + Math.floor(Math.random() * 2001)
      setAssessmentError(retry.attempts >= 6
        ? 'Automatic submission could not be confirmed. Check your connection and retry submission.'
        : error?.message || 'Automatic submission could not be saved. Retrying shortly.')
    })
  }, [hasStarted, hasDescriptiveSection, hasMcqSection, isAssessmentSubmitted, remainingDurationSeconds, shouldShowRemainingTime, timerNow])

  useEffect(() => {
    if (!isTimeLimitModalOpen) return undefined

    const timeoutId = window.setTimeout(() => {
      onExit?.(APP_PAGES.MY_ASSESSMENT)
    }, 2000)

    return () => window.clearTimeout(timeoutId)
  }, [isTimeLimitModalOpen, onExit])

  useEffect(() => {
    if (!imagePreview) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        closeImagePreview()
        return
      }
      if (event.key === 'ArrowLeft') moveImagePreview(-1)
      if (event.key === 'ArrowRight') moveImagePreview(1)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [imagePreview])

  useEffect(() => {
    const surfaces = [
      [questionDialogRef.current, isCompactExam && questionNavOpen],
      [informationDialogRef.current, isInformationOpen],
    ]
    surfaces.forEach(([dialog, open]) => {
      if (!(dialog instanceof HTMLDialogElement)) return
      if (open && hasStarted && !isExamActionLocked) {
        if (!dialog.open) dialog.showModal()
      } else if (dialog.open) dialog.close()
    })
    if (isExamActionLocked) {
      setQuestionNavOpen(false)
      setIsInformationOpen(false)
    }
  }, [hasStarted, isCompactExam, questionNavOpen, isInformationOpen, isExamActionLocked])

  if (!assessment) {
    return (
      <main className="online-practice-exam-page practice-exam-theme">
        <section className="online-practice-empty">
          <h1>Assessment not found</h1>
          <p>Please return to My Assessment and start the assessment again.</p>
          <button type="button" onClick={() => onExit?.(APP_PAGES.MY_ASSESSMENT)}>
            <ArrowLeft size={16} strokeWidth={2.2} />
            Back to My Assessment
          </button>
        </section>
      </main>
    )
  }

  if (!isOnlinePracticeAssessment(assessment)) {
    return (
      <main className="online-practice-exam-page practice-exam-theme">
        <section className="online-practice-empty">
          <h1>Practice exam only</h1>
          <p>This page is available only for Online Practice Exam assessments.</p>
          <button type="button" onClick={() => onExit?.(APP_PAGES.MY_ASSESSMENT)}>
            <ArrowLeft size={16} strokeWidth={2.2} />
            Back to My Assessment
          </button>
        </section>
      </main>
    )
  }

  return (
    <main id={hasStarted ? "student-exam-workspace" : undefined} className={`online-practice-exam-page student-exam-workspace practice-exam-theme is-practice-exam ${hasStarted ? 'has-fixed-header' : 'is-before-start'}`}>
      {hasStarted ? (
        <header className="online-practice-header">
          {headerLogo ? (
            <img src={headerLogo} alt={`${setup.collegeName || assessment.collegeName || 'College'} logo`} className="online-practice-logo-image" />
          ) : (
            <span className="online-practice-logo-mark" aria-hidden="true">
              <ListChecks size={20} strokeWidth={2.3} />
            </span>
          )}
          <div className="online-practice-header-title">
            <h1>{assessment.assessmentName || 'Practice Assessment'}</h1>
            <p>{setup.collegeName || assessment.collegeName || 'College not selected'}</p>
            <small>
              {[assessment.examCategory, assessment.assignTo || setup.assignYear, 'Practice exam']
                .filter(Boolean)
                .join(' / ')}
            </small>
          </div>
          <div className="online-practice-header-chips" aria-label="Assessment configuration summary">
            {headerChips.map((chip) => (
              <span key={chip.label} className={`is-${chip.tone} ${chip.isCritical ? 'is-critical' : ''}`.trim()}>
                <em>{chip.label}</em>
                <strong>{chip.value}</strong>
              </span>
            ))}
            {savedDraft && <span className="exam-header-badge" role="status" aria-live="polite">Saved {new Date(savedDraft.at).toLocaleTimeString('en-US', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' })}</span>}
          </div>
          <div className="online-practice-header-actions">
            <button type="button" className="online-practice-exit-btn is-information" onClick={() => setIsInformationOpen(true)} disabled={isExamActionLocked}><Info size={18} />{canShowStudentInstructions ? 'Info & Instructions' : 'Info'}</button>
            <dialog ref={informationDialogRef} className="exam-information-panel" aria-labelledby="exam-information-title" onCancel={() => setIsInformationOpen(false)} onClose={() => setIsInformationOpen(false)}>
              <button type="button" className="exam-dialog-close" aria-label={canShowStudentInstructions ? 'Close info and instructions' : 'Close exam information'} onClick={() => setIsInformationOpen(false)}><X size={16} /></button>
              <h2 id="exam-information-title"><Info size={18} />Exam information</h2>
              <p>{assessment.assessmentName}</p>
              <dl>
                {[
                  ['College', setup.collegeName || assessment.collegeName],
                  ['Academic year', setup.academicYear], ['Assigned to', assessment.assignTo],
                  ['Mode', assessment.supervisionType], ['Type', assessment.examType],
                  ['Start date', assessment.startDate], ['Start time', scheduledStartLabel],
                  ['End date', assessment.endDate], ['Total Duration', totalDurationDisplay],
                  ['Total questions', mcqQuestions.length + descriptiveQuestions.length],
                  ['Total marks', mcqTotalMarks + descriptiveTotalMarks],
                ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value ?? '?'}</dd></div>)}
              </dl>
              {canShowStudentInstructions ? (
                <section className="exam-faculty-instructions" aria-labelledby="exam-faculty-instructions-title">
                  <h3 id="exam-faculty-instructions-title">Faculty instructions</h3>
                  <ul>{studentInstructionLines.map((line, index) => <li key={index}>{line}</li>)}</ul>
                </section>
              ) : null}
              <div className="exam-dialog-actions"><button type="button" onClick={() => setIsInformationOpen(false)}>Close</button></div>
            </dialog>
            <button type="button" className="online-practice-theme-btn" title={isPracticeFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'} aria-label={isPracticeFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'} aria-pressed={isPracticeFullscreen} onClick={togglePracticeFullscreen} disabled={isExamActionLocked}><ScanLine size={18} /></button>
            <button type="button" className="online-practice-theme-btn" onClick={onToggleTheme} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} aria-pressed={theme === 'dark'}>
              <ThemeIcon size={16} strokeWidth={2.2} />
            </button>
            <button type="button" className="online-practice-exit-btn" onClick={requestExit}>
              <LogOut size={16} aria-hidden="true" />Exit
            </button>
          </div>
        </header>
      ) : null}

      {!hasStarted ? (
        <section className="online-practice-start-card">
          <div className="online-practice-start-identity">
            {headerLogo ? (
              <img src={headerLogo} alt={`${setup.collegeName || assessment.collegeName || 'College'} logo`} className="online-practice-logo-image" />
            ) : (
              <span className="online-practice-logo-mark" aria-hidden="true">
                <ListChecks size={20} strokeWidth={2.3} />
              </span>
            )}
            <div>
              <h1>{assessment.assessmentName || 'Practice Assessment'}</h1>
              <p>{setup.collegeName || assessment.collegeName || 'College not selected'}</p>
              <small>
                {[assessment.examCategory, assessment.assignTo || setup.assignYear, 'Practice exam']
                  .filter(Boolean)
                  .join(' / ')}
              </small>
            </div>
            <div className="online-practice-header-actions">
              {/* <button type="button" className="online-practice-theme-btn" onClick={onToggleTheme} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} aria-pressed={theme === 'dark'}>
                <ThemeIcon size={16} strokeWidth={2.2} />
              </button> */}
              <button type="button" className="online-practice-exit-btn" onClick={requestExit}>
                Exit
              </button>
            </div>
          </div>
          <div className="online-practice-start-head">
            <span>
              <FileText size={18} strokeWidth={2.2} />
              Assessment Details
            </span>
            <strong>{assessment.examMode || 'Online'}</strong>
          </div>

          <div className="online-practice-detail-grid">
            {detailItems.map((item) => {
              const Icon = item.icon

              return (
                <span key={item.label}>
                  <i aria-hidden="true">
                    <Icon size={15} strokeWidth={2.3} />
                  </i>
                  <strong>{item.value}</strong>
                  <em>{item.label}</em>
                </span>
              )
            })}
          </div>

          <div className="online-practice-instructions">
            <h2>Instructions</h2>
            <ul>
              <li>This is an online practice assessment.</li>
              {hasMcqSection && <li>{mcqAllowsAnswerInput ? 'MCQ questions can be answered by selecting one option.' : 'Write MCQ answers on paper and hand them to faculty for evaluation. Options cannot be selected online.'}</li>}
              {hasDescriptiveSection && <li>{descriptiveAllowsAnswerInput ? 'Answer descriptive questions one at a time using Next and Previous.' : 'Write descriptive answers on paper and hand them to faculty for evaluation.'}</li>}
              <li>Use Next and Previous to move between MCQ questions.</li>
            </ul>
          </div>

          <div ref={lobbyFooterRef} className="online-practice-start-footer exam-lobby-footer">
            <p id="exam-lobby-guidance" className={`exam-lobby-guidance ${!hasAgreed && !waitingForScheduledStart ? 'is-urgent' : ''}`}>{lobbyGuidance}</p>
            <span className="exam-lobby-announcement" role="status" aria-live="polite" aria-atomic="true">{hasAgreed ? (waitingForScheduledStart ? 'You are ready. Waiting for the scheduled start.' : 'The exam has started. Press Start.') : (waitingForScheduledStart ? (agreementPrompt ? 'Please tick this box first. The exam starts soon.' : 'Tick the box to be ready.') : 'The exam has started and your time is running. Please tick this box first.')}</span>
            <label ref={agreementRef} className={`online-practice-agree ${agreementPrompt && !hasAgreed ? 'needs-agreement' : ''} ${agreementShake ? 'shake-agreement' : ''}`} onAnimationEnd={() => setAgreementShake(false)}>
              <input type="checkbox" checked={hasAgreed} aria-describedby="exam-lobby-guidance exam-start-agreement-hint" onChange={(event) => updateAgreement(event.target.checked)} />
              <span>I acknowledge and agree to comply with all stated assessment guidelines.</span>
            </label>

            <div className="online-practice-start-action">
            <button
              type="button"
              className="online-practice-start-btn"
              aria-busy={isStarting}
              aria-describedby={!hasAgreed ? 'exam-start-agreement-hint' : undefined}
              disabled={isStarting || (hasAgreed && waitingForScheduledStart)}
              onClick={startExam}
            >
              {isStarting ? <span role="status">Starting... Loading your paper...</span> : lobbyStartLabel}
            </button>
            <p id="exam-start-agreement-hint" className="online-practice-start-hint">{!hasAgreed ? (agreementPrompt ? 'Please tick this box first.' : 'Tick the agreement checkbox to enable Start.') : 'Agreement confirmed.'}</p>
            </div>
          </div>
        </section>
      ) : (
        <section className="online-practice-workspace">
          {fullscreenNotice && <p role="status">{fullscreenNotice}</p>}
          {draftSaveError && <div className="online-proctored-fullscreen-alert" role="alert">
            <span>{draftSaveError}</span>
            <button type="button" onClick={() => { void savePracticeDraft() }}>Retry saving</button>
          </div>}
          <div className="exam-section-bar">
              {!isUnifiedExamView && <div className="online-practice-tabs" role="tablist" aria-label="Question sections">
                {hasMcqSection ? (
                  <button type="button" className={`${activeSection === 'mcq' ? 'is-active' : ''} ${isMcqSubmitted ? 'is-completed' : ''}`.trim()} onClick={() => switchSection('mcq')} disabled={isMcqSubmitted}>
                    {mcqSectionTitle}{isMcqSubmitted ? ' — Completed' : ''} <span className="exam-section-count">{mcqQuestions.length}</span>
                  </button>
                ) : null}
                {hasDescriptiveSection ? (
                  <button type="button" className={`${activeSection === 'descriptive' ? 'is-active' : ''} ${isDescriptiveSubmitted ? 'is-completed' : ''}`.trim()} onClick={() => switchSection('descriptive')} disabled={isDescriptiveSubmitted}>
                    {descriptiveGroups.length === 1 ? descriptiveGroups[0].title : 'Descriptive'}{isDescriptiveSubmitted ? ' — Completed' : ''} <span className="exam-section-count">{descriptiveQuestions.length}</span>
                  </button>
                ) : null}
              </div>}

          </div>
          <div className="online-practice-exam-layout">
            <div className="online-practice-exam-main">
              {(activeSection === 'mcq' || (isUnifiedExamView && descriptiveView === 'all')) && hasMcqSection ? (
                <div className="online-practice-question-head is-section-title type-mcq">
                  <h2><ListChecks size={17} aria-hidden="true" /><span>{mcqSectionRoman}</span>{mcqSectionTitle}</h2>
                  <strong><span className="exam-mark-value">{String(mcqTotalMarks).padStart(2, '0')}</span> Marks</strong>
                </div>
              ) : null}
              <article className={`online-practice-question-card ${activeSection === 'descriptive' || (isUnifiedExamView && descriptiveView === 'all') ? 'is-descriptive-section' : ''}`.trim()}>
                {<>{(activeSection === 'mcq' || (isUnifiedExamView && descriptiveView === 'all')) && hasMcqSection && <div className="exam-mcq-paper-list">
                  {mcqQuestions.map((question, questionIndex) => {
                    const number = previewQuestionDisplayNumbers[question.id ?? `MCQ-${questionRows.indexOf(question)}`] ?? questionIndex + 1
                    const answerKey = getMcqQuestionKey(question, questionIndex)
                    return <section key={question.id ?? questionIndex} id={`exam-mcq-question-${questionIndex}`} data-exam-section="mcq" data-question-index={questionIndex} className="online-practice-mcq-readonly-question"
                      hidden={(isUnifiedExamView ? descriptiveView === 'single' : mcqAllowsAnswerInput) && questionIndex !== activeQuestionIndex}>
                      <div className="online-practice-current-question"><strong className="online-practice-current-question-number">{number}.</strong><h2>{getQuestionText(question)}</h2><span className="exam-workspace-question-mark">{formatQuestionMarksBadge(question)}</span></div>
                      {renderQuestionImages(question.images, 'is-mcq', openImagePreview)}
                      {!mcqAllowsAnswerInput && <p className="exam-mcq-readonly-note"><Info size={16} aria-hidden="true" /><span>Write your answers on paper. Options cannot be selected here.</span></p>}
                      <div className={`online-practice-options ${mcqAllowsAnswerInput ? '' : 'is-readonly'}`}>
                        {(question.options ?? []).map((option, optionIndex) => <button type="button" key={optionIndex}
                          className={answers[answerKey] === optionIndex ? 'is-selected' : ''}
                          disabled={!mcqAllowsAnswerInput || isMcqLocked || isExamActionLocked}
                          onClick={() => selectMcqOption(question, questionIndex, optionIndex)}>
                          <strong>{String.fromCharCode(65 + optionIndex)}.</strong><span>{getOptionText(option)}</span>
                        </button>)}
                      </div>
                    </section>
                  })}
                </div>}
                {(activeSection === 'descriptive' || (isUnifiedExamView && descriptiveView === 'all')) && hasDescriptiveSection && (descriptiveGroups.length ? (
                    <div className="online-practice-descriptive-readonly" aria-label="Descriptive questions">
                      {descriptiveGroups.map((group, groupIndex) => (
                        <section
                          className={`online-practice-descriptive-section ${group.toneClass}`}
                          id={getDescriptiveSectionDomId(group.key)}
                          hidden={descriptiveView === 'single' && group.key !== visibleDescriptiveGroup?.key}
                          key={group.title}
                        >
                          <div className="online-practice-descriptive-section-head">
                            <h2><FileText size={17} aria-hidden="true" /><span>{group.roman}</span>{group.title}</h2>
                            <strong><span className="exam-mark-value">{String(group.totalMarks).padStart(2, '0')}</span> Marks</strong>
                          </div>
                          <div className="online-practice-descriptive-list">
                            {group.questions.map((question, questionIndex) => {
                              const subQuestions = getDescriptiveSubQuestions(question)
                              const displayNumber = previewQuestionDisplayNumbers[question.id ?? `${group.key}-${questionRows.indexOf(question)}`] ?? questionIndex + 1

                              return (
                                <div className="online-practice-descriptive-paper-question" data-exam-section="descriptive" data-group-key={group.key} data-question-index={questionIndex} id={`${getDescriptiveSectionDomId(group.key)}-question-${questionIndex}`} key={question.id ?? questionIndex} hidden={descriptiveView === 'single' && questionIndex !== visibleDescriptiveIndex}>
                                  <p className="online-practice-descriptive-main">
                                    <strong>{displayNumber}.</strong>
                                    <span>{getQuestionText(question)}</span>
                                    {!subQuestions.length ? (
                                      <b>{formatQuestionMarksBadge(question)}</b>
                                    ) : null}
                                  </p>
                                  {renderQuestionImages(question.images, '', openImagePreview)}
                                  {subQuestions.length ? (
                                    subQuestions.map((section, index) => (
                                      <div className="online-practice-descriptive-subgroup" key={section.id ?? index}>
                                        <p className="online-practice-descriptive-sub">
                                          <strong>{toLowerRoman(index + 1)}.</strong>
                                          <span>{getQuestionText(section)}</span>
                                          {!(section.children ?? []).length && hasVisibleMarks(section.marks) ? (
                                            <b><span className="exam-mark-value">{section.marks}</span> Marks</b>
                                          ) : null}
                                        </p>
                                        {descriptiveAllowsAnswerInput && !(section.children ?? []).length ? (
                                          <div className="online-practice-descriptive-answer">
                                            <span>Your answer</span>
                                              <DescriptiveAnswerEditor allowFormatting={false}
                                                allowImageUpload={false}
                                                disabled={isDescriptiveLocked || isExamActionLocked}
                                                aria-label={`Your answer for question ${displayNumber}`}
                                                onBlur={() => { void savePracticeDraft() }}
                                                value={descriptiveAnswers[section.id ?? `${question.id}-section-${index}`] ?? ''}
                                                onChange={value => updateDescriptiveAnswer(section.id ?? `${question.id}-section-${index}`, value)}
                                              />
                                          </div>
                                        ) : null}
                                        {Array.isArray(section.children) && section.children.length ? (
                                          section.children.map((child, childIndex) => (
                                            <div className="online-practice-descriptive-child" key={child.id ?? childIndex}>
                                              <p className="online-practice-descriptive-sub is-nested">
                                                <strong>{String.fromCharCode(97 + childIndex)}.</strong>
                                                <span>{getQuestionText(child)}</span>
                                                {hasVisibleMarks(child.marks) ? <b><span className="exam-mark-value">{child.marks}</span> Marks</b> : null}
                                              </p>
                                              {descriptiveAllowsAnswerInput ? (
                                                <div className="online-practice-descriptive-answer is-nested">
                                                  <span>Your answer</span>
                                                  <DescriptiveAnswerEditor allowFormatting={false}
                                                allowImageUpload={false}
                                                disabled={isDescriptiveLocked || isExamActionLocked}
                                                aria-label={`Your answer for question ${displayNumber}`}
                                                onBlur={() => { void savePracticeDraft() }}
                                                value={descriptiveAnswers[child.id ?? `${question.id}-child-${index}-${childIndex}`] ?? ''}
                                                onChange={value => updateDescriptiveAnswer(child.id ?? `${question.id}-child-${index}-${childIndex}`, value)}
                                              />
                                                </div>
                                              ) : null}
                                            </div>
                                          ))
                                        ) : null}
                                      </div>
                                    ))
                                  ) : descriptiveAllowsAnswerInput ? (
                                    <div className="online-practice-descriptive-answer">
                                      <span>Your answer</span>
                                      <DescriptiveAnswerEditor allowFormatting={false}
                                                allowImageUpload={false}
                                                disabled={isDescriptiveLocked || isExamActionLocked}
                                                aria-label={`Your answer for question ${displayNumber}`}
                                                onBlur={() => { void savePracticeDraft() }}
                                                value={descriptiveAnswers[question.id ?? `${group.key}-${questionIndex}`] ?? ''}
                                                onChange={value => updateDescriptiveAnswer(question.id ?? `${group.key}-${questionIndex}`, value)}
                                              />
                                    </div>
                                  ) : null}
                                </div>
                              )
                            })}
                          </div>
                        </section>
                      ))}
                    </div>
                  ) : (
                    <div className="online-practice-empty-section">
                      <p>No questions available in this section.</p>
                    </div>
                  ))}</>}
              </article>

            </div>

            <div className="exam-navigation">
              {isCompactExam && <button type="button" className="exam-questions-trigger" onClick={() => setQuestionNavOpen(true)} disabled={isExamActionLocked}><ListChecks size={16} />Questions</button>}
              <NavigationSurface ref={questionDialogRef} className="exam-question-surface" aria-labelledby={isCompactExam ? 'exam-questions-title' : undefined} onCancel={() => setQuestionNavOpen(false)} onClose={() => setQuestionNavOpen(false)}>
              {isCompactExam && <header className="exam-dialog-heading"><h2 id="exam-questions-title">Questions</h2><p>Choose a question to return to the exam.</p><button type="button" className="exam-dialog-close" aria-label="Close questions" onClick={() => setQuestionNavOpen(false)}><X size={16} /></button></header>}
            <aside className={`online-practice-side-nav ${isUnifiedExamView ? 'is-combined-navigator' : ''}`} aria-label="Question navigation" onClick={(event) => { if (isCompactExam && event.target.closest(".online-practice-number-nav button, .online-practice-section-nav button")) setQuestionNavOpen(false) }}>
              <h3 className="exam-overview-title"><BookOpenCheck size={17} aria-hidden="true" />Exam overview</h3>
              {isUnifiedExamView && (<div className="descriptive-view-switch" role="group" aria-label="Whole exam display mode">
                    {['single', 'all'].map(mode => <button type="button" key={mode} aria-pressed={descriptiveView === mode} disabled={examNavigationLocked} onClick={() => changeExamView(mode)}>{mode === 'single' ? 'Single question' : 'All questions'}</button>)}
                  </div>)}

              <div className="online-practice-nav-summary" aria-label="Exam overview">
                <span>
                  <ListChecks size={18} aria-hidden="true" /><strong>{mcqQuestions.length + descriptiveQuestions.length}</strong>
                  <em>Total Questions</em>
                </span>
                <span>
                  <Award size={18} aria-hidden="true" /><strong>{mcqTotalMarks + descriptiveTotalMarks}</strong>
                  <em>Total Marks</em>
                </span>
              </div>

              <div className="exam-active-section-summary"><span>{isUnifiedExamView ? 'Whole exam' : activeSection === 'mcq' ? mcqSectionTitle : (descriptiveGroups.length === 1 ? descriptiveGroups[0].title : 'Descriptive sections')}</span><strong>{isUnifiedExamView ? mcqQuestions.length + descriptiveQuestions.length : activeSection === 'mcq' ? mcqQuestions.length : descriptiveQuestions.length} questions / {isUnifiedExamView ? mcqTotalMarks + descriptiveTotalMarks : activeSection === 'mcq' ? mcqTotalMarks : descriptiveTotalMarks} marks</strong></div>

              {<>{(isUnifiedExamView || activeSection === 'mcq') && hasMcqSection && ((mcqAllowsAnswerInput || isUnifiedExamView) ? (
                  <details className="online-practice-mcq-nav-panel exam-mcq-map" open={expandedNavigationSection === 'mcq'}>
                    <summary className="online-practice-mcq-attended-row" onClick={event => { event.preventDefault(); setExpandedNavigationSection(current => current === 'mcq' ? null : 'mcq') }}>
                      <span>{mcqSectionTitle}</span>
                      <strong>{attendedMcqCount} / {mcqQuestions.length}</strong>
                    </summary>

                    <div className="online-practice-number-nav" aria-label="MCQ question numbers">
                      {mcqQuestions.map((question, index) => {
                        const status = mcqQuestionStatuses[getMcqQuestionKey(question, index)] || 'not-viewed'

                        return (
                          <button
                            type="button"
                            key={question.id ?? index}
                            className={`is-${status} ${activeSection === 'mcq' && activeQuestionIndex === index ? 'is-active' : ''}`.trim()}
                            onClick={() => isUnifiedExamView ? goToExamStep(index) : setActiveQuestionIndex(index)}
                          >
                            {index + 1}
                          </button>
                        )
                      })}
                    </div>

                    <>
                      <div className="online-practice-question-status-legend" aria-label="Question status legend">
                        <span className="is-answered"><Check size={13} aria-hidden="true" />Answered<strong>{mcqQuestions.filter((question, index) => (mcqQuestionStatuses[getMcqQuestionKey(question, index)] || 'not-viewed') === 'answered').length}</strong></span>
                        <span className="is-try-later"><FlagOutlined className="exam-status-icon" aria-hidden="true" />Try Later<strong>{mcqQuestions.filter((question, index) => (mcqQuestionStatuses[getMcqQuestionKey(question, index)] || 'not-viewed') === 'try-later').length}</strong></span>
                        <span className="is-not-viewed"><i aria-hidden="true" />Not Viewed<strong>{mcqQuestions.filter((question, index) => (mcqQuestionStatuses[getMcqQuestionKey(question, index)] || 'not-viewed') === 'not-viewed').length}</strong></span>
                        <span className="is-viewed"><Eye size={13} aria-hidden="true" />Viewed<strong>{mcqQuestions.filter((question, index) => (mcqQuestionStatuses[getMcqQuestionKey(question, index)] || 'not-viewed') === 'viewed').length}</strong></span>
                      </div>

                    </>
                  </details>
                ) : null)}
              {(isUnifiedExamView || activeSection === 'descriptive') && hasDescriptiveSection && (<div className="exam-descriptive-navigator">
                  {!isUnifiedExamView && (<div className="descriptive-view-switch" role="group" aria-label="Descriptive display mode">
                    {['single', 'all'].map(mode => <button type="button" key={mode} aria-pressed={descriptiveView === mode} disabled={isDescriptiveLocked || isExamActionLocked} onClick={() => { setDescriptiveView(mode); window.requestAnimationFrame(() => document.getElementById(`${getDescriptiveSectionDomId(visibleDescriptiveGroup?.key)}-question-${visibleDescriptiveIndex}`)?.scrollIntoView({ block: 'start', behavior: 'instant' })) }}>{mode === 'single' ? 'Single question' : 'All questions'}</button>)}
                  </div>)}
                  <p className="descriptive-nav-progress">{isUnifiedExamView ? 'Descriptive' : `Question ${descriptiveStepIndex + 1} of ${descriptiveSteps.length}`}{isUnifiedExamView && descriptiveAllowsAnswerInput && <strong>{descriptiveGroups.reduce((sum, group) => sum + group.questions.filter((question, index) => descriptiveNavigationStatus(question, group.key, index) === 'answered').length, 0)}/{descriptiveSteps.length} answered</strong>}</p>

                  {descriptiveGroups.map(group => (
                    <details className="descriptive-nav-section" key={group.key} open={expandedNavigationSection === `descriptive-${group.key}`}>
                      <summary onClick={event => { event.preventDefault(); setExpandedNavigationSection(current => current === `descriptive-${group.key}` ? null : `descriptive-${group.key}`) }}>{group.title}<span>{group.questions.length}</span></summary>
                      <div className="online-practice-number-nav">
                        {group.questions.map((question, index) => {
                          const status = descriptiveNavigationStatus(question, group.key, index)
                          const number = previewQuestionDisplayNumbers[question.id ?? `${group.key}-${questionRows.indexOf(question)}`] ?? index + 1
                          return <button type="button" key={question.id ?? index} disabled={isDescriptiveLocked || isExamActionLocked}
                            className={`is-${status} ${activeSection === 'descriptive' && group.key === visibleDescriptiveGroup?.key && index === visibleDescriptiveIndex ? 'is-active' : ''}`}
                            aria-current={activeSection === 'descriptive' && group.key === visibleDescriptiveGroup?.key && index === visibleDescriptiveIndex ? 'step' : undefined}
                            aria-label={`Question ${number}, ${status.replaceAll('-', ' ')}`}
                            onClick={() => showDescriptiveSection(group.key, index)}>{number}</button>
                        })}
                      </div>
                    </details>
                  ))}
                  {descriptiveAllowsAnswerInput && <div className="online-practice-question-status-legend" aria-label="Descriptive question status counts">
                    {['answered', 'partially-answered', 'not-viewed', 'viewed'].map(status => <span key={status} className={`is-${status}`}>
                      {status === 'answered' ? <Check size={13} aria-hidden="true" /> : status === 'viewed' ? <Eye size={13} aria-hidden="true" /> : status === 'try-later' ? <FlagOutlined className="exam-status-icon" aria-hidden="true" /> : <i aria-hidden="true" />}
                      <span>{({ answered: 'Answered', 'try-later': 'Try Later', 'partially-answered': 'Partial', viewed: 'Viewed', 'not-viewed': 'Not viewed' })[status]}</span>
                      <strong>{descriptiveGroups.reduce((sum, group) => sum + group.questions.filter((question, index) => descriptiveNavigationStatus(question, group.key, index) === status).length, 0)}</strong>
                    </span>)}
                  </div>}
                </div>)}</>}

            </aside>
              {isCompactExam && <div className="exam-dialog-actions"><button type="button" onClick={() => setQuestionNavOpen(false)}>Back to exam</button></div>}
              </NavigationSurface>
            </div>
            <div className="exam-controls-footer" aria-label="Exam controls">
              {isUnifiedExamView && <footer className="online-practice-question-nav" aria-label="Whole exam question navigation">
                {activeSection === 'mcq' && mcqAllowsAnswerInput && <button type="button" className={`online-practice-try-later-btn ${currentMcqStatus === 'try-later' ? 'is-active' : ''}`} onClick={markTryLater} disabled={examNavigationLocked || isMcqLocked}>Try Later</button>}

                <span className="descriptive-question-position">Question {examQuestionNumber} <small>({examNavigationIndex + 1} of {examNavigationSteps.length})</small></span>
                <span className="online-practice-question-nav-actions">
                  <button type="button" disabled={examNavigationLocked || examNavigationIndex <= 0} onClick={() => goToExamStep(examNavigationIndex - 1)}><ChevronLeft size={16} />Previous</button>
                  <button type="button" disabled={examNavigationLocked || examNavigationIndex >= examNavigationSteps.length - 1} onClick={() => { if (activeSection === 'mcq' && mcqAllowsAnswerInput) goToNextQuestion(); goToExamStep(examNavigationIndex + 1) }}>Next question<ChevronRight size={16} /></button>
                </span>
              </footer>}
              {!isUnifiedExamView && activeSection === 'descriptive' && descriptiveSteps.length > 0 ? (
                <footer className="online-practice-question-nav" aria-label="Descriptive question navigation">
                  <span>Question {descriptiveStepIndex + 1} of {descriptiveSteps.length}</span>
                  <span className="online-practice-question-nav-actions">
                    {[-1, 1].map(direction => (
                      <button type="button" key={direction}
                        disabled={isDescriptiveLocked || isExamActionLocked || !descriptiveSteps[descriptiveStepIndex + direction]}
                        onClick={() => { const step = descriptiveSteps[descriptiveStepIndex + direction]; showDescriptiveSection(step.groupKey, step.index) }}>
                        {direction === -1 ? <><ChevronLeft size={16} />Previous</> : <>Next<ChevronRight size={16} /></>}
                      </button>
                    ))}
                  </span>
                </footer>
              ) : null}

              {!isUnifiedExamView && activeSection === 'mcq' && mcqAllowsAnswerInput ? (
                <footer className="online-practice-question-nav">
                  <button
                    type="button"
                    className={`online-practice-try-later-btn ${currentMcqStatus === 'try-later' ? 'is-active' : ''}`}
                    onClick={markTryLater}
                  >
                    Try Later
                  </button>
                  <span className="descriptive-question-position">Question {activeQuestionIndex + 1} of {currentQuestions.length}</span>
                  <span className="online-practice-question-nav-actions">
                    <button type="button" disabled={activeQuestionIndex <= 0} onClick={() => setActiveQuestionIndex((current) => Math.max(0, current - 1))}>
                      <ChevronLeft size={16} strokeWidth={2.2} />
                      Previous
                    </button>
                    <button type="button" disabled={activeQuestionIndex >= currentQuestions.length - 1 && !canContinueToDescriptive} onClick={goToNextQuestion}>
                      Next
                      <ChevronRight size={16} strokeWidth={2.2} />
                    </button>
                  </span>
                </footer>
              ) : null}

              <div className={`exam-submit-actions ${isUnifiedExamView && examNavigationIndex === examNavigationSteps.length - 1 ? 'is-review-ready' : ''}`}>
                {isCombinedSubmission && !isAssessmentSubmitted ? (
                  <button type="button" className="online-practice-submit-mcq-btn online-practice-submit-assessment-btn" onClick={() => openSubmitModal('final')}><ListChecks size={16} aria-hidden="true" />Submit practice exam</button>
                ) : null}
                {shouldShowMcqSubmit && mcqAllowsAnswerInput ? (
                        <button type="button" className="online-practice-submit-mcq-btn" onClick={() => openSubmitModal('mcq')}><ListChecks size={16} aria-hidden="true" />
                          {isMcqSubmitted ? 'MCQ Assessment Submitted' : isMcqFinalSubmit ? 'Submit practice exam' : 'Submit MCQ Assessment'}
                        </button>
                      ) : null}
                {shouldShowMcqSubmit && !mcqAllowsAnswerInput ? (
                <button type="button" className="online-practice-submit-mcq-btn online-practice-submit-assessment-btn" onClick={() => openSubmitModal('mcq')}><ListChecks size={16} aria-hidden="true" />
                  {isMcqSubmitted ? 'MCQ Assessment Submitted' : isMcqFinalSubmit ? 'Submit practice exam' : 'Submit MCQ Assessment'}
                </button>
              ) : null}
                {shouldShowDescriptiveSubmit ? (
                <button type="button" className="online-practice-submit-mcq-btn online-practice-submit-assessment-btn" onClick={() => openSubmitModal('descriptive')}><ListChecks size={16} aria-hidden="true" />
                  {isAssessmentSubmitted ? 'Assessment Submitted' : isDescriptiveSubmitted ? 'Descriptive Assessment Submitted' : isDescriptiveFinalSubmit ? 'Submit practice exam' : 'Submit Descriptive Assessment'}
                </button>
              ) : null}
              </div>
            </div>
          </div>
        </section>
      )}

      {submitModal ? (
        <div className="online-practice-submit-overlay" role="presentation">
          <section className={`online-practice-submit-modal is-${submitModal.phase}`} role="dialog" aria-modal="true" aria-labelledby="online-practice-submit-title">
            {submitModal.phase === 'success' ? (
              <>
                <span className="online-practice-submit-success-icon" aria-hidden="true">
                  <CheckCircle2 size={34} strokeWidth={2.4} />
                </span>
                <h2 id="online-practice-submit-title">{submitModalCopy.success}</h2>
                <p>
                  {submitModal.isFinal
                    ? 'Redirecting to My Assessment.'
                    : submitModal.section === 'mcq'
                      ? 'Opening the descriptive section now.'
                      : 'Opening the MCQ section now.'}
                </p>
              </>
            ) : (
              <>
                <h2 id="online-practice-submit-title">{submitModalCopy.title}</h2>
                <p>{submitModalCopy.message}</p>
                {unattemptedQuestions.length > 0 ? (
                  <div role="alert">
                    <strong>{unattemptedQuestions.length} question(s) not fully attempted</strong>
                    <p>{unattemptedQuestions.join(', ')}</p>
                    <p>Submit with these unanswered questions, or cancel to continue answering.</p>
                  </div>
                ) : null}

                <div className="online-practice-submit-summary" aria-label="Submission summary">
                  <span>
                    <em>Assessment</em>
                    <strong>{assessment?.name || assessment?.assessmentName || 'Assessment'}</strong>
                  </span>
                  <span>
                    <em>Exam Type</em>
                    <strong>{assessment?.examType || '-'}</strong>
                  </span>
                  <span>
                    <em>Questions</em>
                    <strong>{submitModalCopy.questions}</strong>
                  </span>
                  <span>
                    <em>Marks</em>
                    <strong>{submitModalCopy.marks}</strong>
                  </span>
                  {submitModalCopy.answered ? (
                    <span className="is-wide">
                      <em>MCQ Progress</em>
                      <strong>{submitModalCopy.answered}</strong>
                    </span>
                  ) : null}
                </div>

                <div className="online-practice-submit-actions">
                  <button type="button" className="is-secondary" onClick={closeSubmitModal} disabled={isSubmitting}>
                    Cancel
                  </button>
                  <button type="button" onClick={confirmSubmit} disabled={isSubmitting}>
                    {isSubmitting ? 'Submitting...' : 'Submit'}
                  </button>
                </div>
              </>
            )}
          </section>
        </div>
      ) : null}

      {isExitModalOpen ? (
        <div className="online-practice-submit-overlay" role="presentation">
          <section className="online-practice-submit-modal online-practice-exit-modal" role="dialog" aria-modal="true" aria-labelledby="online-practice-exit-title">
            <span className="online-practice-exit-warning-icon" aria-hidden="true">
              <AlertTriangle size={32} strokeWidth={2.4} />
            </span>
            <h2 id="online-practice-exit-title">Hold on, you're not quite done!</h2>
            <p>{isCurrentDraftSaved ? 'Your answers are saved. ' : hasStarted ? (draftSaveError ? 'Your latest answers could not be saved. Please retry saving before leaving. ' : 'Saving your latest answers. Please wait for confirmation before leaving. ') : ''}{practiceClosesLabel ? `You can come back until ${practiceClosesLabel}. ` : 'You can come back until the exam end time. '}Your paper is not submitted yet.</p>
            <div className="online-practice-submit-actions online-practice-exit-actions">
              <button type="button" onClick={finishTest}>
                Finish the Test
              </button>
              <button type="button" className="is-danger" onClick={exitAnyway}>
                Exit Anyway
              </button>
            </div>
          </section>
        </div>
      ) : null}

      {isTimeLimitModalOpen ? (
        <div className="online-practice-submit-overlay" role="presentation">
          <section className="online-practice-submit-modal online-practice-time-limit-modal is-success" role="dialog" aria-modal="true" aria-labelledby="online-practice-time-limit-title">
            <span className="online-practice-time-limit-icon" aria-hidden="true">
              <Timer size={34} strokeWidth={2.4} />
            </span>
            <h2 id="online-practice-time-limit-title">Time Limit Reached</h2>
            <p>Thank you for completing the assessment. The allocated time has ended. Your test is now being automatically submitted, and this window will close shortly.</p>
          </section>
        </div>
      ) : null}

      {imagePreview ? (
        <div className="online-practice-image-preview-overlay" role="presentation" onClick={closeImagePreview}>
          <section className="online-practice-image-preview-modal" role="dialog" aria-modal="true" aria-labelledby="online-practice-image-preview-title" onClick={(event) => event.stopPropagation()}>
            <header>
              <span className="online-practice-image-preview-badge">{String.fromCharCode(65 + imagePreview.index)}</span>
              <h2 id="online-practice-image-preview-title">Image {String.fromCharCode(65 + imagePreview.index)}</h2>
              <strong aria-live="polite">{imagePreview.index + 1} / {imagePreview.images.length}</strong>
              <button type="button" onClick={closeImagePreview} aria-label="Close image preview" autoFocus>
                <X size={18} strokeWidth={2.4} />
              </button>
            </header>
            <div className="online-practice-image-preview-stage">
              <button type="button" className="online-practice-image-arrow is-previous"
                aria-label="Previous image" onClick={() => moveImagePreview(-1)} disabled={imagePreview.index <= 0}>
                <ChevronLeft size={24} strokeWidth={2.3} aria-hidden="true" />
              </button>
              <img
                src={imagePreview.images[imagePreview.index]?.url}
                alt={`Image ${String.fromCharCode(65 + imagePreview.index)}: ${imagePreview.images[imagePreview.index]?.name || 'Question image'}`}
              />
              <button type="button" className="online-practice-image-arrow is-next"
                aria-label="Next image" onClick={() => moveImagePreview(1)} disabled={imagePreview.index >= imagePreview.images.length - 1}>
                <ChevronRight size={24} strokeWidth={2.3} aria-hidden="true" />
              </button>
            </div>
            <footer aria-label="Choose question image">
              {imagePreview.images.map((image, index) => (
                <button type="button" key={image.id || index} aria-label={`Show image ${String.fromCharCode(65 + index)}`}
                  aria-pressed={index === imagePreview.index}
                  onClick={() => setImagePreview(current => current ? { ...current, index } : current)}>
                  <img src={image.url} alt="" />
                  <span>Image {String.fromCharCode(65 + index)}</span>
                </button>
              ))}
            </footer>
          </section>
        </div>
      ) : null}

      {assessmentError ? (
        <div className="online-practice-submit-overlay" role="presentation">
          <section className="online-practice-submit-modal" role="dialog" aria-modal="true">
            <span className="online-practice-time-limit-icon" aria-hidden="true">
              <AlertTriangle size={34} strokeWidth={2.4} />
            </span>
            <h2>Unable to Complete Request</h2>
            <p>{assessmentError}</p>
            {timeExpired && !isAssessmentSubmitted && <button type="button" className="online-practice-start-btn" onClick={() => {
              autoSubmitRetryRef.current = { attempts: 0, at: Date.now() }
              setAssessmentError('')
            }}>Retry submission</button>}
            <div className="online-practice-submit-actions">
              {!hasStarted && <button type="button" disabled={isStarting || waitingForScheduledStart || !hasAgreed} onClick={startExam}>
                Try again
              </button>}
              <button type="button" onClick={() => setAssessmentError('')}>
                Close
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </main>
  )
}

export default OnlinePracticeExamPage
