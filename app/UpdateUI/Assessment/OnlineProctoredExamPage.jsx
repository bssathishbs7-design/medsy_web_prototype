"use client";
import FlagOutlined from '@mui/icons-material/OutlinedFlag'
import LayersOutlined from '@mui/icons-material/LayersOutlined'

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { AlertTriangle, ArrowLeft, Award, Ban, BatteryCharging, BellOff, CalendarDays, Check, Eye, CheckCircle2, ChevronLeft, ChevronRight, Clock3, BookOpenCheck, FileText, Hand, Hash, Info, ListChecks, Monitor, Moon, ShieldCheck, Sun, Timer, Wifi, X } from '../components/icons'
import Bold from '@mui/icons-material/FormatBold'
import Italic from '@mui/icons-material/FormatItalic'
import Underline from '@mui/icons-material/FormatUnderlined'
import List from '@mui/icons-material/FormatListBulleted'
import ListOrdered from '@mui/icons-material/FormatListNumbered'
import Undo2 from '@mui/icons-material/Undo'
import Redo2 from '@mui/icons-material/Redo'
import ImagePlus from '@mui/icons-material/AddPhotoAlternate'
import Table2 from '@mui/icons-material/TableChart'
import CircularProgress from '@mui/material/CircularProgress'
import '../../css-styles/css/Assessment/assessment-pages.css'
import { useTheme } from '../../components/themeContent'
import { getStudentAuthToken, getLoggedInStudentId } from '../../commonFunction/commonFunction'
import { confirmLiveStart, restoreEncryptedExamPaper, serverNowMs, submitNewUiAssessment, getNewUiAssessments } from '../../helper/apicalls/components/assessment'
import { getExamCollegeLogo, writeExamSessionAssessment } from './examSessionStorage'
import { nmcSectionKey, nmcSectionTitleFromKey } from './nmcClassification'

const APP_PAGES = {
  MY_ASSESSMENT: 'my-assessment',
}

const ONLINE_PROCTORED_EXAM_STORAGE_KEY = 'vx-online-proctored-exam-assessment'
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
const EXAM_CONTROLS_STATE_KEY = 'vx-exam-controls-state'
const EXAM_CONTROLS_STATE_CHANGED_EVENT = 'vx-exam-controls-state-changed'
const ONLINE_PROCTORED_ATTEMPT_STORAGE_KEY = 'vx-online-proctored-exam-attempts'
const ASSESSMENT_PUBLISHED_CHANGED_EVENT = 'vx-assessment-published-changed'
const CURRENT_STUDENT_STORAGE_KEY = 'vx-current-student-id'
const PROCTOR_WARNING_LABEL = 'Security Violation'
const PROCTOR_PENALTY_SECONDS = 10
const PROCTOR_LOCK_SECONDS = 30
const PROCTOR_VIOLATION_COOLDOWN_MS = 650
const PROCTOR_TOP_EDGE_GUARD_PX = 18
const EXAM_HEARTBEAT_INTERVAL_MS = 5000
const PREVIEW_SECTION_CONFIG = [
  { key: 'MCQ', defaultTitle: 'Multiple Choice Question' },
  { key: 'SAQs', defaultTitle: 'Short Answer Questions' },
  { key: 'MEQs', defaultTitle: 'Modified Essay Questions' },
  { key: 'LAQs', defaultTitle: 'Long Answer Questions' },
]

const encodeAssessmentForUrl = (assessment) => {
  try {
    return window.btoa(window.encodeURIComponent(JSON.stringify(assessment)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/g, '')
  } catch {
    return ''
  }
}

const decodeAssessmentFromUrl = (value) => {
  if (!value) return null
  try {
    const normalized = value.replace(/-/g, '+').replace(/_/g, '/')
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=')
    const parsed = JSON.parse(window.decodeURIComponent(window.atob(padded)))
    return parsed && typeof parsed === 'object' ? parsed : null
  } catch {
    return null
  }
}

const readSelectedAssessment = () => {
  try {
    const parsed = JSON.parse(window.sessionStorage.getItem(ONLINE_PROCTORED_EXAM_STORAGE_KEY) || 'null')
    if (parsed && typeof parsed === 'object') {
      // Keep prior attempt answers in localStorage so Resume & Extend (keep answers)
      // and violation re-entry can restore the student's previous responses.
      return parsed
    }

    const urlAssessment = decodeAssessmentFromUrl(new URLSearchParams(window.location.search).get('assessment'))
    if (urlAssessment) {
      writeExamSessionAssessment(ONLINE_PROCTORED_EXAM_STORAGE_KEY, urlAssessment)
      return urlAssessment
    }

    return null
  } catch {
    return null
  }
}

const getAssessmentId = (assessment) => (
  assessment?.id || assessment?.assessmentId || assessment?.setup?.assessmentId || 'selected-assessment'
)

/** Normalize attempt.answers from published API into MCQ / descriptive maps. */
const extractServerAnswerMaps = (attemptLike) => {
  const payload = attemptLike?.answers && typeof attemptLike.answers === 'object'
    ? attemptLike.answers
    : (attemptLike && typeof attemptLike === 'object' ? attemptLike : {})
  let mcq = payload.mcq
  let descriptive = payload.descriptive
  let statuses = payload.mcq_statuses || payload.mcqStatuses
  if (!mcq || typeof mcq !== 'object') {
    mcq = Object.fromEntries(
      Object.entries(payload).filter(([key]) => !['mcq', 'descriptive', 'mcq_statuses', 'mcqStatuses'].includes(key)),
    )
  }
  if (!descriptive || typeof descriptive !== 'object') descriptive = {}
  if (!statuses || typeof statuses !== 'object') statuses = {}
  return { mcq, descriptive, statuses }
}

const hasAnyAnswers = (mcq = {}, descriptive = {}) => (
  Object.keys(mcq || {}).length > 0 || Object.keys(descriptive || {}).length > 0
)

const resolveExamStudentId = (assessment) => {
  const id = getLoggedInStudentId(assessment)
  if (id) return id
  try {
    return window.localStorage.getItem(CURRENT_STUDENT_STORAGE_KEY) || 'anonymous-student'
  } catch {
    return 'anonymous-student'
  }
}

const mergeAssessmentExamPayload = (current = {}, incoming = {}) => {
  const incomingQuestions = Array.isArray(incoming?.questions) ? incoming.questions : []
  const incomingRows = Array.isArray(incoming?.questionRows) ? incoming.questionRows : []
  const currentQuestions = Array.isArray(current?.questions) ? current.questions : []
  const currentRows = Array.isArray(current?.questionRows) ? current.questionRows : []
  const questions = incomingQuestions.length
    ? incomingQuestions
    : (incomingRows.length ? incomingRows : currentQuestions)
  const questionRows = incomingRows.length
    ? incomingRows
    : (incomingQuestions.length ? incomingQuestions : (currentRows.length ? currentRows : questions))

  return {
    ...current,
    ...incoming,
    result: { ...(current.result || {}), ...(incoming.result || {}) },
    questions,
    questionRows,
    setup: {
      ...(current?.setup || {}),
      ...(incoming?.setup || {}),
      questions: (
        Array.isArray(incoming?.setup?.questions) && incoming.setup.questions.length
          ? incoming.setup.questions
          : (questions.length ? questions : (current?.setup?.questions || []))
      ),
    },
  }
}

const readStudentTimeExtension = (assessment, studentId) => {
  const resolvedId = studentId || resolveExamStudentId(assessment)
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STUDENT_EXAM_TIME_EXTENSIONS_KEY) || 'null')
    const assessmentExtensions = parsed?.[getAssessmentId(assessment)]
    const studentExtension = assessmentExtensions?.[resolvedId]
    return studentExtension && typeof studentExtension === 'object' ? studentExtension : {}
  } catch {
    return {}
  }
}

const readStudentExamReset = (assessment, studentId) => {
  const resolvedId = studentId || resolveExamStudentId(assessment)
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STUDENT_EXAM_RESET_KEY) || 'null')
    const reset = parsed?.[getAssessmentId(assessment)]?.[resolvedId]
    return reset && typeof reset === 'object' ? reset : null
  } catch {
    return null
  }
}

const readExamControlsState = (assessmentId) => {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(`${EXAM_CONTROLS_STATE_KEY}:${assessmentId}`) || 'null')
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

const writeExamControlsState = (assessment, studentId, stateUpdater) => {
  const assessmentId = getAssessmentId(assessment)
  try {
    const parsed = readExamControlsState(assessmentId)
    const currentState = parsed[studentId] || {}
    const nextState = typeof stateUpdater === 'function'
      ? stateUpdater(currentState)
      : stateUpdater

    const nextParsed = {
      ...parsed,
      [studentId]: {
        ...currentState,
        ...nextState,
        updatedAt: new Date().toISOString(),
      },
    }

    window.localStorage.setItem(`${EXAM_CONTROLS_STATE_KEY}:${assessmentId}`, JSON.stringify(nextParsed))
    window.dispatchEvent(new CustomEvent(EXAM_CONTROLS_STATE_CHANGED_EVENT, {
      detail: { assessmentId, studentId },
    }))
  } catch {
    // Best-effort write so exams are not blocked by local storage failure.
  }
}

const formatCompactTime = (value) => (
  value && !Number.isNaN(new Date(value).getTime())
    ? new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : '-'
)

const appendStudentViolationLog = (assessment, studentId, remarks) => {
  const assessmentId = getAssessmentId(assessment)
  if (!assessmentId || !studentId) return

  writeExamControlsState(assessment, studentId, (current) => {
    const nextCount = Number(current.violationCount || 0) + 1
    const nextLog = {
      id: `${studentId}-${Date.now()}`,
      time: formatCompactTime(new Date()),
      action: PROCTOR_WARNING_LABEL,
      remarks,
      faculty: 'System',
      ruleNumber: nextCount,
    }

    return {
      ...current,
      violationCount: nextCount,
      overallStatus: 'In progress',
      logs: [nextLog, ...(current.logs || [])],
      lastViolationAt: new Date().toISOString(),
    }
  })
}

const appendStudentMonitoringLog = (assessment, studentId, remarks, action = 'Monitoring Event') => {
  const assessmentId = getAssessmentId(assessment)
  if (!assessmentId || !studentId) return

  writeExamControlsState(assessment, studentId, (current) => {
    const nextLog = {
      id: `${studentId}-monitor-${Date.now()}`,
      time: formatCompactTime(new Date()),
      action,
      remarks,
      faculty: 'System',
    }

    return {
      ...current,
      logs: [nextLog, ...(current.logs || [])],
      lastMonitoringEventAt: new Date().toISOString(),
    }
  })
}

const writeStudentExamHeartbeat = (assessment, studentId, state) => {
  const assessmentId = getAssessmentId(assessment)
  if (!assessmentId || !studentId) return

  writeExamControlsState(assessment, studentId, (current) => {
    const isInvigilatorLocked = Boolean(current.invigilatorLock?.active)
    return {
      ...current,
      heartbeat: {
        ...(current.heartbeat || {}),
        ...state,
        lastHeartbeatAt: new Date().toISOString(),
      },
      overallStatus: isInvigilatorLocked
        ? 'Locked'
        : state.isSubmitted
          ? 'Completed'
          : state.isPaused
            ? 'Paused'
            : 'In progress',
    }
  })
}

const readStoredAttempt = (assessment, studentId = resolveExamStudentId(assessment)) => {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(ONLINE_PROCTORED_ATTEMPT_STORAGE_KEY) || 'null')
    const attempt = parsed?.[getAssessmentId(assessment)]?.[studentId]
    return attempt && typeof attempt === 'object' ? attempt : null
  } catch {
    return null
  }
}

const getInitialStoredAttempt = (assessment, studentId = resolveExamStudentId(assessment)) => {
  const attempt = readStoredAttempt(assessment, studentId)
  const reset = readStudentExamReset(assessment, studentId)
  if (!reset?.version) return attempt
  if (attempt?.appliedResetVersion === reset.version) return attempt
  if (reset.mode === 'clear') return { appliedResetVersion: reset.version }
  return {
    ...(attempt || {}),
    hasStarted: false,
    examStartedAt: null,
    activeSequenceStartedAt: null,
    isMcqSubmitted: false,
    isDescriptiveSubmitted: false,
    isAssessmentSubmitted: false,
    appliedResetVersion: reset.version,
  }
}

const writeStoredAttempt = (assessment, attempt, studentId = resolveExamStudentId(assessment)) => {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(ONLINE_PROCTORED_ATTEMPT_STORAGE_KEY) || 'null')
    const attempts = parsed && typeof parsed === 'object' ? parsed : {}
    const assessmentId = getAssessmentId(assessment)
    const assessmentAttempts = attempts[assessmentId] || {}
    window.localStorage.setItem(ONLINE_PROCTORED_ATTEMPT_STORAGE_KEY, JSON.stringify({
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

const writeStudentSubmissionStatus = (assessment, status, studentId = resolveExamStudentId(assessment)) => {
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

const writeStudentExamSession = (assessment, loginTime, studentId = resolveExamStudentId(assessment)) => {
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
          examType: 'Proctored',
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

const isMcqQuestionType = (type) => !isDescriptiveQuestionType(type)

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

const renderQuestionImages = (images, className = '', onPreview, isDisabled = false) => (
  Array.isArray(images) && images.length ? (
    <div className={`online-practice-question-images ${className}`.trim()} aria-label="Question images">
      {images.map((image, imageIndex) => (
        <figure key={image.id ?? `${image.name || 'image'}-${imageIndex}`}>
          <button
            type="button"
            disabled={isDisabled}
            onClick={() => onPreview?.(images, imageIndex)}
            aria-label={`Preview question image ${String.fromCharCode(65 + imageIndex)}`}
          >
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

const getPreviewSectionOrder = (setup = {}, questions = [], firstSection = null) => {
  const suffix = getAssessmentStorageSuffix(setup)
  const defaultOrder = PREVIEW_SECTION_CONFIG.map((section) => section.key)
  const savedOrder = readJsonStorage(`${CREATE_ASSESSMENT_SECTION_ORDER_KEY}:${suffix}`, [])
  const questionKeys = questions.map(getPreviewSectionKey).filter(Boolean)
  const orderedKeys = Array.isArray(setup.sectionOrder) ? setup.sectionOrder : Array.isArray(savedOrder) ? savedOrder : []

  const order = [
    ...orderedKeys,
    ...defaultOrder,
    ...questionKeys,
  ].filter((key, index, rows) => rows.indexOf(key) === index)
  if (!firstSection) return order
  const descriptive = order.filter(key => key !== 'MCQ')
  return firstSection === 'descriptive' ? [...descriptive, 'MCQ'] : ['MCQ', ...descriptive]
}

const getPreviewOrderedQuestionNumbers = (setup = {}, questions = [], firstSection = null) => {
  const sectionOrder = getPreviewSectionOrder(setup, questions, firstSection)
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

/** Answer keys mirror the main, subquestion and nested editor bindings. */
const getDescriptiveAnswerKeys = (question, groupKey, index) => {
  const sections = getDescriptiveSubQuestions(question)
  if (!sections.length) return [question.id ?? (groupKey + '-' + index)]
  return sections.flatMap((section, sectionIndex) => (section.children ?? []).length
    ? section.children.map((child, childIndex) => child.id ?? (question.id + '-child-' + sectionIndex + '-' + childIndex))
    : [section.id ?? (question.id + '-section-' + sectionIndex)])
}
const getDescriptiveNavigationKey = (groupKey, index) => groupKey + ':' + index
/** A question is answered when every answerable part contains text or an image. */
const getDescriptiveStatus = (question, groupKey, index, answers, statuses) => {
  const saved = statuses[getDescriptiveNavigationKey(groupKey, index)]
  if (saved === 'try-later') return saved
  const keys = getDescriptiveAnswerKeys(question, groupKey, index)
  const answered = keys.filter(key => hasAnswerContent(answers[key])).length
  if (answered === keys.length) return 'answered'
  if (answered > 0) return 'partially-answered'
  return saved === 'viewed' ? 'viewed' : 'not-viewed'
}

const getInstructionLines = (value) => String(value ?? '')
  .replace(/<br\s*\/?\s*>|<\/(?:p|div|li|h[1-6])\s*>/gi, '\n')
  .split(/\n+|(?:\s*•\s*)/)
  .map(stripHtml)
  .filter(Boolean)

const isInAppWebview = () => {
  const userAgent = window.navigator.userAgent || ''
  return /FBAN|FBAV|FB_IAB|Instagram|Line|MicroMessenger|WhatsApp|Telegram|Discord|LinkedInApp|Snapchat|TikTok|WeChat|Pinterest/i.test(userAgent)
}

const isFirefoxBrowser = () => {
  const userAgent = window.navigator.userAgent || ''
  return /Firefox\//i.test(userAgent)
}

const isMobileDevice = () => {
  const userAgent = window.navigator.userAgent || ''
  return /Android(?!.*\bTablet\b)|iPhone|iPod|Windows Phone|BlackBerry|IEMobile|Kindle|Silk/i.test(userAgent)
}

const isTabletDevice = () => {
  const userAgent = window.navigator.userAgent || ''
  return /iPad|Android(?!.*Mobi)|Tablet|PlayBook|Surface|Nexus 7|Nexus 10|SM-T|Kindle/i.test(userAgent)
    || (/Macintosh|MacIntel/i.test(userAgent + ' ' + window.navigator.platform) && window.navigator.maxTouchPoints > 1)
}

const isMobileOrTabletDevice = () => isMobileDevice() || isTabletDevice()

/** @returns {boolean} Proctored exams require fullscreen on every device. */
const requiresExamFullscreen = () => true

const isPwaStandalone = () => (
  (window.matchMedia && (window.matchMedia('(display-mode: standalone)').matches || window.matchMedia('(display-mode: fullscreen)').matches))
  || window.navigator.standalone === true
)

const hasFullscreenSupport = () => (
  Boolean(window.document?.documentElement?.requestFullscreen) && window.document.fullscreenEnabled !== false
)

const EXAM_KEYBOARD_LOCK_KEYS = [
  'Escape',
  'Tab',
  'AltLeft',
  'AltRight',
  'ControlLeft',
  'ControlRight',
  'ShiftLeft',
  'ShiftRight',
  'MetaLeft',
  'MetaRight',
  'ContextMenu',
  'PrintScreen',
  'ScrollLock',
  'Pause',
  'Insert',
  'Delete',
  'Home',
  'End',
  'PageUp',
  'PageDown',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Enter',
  'Space',
  'Backspace',
  'F1',
  'F2',
  'F3',
  'F4',
  'F5',
  'F6',
  'F7',
  'F8',
  'F9',
  'F10',
  'F11',
  'F12',
]

const requestExamFullscreen = async () => {
  if (!requiresExamFullscreen()) return
  if (!document.documentElement.requestFullscreen || document.fullscreenElement) return
  try {
    await document.documentElement.requestFullscreen({ navigationUI: 'hide' })
  } catch {
    try {
      await document.documentElement.requestFullscreen()
    } catch {
      // Fullscreen can be blocked unless called from a direct user gesture.
    }
  }
}

/** @returns {boolean} Diagnostic bypass is disabled during proctored exams. */
const isLocalExamNetworkCheck = () => false

// Temporary testing override. Set false to restore screenshot/tab-switch enforcement.
const TEMP_ALLOW_SCREENSHOT_AND_TAB_SWITCH = false

/** @param {KeyboardEvent} event @returns {boolean} Whether this shortcut is temporarily allowed. */
const isTemporarilyAllowedShortcut = (event) => TEMP_ALLOW_SCREENSHOT_AND_TAB_SWITCH && (
  isScreenshotShortcut(event)
  || ['Meta', 'Alt', 'Control', 'Shift'].includes(event.key)
  || ((event.ctrlKey || event.metaKey || event.altKey) && event.key === 'Tab')
  || (event.ctrlKey && ['PageUp', 'PageDown'].includes(event.key))
  || ((event.ctrlKey || event.metaKey) && /^[1-9]$/.test(event.key))
)

const requestExamKeyboardLock = async () => {
  if (TEMP_ALLOW_SCREENSHOT_AND_TAB_SWITCH || isLocalExamNetworkCheck()) {
    releaseExamKeyboardLock()
    return
  }
  if (!window.navigator?.keyboard?.lock) return
  try {
    await window.navigator.keyboard.lock()
    return
  } catch {
    // Fall back to the explicit lock list when broad locking is unavailable.
  }

  try {
    await window.navigator.keyboard.lock(EXAM_KEYBOARD_LOCK_KEYS)
  } catch {
    // Keyboard Lock is browser-dependent and only works in supported fullscreen contexts.
  }
}

const releaseExamKeyboardLock = () => {
  try {
    window.navigator?.keyboard?.unlock?.()
  } catch {
    // Ignore unsupported browser cleanup.
  }
}

const isKeyboardGeneratedClick = (event) => (
  event.detail === 0 && event.nativeEvent?.pointerType !== 'mouse' && event.nativeEvent?.pointerType !== 'touch'
)

/** @param {KeyboardEvent} event @returns {boolean} Whether this is a screenshot shortcut. */
const isScreenshotShortcut = (event) => {
  if (event.key === 'PrintScreen') return true
  const platform = typeof navigator === 'undefined' ? '' : navigator.platform || navigator.userAgent || ''
  const screenshotKeys = /Mac|iPhone|iPad/i.test(platform) ? ['3', '4', '5'] : ['s']
  return Boolean(event.metaKey && event.shiftKey && screenshotKeys.includes(String(event.key).toLowerCase()))
}

const blockExamKeyboardEvent = (event) => {
  if (isTemporarilyAllowedShortcut(event)) return
  event.preventDefault()
  event.stopPropagation()
  if (typeof event.stopImmediatePropagation === 'function') {
    event.stopImmediatePropagation()
  }
}

const isTextInputTarget = (target) => {
  if (!(target instanceof HTMLElement)) return false
  return Boolean(target.closest('input, textarea, select, [contenteditable="true"], [role="textbox"]'))
}

/** @returns {boolean} Whether the browser explicitly reports multiple displays. */
const detectMultiMonitorSetup = () => (
  typeof window !== 'undefined' && window.screen?.isExtended === true
)

/** @returns {string} The entry restriction, or an empty string when entry is allowed. */
const isRestrictedProctorEnvironment = () => {
  if (isInAppWebview()) return 'Please open the proctored exam in a standard browser session.'
  if (isFirefoxBrowser()) return 'Firefox is not supported for online proctored exams. Please use Chrome or Microsoft Edge.'
  if (requiresExamFullscreen() && !hasFullscreenSupport()) return 'Fullscreen is required. Open this exam in a browser that supports fullscreen on your device.'
  if (detectMultiMonitorSetup()) return 'Only one display is allowed for this proctored exam. Disconnect or disable the additional display, then try again.'
  return ''
}

const parseDurationToSeconds = (value) => {
  if (typeof value === 'number' && Number.isFinite(value)) return Math.max(0, Math.round(value * 60))
  const text = String(value ?? '').trim()
  if (!text) return 0
  const parts = text.split(':').map((part) => Number(part.trim()))
  if (parts.some((part) => Number.isNaN(part))) return 0
  if (parts.length === 3) return Math.max(0, (parts[0] * 3600) + (parts[1] * 60) + parts[2])
  // Always HH:MM for assessment durations (never MM:SS).
  if (parts.length === 2) return Math.max(0, (parts[0] * 3600) + (parts[1] * 60))
  return Math.max(0, parts[0] * 60)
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
const isOnlineProctoredAssessment = (assessment) => (
  String(assessment?.examMode || '').toLowerCase() === 'online'
  && String(assessment?.supervisionType || '').toLowerCase().includes('proctored')
)

function OnlineProctoredExamPage({ onExit, theme: providedTheme, onToggleTheme: providedToggleTheme }) {
  const [isCompactExam, setCompactExam] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches)
  const [questionNavOpen, setQuestionNavOpen] = useState(false)
  const [navigationWarningSequence, setNavigationWarningSequence] = useState(0)
  const navigationWarningSwipeRef = useRef(null)
  const [questionPressWarning, setQuestionPressWarning] = useState(0)
  const questionPressCounterRef = useRef({ key: '', count: 0 })
  const [navigationWarningExit, setNavigationWarningExit] = useState(null)
  const [isInformationOpen, setIsInformationOpen] = useState(false)
  const questionDialogRef = useRef(null)
  const informationDialogRef = useRef(null)
  const environmentDialogRef = useRef(null)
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
  const [initialAttempt] = useState(() => getInitialStoredAttempt(assessment) || {})
  const [isDirectResume] = useState(Boolean(assessment?.resumeDirectly))
  const [isResuming, setIsResuming] = useState(Boolean(assessment?.resumeDirectly))
  const resumeStartedRef = useRef(false)
  const [descriptiveView, setDescriptiveView] = useState(initialAttempt.descriptiveView === 'all' ? 'all' : 'single')
  const positionRestoredRef = useRef(false)
  const agreementKey = `exam-lobby-agreement:${resolveExamStudentId(assessment)}:${getAssessmentId(assessment)}`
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
  const [hasStarted, setHasStarted] = useState(false)
  useEffect(() => {
    const id = assessment?.id || assessment?.assessmentId || assessment?.setup?.assessmentId
    const rows = assessment?.questionRows
    if (!hasStarted || !id || (Array.isArray(rows) && rows.length)) return undefined
    let cancelled = false
    restoreEncryptedExamPaper(getStudentAuthToken(), id)
      .then((data) => {
        if (cancelled || !Array.isArray(data?.questionRows) || !data.questionRows.length) return
        setAssessment((current) => mergeAssessmentExamPayload(current, data))
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [hasStarted, assessment?.id, assessment?.assessmentId, assessment?.setup?.assessmentId, assessment?.questionRows?.length])
  const [isStarting, setIsStarting] = useState(false)
  const startInFlightRef = useRef(false)
  const examMountedRef = useRef(true)
  useEffect(() => {
    examMountedRef.current = true
    return () => { examMountedRef.current = false }
  }, [])
  const [isInstructionsOpen, setIsInstructionsOpen] = useState(!isDirectResume)
  useEffect(() => {
    if (!hasStarted || isResuming) return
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
  }, [hasStarted, isResuming])
  const [examStartedAt, setExamStartedAt] = useState(initialAttempt.examStartedAt || null)
  const [activeSequenceStartedAt, setActiveSequenceStartedAt] = useState(initialAttempt.activeSequenceStartedAt || null)
  const [timerNow, setTimerNow] = useState(() => serverNowMs())
  const [activeSection, setActiveSection] = useState(initialAttempt.activeSection || 'mcq')
  const [descriptiveQuestionStatuses, setDescriptiveQuestionStatuses] = useState(initialAttempt.descriptiveQuestionStatuses || {})
  const [descriptiveQuestionIndex, setDescriptiveQuestionIndex] = useState(initialAttempt.descriptiveQuestionIndex || 0)
  const [activeDescriptiveGroupKey, setActiveDescriptiveGroupKey] = useState(initialAttempt.activeDescriptiveGroupKey || '')
  const [activeQuestionIndex, setActiveQuestionIndex] = useState(Number(initialAttempt.activeQuestionIndex || 0))
  const [answers, setAnswers] = useState(initialAttempt.answers || {})
  const [mcqQuestionStatuses, setMcqQuestionStatuses] = useState(initialAttempt.mcqQuestionStatuses || {})
  const [answerImageUploads, setAnswerImageUploads] = useState({})
  const handleAnswerImageBusy = useCallback((id, busy) => setAnswerImageUploads(current => {
    const next = { ...current }
    if (busy) next[id] = true
    else delete next[id]
    return next
  }), [])
  const [descriptiveAnswers, setDescriptiveAnswers] = useState(initialAttempt.descriptiveAnswers || {})
  const [submitModal, setSubmitModal] = useState(null)
  const [isMcqSubmitted, setIsMcqSubmitted] = useState(Boolean(initialAttempt.isMcqSubmitted))
  const [isDescriptiveSubmitted, setIsDescriptiveSubmitted] = useState(Boolean(initialAttempt.isDescriptiveSubmitted))
  const [isAssessmentSubmitted, setIsAssessmentSubmitted] = useState(!isDirectResume && Boolean(initialAttempt.isAssessmentSubmitted))
  const [appliedResetVersion, setAppliedResetVersion] = useState(Number(initialAttempt.appliedResetVersion || 0))
  const [isExitModalOpen, setIsExitModalOpen] = useState(false)
  const [isTimeLimitModalOpen, setIsTimeLimitModalOpen] = useState(false)
  const [sequenceAutoNotice, setSequenceAutoNotice] = useState('')
  const [sequenceTransitionModal, setSequenceTransitionModal] = useState(isDirectResume ? null : initialAttempt.sequenceTransitionModal || null)
  const [imagePreview, setImagePreview] = useState(null)
  const [fullscreenError, setFullscreenError] = useState('')
  const serverSubmitStartedRef = useRef(false)
  const draftSaveTimerRef = useRef(null)
  const draftSaveBusyRef = useRef(null)
  const draftRecoveryRef = useRef({ attempts: 0, eligible: false })
  const draftSnapshotRef = useRef(null)
  const savedDraftSignatureRef = useRef(null)
  const [draftSaveError, setDraftSaveError] = useState('')
  const sectionSubmitPendingRef = useRef(false)
  const autoSubmitRetryRef = useRef({ key: '', attempts: 0, at: 0 })
  const [submissionError, setSubmissionError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [invigilatorLockNotice, setInvigilatorLockNotice] = useState(null)
  const [accessRequestStatus, setAccessRequestStatus] = useState('idle')
  const [isFullscreenMode, setIsFullscreenMode] = useState(false)
  const [examPause, setExamPause] = useState({
    active: false,
    message: '',
    requiresFullscreen: false,
  })
  const [environmentRestrictionMessage, setEnvironmentRestrictionMessage] = useState('')
  const [environmentRestrictionType, setEnvironmentRestrictionType] = useState('verification')
  const [showEnvironmentRestriction, setShowEnvironmentRestriction] = useState(false)
  const [timeExtension, setTimeExtension] = useState(() => readStudentTimeExtension(assessment))
  const [proctorViolation, setProctorViolation] = useState({
    count: 0,
    phase: 'idle',
    message: '',
    endsAt: 0,
    showFullscreenLock: false,
  })
  const [isAutoExitAfterViolation, setIsAutoExitAfterViolation] = useState(false)
  const violationCooldownRef = useRef(0)
  const isIntentionalFullscreenExitRef = useRef(false)
  const browserClosePromptRef = useRef(false)
  const fullscreenRestoreTimerRef = useRef(null)
  const lastMonitoringEventRef = useRef('')
  const startPointerIntentRef = useRef(false)
  const invigilatorLockInProgressRef = useRef(false)
  const violationSyncInProgressRef = useRef(false)
  const observedAttemptTimesRef = useRef(new Map())
  const recordAttemptHandlerRef = useRef(null)
  const questionPressHandlerRef = useRef(null)
  const answersClearedHandledAtRef = useRef('')
  const proctorSessionRef = useRef(null)
  proctorSessionRef.current = { assessment, hasStarted, isAssessmentSubmitted, answers, descriptiveAnswers, mcqQuestionStatuses }
  const lockExamHandlerRef = useRef(null)

  const questionRows = Array.isArray(assessment?.questionRows) && assessment.questionRows.length
    ? assessment.questionRows
    : (Array.isArray(assessment?.questions) ? assessment.questions : [])
  const mcqQuestions = useMemo(() => questionRows.filter((item) => isMcqQuestionType(item?.type)), [questionRows])
  const descriptiveQuestions = useMemo(() => questionRows.filter((item) => isDescriptiveQuestionType(item?.type)), [questionRows])
  const mcqTotalMarks = useMemo(() => (
    mcqQuestions.reduce((sum, question) => sum + getQuestionMarksTotal(question), 0)
  ), [mcqQuestions])
  const currentQuestions = activeSection === 'mcq' ? mcqQuestions : descriptiveQuestions
  const safeQuestionIndex = currentQuestions.length
    ? Math.min(Math.max(0, activeQuestionIndex), currentQuestions.length - 1)
    : 0
  const currentQuestion = currentQuestions[safeQuestionIndex] ?? null
  const currentMcqStatus = currentQuestion && activeSection === 'mcq'
    ? mcqQuestionStatuses[getMcqQuestionKey(currentQuestion, safeQuestionIndex)]
    : ''
  const setup = useMemo(() => ({
    ...assessment?.setup,
    sectionTitles: { ...(assessment?.setup?.sectionTitles || {}), ...(assessment?.sectionTitles || {}) },
    sectionOrder: assessment?.sectionOrder ?? assessment?.setup?.sectionOrder,
    customSections: assessment?.customSections ?? assessment?.setup?.customSections,
  }), [assessment])
  const examTypeValue = String(assessment?.examType || setup.examType || 'Hybrid').toLowerCase()
  const hasMcqSection = mcqQuestions.length > 0 && examTypeValue !== 'descriptive'
  const hasDescriptiveSection = descriptiveQuestions.length > 0 && examTypeValue !== 'mcq'
  const isProctoredFlowAssessment = isOnlineProctoredAssessment(assessment)
  // Admin sends the current split fields; retain older published assessment fields.
  const splitEnabled = setup.isDurationSplitOpen ?? setup.splitProctoredDuration
  const mcqSequenceDurationSeconds = parseDurationToSeconds(setup.mcqDuration ?? setup.mcqTimeLimit)
  const descriptiveSequenceDurationSeconds = parseDurationToSeconds(setup.descriptiveDuration ?? setup.descriptiveTimeLimit)
  const isSplitProctoredFlow = Boolean(isProctoredFlowAssessment && hasMcqSection && hasDescriptiveSection
    && (splitEnabled === true || splitEnabled === 'true' || splitEnabled === 1)
    && mcqSequenceDurationSeconds > 0 && descriptiveSequenceDurationSeconds > 0)
  const firstSplitSection = ['descriptiveFirst', 'descriptive-first'].includes(setup.durationSplitSequence ?? setup.proctoredSectionSequence) ? 'descriptive' : 'mcq'
  const previewQuestionDisplayNumbers = useMemo(() => (
    getPreviewOrderedQuestionNumbers(setup, questionRows, isSplitProctoredFlow ? firstSplitSection : null)
  ), [questionRows, setup, isSplitProctoredFlow, firstSplitSection])
  const currentQuestionDisplayNumber = currentQuestion
    ? previewQuestionDisplayNumbers[currentQuestion.id ?? `${getPreviewSectionKey(currentQuestion)}-${questionRows.indexOf(currentQuestion)}`] ?? activeQuestionIndex + 1
    : activeQuestionIndex + 1
  const descriptiveGroups = useMemo(() => {
    const titleMap = getPreviewSectionTitles(setup)
    const sectionOrder = getPreviewSectionOrder(setup, questionRows, isSplitProctoredFlow ? firstSplitSection : null)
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
  }, [descriptiveQuestions, hasMcqSection, questionRows, setup, isSplitProctoredFlow, firstSplitSection])
  // Keep original group indexes so existing answer keys remain stable.
  const visibleDescriptiveGroup = descriptiveGroups.find(group => group.key === activeDescriptiveGroupKey) || descriptiveGroups[0]
  const visibleDescriptiveIndex = Math.min(Math.max(0, Number(descriptiveQuestionIndex) || 0), Math.max(0, (visibleDescriptiveGroup?.questions.length || 1) - 1))
  const descriptiveSteps = descriptiveGroups.flatMap(group => group.questions.map((question, index) => ({ groupKey: group.key, index })))
  const descriptiveStepIndex = descriptiveSteps.findIndex(step => step.groupKey === visibleDescriptiveGroup?.key && step.index === visibleDescriptiveIndex)

  const currentDescriptiveKey = visibleDescriptiveGroup ? getDescriptiveNavigationKey(visibleDescriptiveGroup.key, visibleDescriptiveIndex) : ''
  const currentDescriptiveStatus = visibleDescriptiveGroup
    ? getDescriptiveStatus(visibleDescriptiveGroup.questions[visibleDescriptiveIndex], visibleDescriptiveGroup.key, visibleDescriptiveIndex, descriptiveAnswers, descriptiveQuestionStatuses) : 'not-viewed'
  const attendedDescriptiveCount = descriptiveGroups.reduce((total, group) => total + group.questions.filter((question, index) =>
    getDescriptiveAnswerKeys(question, group.key, index).every(key => hasAnswerContent(descriptiveAnswers[key]))).length, 0)
  useEffect(() => {
    if (!hasStarted || activeSection !== 'descriptive' || !currentDescriptiveKey) return
    setDescriptiveQuestionStatuses(current => current[currentDescriptiveKey] ? current : { ...current, [currentDescriptiveKey]: 'viewed' })
  }, [hasStarted, activeSection, currentDescriptiveKey])

  const descriptiveTotalMarks = useMemo(() => (
    descriptiveGroups.reduce((sum, group) => sum + group.totalMarks, 0)
  ), [descriptiveGroups])
  const mcqSectionTitle = getPreviewSectionTitles(setup).MCQ || 'Multiple Choice Question'
  const mcqSectionRoman = useMemo(() => {
    const sectionOrder = getPreviewSectionOrder(setup, questionRows, isSplitProctoredFlow ? firstSplitSection : null)
    const mcqIndex = sectionOrder
      .filter((key) => (key === 'MCQ' && hasMcqSection) || descriptiveGroups.some((group) => group.key === key))
      .indexOf('MCQ')
    return `${toRoman(Math.max(0, mcqIndex) + 1)}.`
  }, [descriptiveGroups, hasMcqSection, questionRows, setup, isSplitProctoredFlow, firstSplitSection])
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
  const descriptiveAllowsAnswerInput = isAnswerInputMode(setup.descriptiveAnswerMode || assessment?.descriptiveAnswerMode || setup.descriptiveDisplayType || assessment?.descriptiveDisplayType || 'Read-Only')
  const isFullscreenRequiredForDevice = requiresExamFullscreen()
  const isKeyboardLockedForExam = hasStarted && !isAssessmentSubmitted
  const shouldBlockKeyboardForExamPage = !isAssessmentSubmitted
  const isExamPaused = examPause.active && hasStarted && !isAssessmentSubmitted
  const proctorViolationRemainingSeconds = proctorViolation.endsAt ? Math.max(0, Math.ceil((proctorViolation.endsAt - timerNow) / 1000)) : 0
  const isProctorPenaltyOrLock = proctorViolation.phase === 'penalty' || proctorViolation.phase === 'lock'
  const shouldBlockProctoringActions = isProctoredFlowAssessment
    && hasStarted
    && !isAssessmentSubmitted
    && (isExamPaused || proctorViolation.phase === 'warning' || isProctorPenaltyOrLock || proctorViolation.phase === 'auto-submitted')
  const isProctorViolationActive = shouldBlockProctoringActions || proctorViolation.phase === 'warning' || proctorViolation.phase === 'auto-submitted'
  const shouldShowFullscreenViolation = hasStarted && !isAssessmentSubmitted
    && proctorViolation.phase !== 'idle'
    && proctorViolation.showFullscreenLock
  const shouldShowExamPauseOverlay = isExamPaused
  const isExamActionLocked = Boolean(invigilatorLockNotice) || isExamPaused || isProctorViolationActive || proctorViolation.phase === 'auto-submitted'
  const hasPendingMcq = hasMcqSection && !isMcqSubmitted
  const hasPendingDescriptive = hasDescriptiveSection && !isDescriptiveSubmitted
  const hasPendingSections = hasPendingMcq || hasPendingDescriptive
  const shouldShowSectionTabs = Boolean(hasMcqSection && hasDescriptiveSection && !isSplitProctoredFlow)
  const splitSequenceSections = isSplitProctoredFlow
    ? [firstSplitSection, firstSplitSection === 'descriptive' ? 'mcq' : 'descriptive']
    : []
  const splitSequenceFirst = splitSequenceSections[0]
  const splitSequenceSecond = splitSequenceSections[1]
  const isSplitSectionCompleted = (section) => (
    section === 'mcq'
      ? isMcqSubmitted
      : section === 'descriptive'
        ? isDescriptiveSubmitted
        : false
  )
  const isSectionAccessibleInSequence = (section) => {
    if (!isProctoredFlowAssessment) return false
    if (!isSplitProctoredFlow) {
      return (
        (section === 'mcq' && hasMcqSection)
        || (section === 'descriptive' && hasDescriptiveSection)
      )
    }

    if (section === splitSequenceFirst) return true
    return Boolean(splitSequenceSecond === section && isSplitSectionCompleted(splitSequenceFirst))
  }
  const isMcqFinalSubmit = activeSection === 'mcq' && hasPendingMcq && !hasPendingDescriptive
  const isDescriptiveFinalSubmit = activeSection === 'descriptive' && hasPendingDescriptive && !hasPendingMcq
  const splitSectionSubmitLabel = (section) => (
    isSplitProctoredFlow
      ? (isSplitSectionCompleted(splitSequenceFirst) ? 'Submit Assessment' : 'Submit ' + (section === 'mcq' ? 'MCQ' : 'Descriptive') + ' Section')
      : section === 'mcq'
        ? isMcqFinalSubmit ? 'Submit Assessment' : 'Submit MCQ Assessment'
        : isDescriptiveFinalSubmit ? 'Submit Assessment' : 'Submit Descriptive Assessment'
  )
  const activeSequenceLabel = activeSection === 'mcq' ? mcqSectionTitle : (descriptiveGroups.length === 1 ? descriptiveGroups[0].title : 'Descriptive')
  const isUnifiedExamView = !isSplitProctoredFlow
  const isCombinedSubmission = hasMcqSection && hasDescriptiveSection && !isSplitProctoredFlow
  const canContinueToDescriptive = isCombinedSubmission && hasPendingDescriptive && activeSection === 'mcq'
  const shouldShowMcqSubmit = !isCombinedSubmission && activeSection === 'mcq' && hasPendingMcq
  const shouldShowDescriptiveSubmit = !isCombinedSubmission && activeSection === 'descriptive' && hasPendingDescriptive
  const shouldShowFinalSubmit = hasStarted
    && (hasMcqSection || hasDescriptiveSection)
    && !isAssessmentSubmitted
    && (isCombinedSubmission || !hasPendingSections)
    && !shouldShowMcqSubmit
    && !shouldShowDescriptiveSubmit
  const headerLogo = getExamCollegeLogo(assessment)
  const ThemeIcon = theme === 'dark' ? Sun : Moon
  const studentInstructionSource = (
    setup.studentInstructions
    || assessment?.studentInstructions
    || assessment?.instructions
    || setup.instructions
    || setup.instructionsHtml
    || assessment?.instructionsHtml
    || ''
  )
  const studentInstructionLines = getInstructionLines(studentInstructionSource)
  const provideStudentInstructions = String(
    setup.provideStudentInstructions
    || assessment?.provideStudentInstructions
    || ''
  ).trim().toLowerCase()
  // Show faculty-configured instructions whenever the payload has content
  // (backend already sets provideStudentInstructions=Yes when enabled).
  const canShowStudentInstructions = studentInstructionLines.length > 0 && (
    provideStudentInstructions === 'yes'
    || Boolean(String(studentInstructionSource || '').trim())
  )
  useEffect(() => {
    if (hasStarted && canShowStudentInstructions && isInstructionsOpen && !isAssessmentSubmitted && !isExamActionLocked) {
      setIsInformationOpen(true)
      setIsInstructionsOpen(false)
    }
  }, [hasStarted, canShowStudentInstructions, isInstructionsOpen, isAssessmentSubmitted, isExamActionLocked])
  const totalDurationSeconds = useMemo(() => {
    const overallMinutes = Math.max(0, Number(assessment?.extendedMinutes ?? assessment?.extended_minutes ?? 0) || 0)
    const studentMinutes = Math.max(0, Number(assessment?.result?.extended_minutes ?? 0) || 0)
    const grantedMinutes = Math.max(overallMinutes, studentMinutes)
    if (assessment?.baseTotalDuration) {
      return parseDurationToSeconds(assessment.baseTotalDuration)
        + (grantedMinutes * 60)
    }
    return parseDurationToSeconds(assessment?.totalDuration) + Math.max(0, studentMinutes - overallMinutes) * 60
  }, [
    assessment?.result?.extended_minutes,
    assessment?.baseTotalDuration,
    assessment?.extendedMinutes,
    assessment?.extended_minutes,
    assessment?.totalDuration,
  ])
  const extensionMinutes = Number(timeExtension?.extensionMinutes || 0)
  const sectionExtensions = timeExtension?.sectionExtensions || {}
  const mcqExtensionMinutes = Number(sectionExtensions.mcq || 0)
  const descriptiveExtensionMinutes = Number(sectionExtensions.descriptive || 0)
  const activeSectionExtensionMinutes = activeSection === 'mcq' ? mcqExtensionMinutes : descriptiveExtensionMinutes
  // Server-granted minutes are already included in the timer; combine them only for display.
  const displayedExtensionMinutes = Math.max(0, Number(assessment?.extendedMinutes ?? assessment?.extended_minutes ?? 0) || 0)
    + Math.max(0, extensionMinutes || 0)
    + (isSplitProctoredFlow ? Math.max(0, activeSectionExtensionMinutes || 0) : 0)
  // Local storage section extensions remain additive; faculty extend is already in totalDurationSeconds.
  const effectiveTotalDurationSeconds = totalDurationSeconds + (extensionMinutes * 60)
  const scheduledStartAt = useMemo(() => {
    const startDate = parseAssessmentDate(assessment?.startDate)
    return applyAssessmentTime(startDate, assessment?.startTime)
  }, [assessment?.startDate, assessment?.startTime])
  const scheduledStartLabel = scheduledStartAt?.toLocaleTimeString('en-US', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: true }) || '-'
  const scheduledEndAt = useMemo(() => {
    const fromDuration = scheduledStartAt && effectiveTotalDurationSeconds
      ? new Date(scheduledStartAt.getTime() + (effectiveTotalDurationSeconds * 1000))
      : null
    const extendedRaw = assessment?.result?.extended_end_at || assessment?.extendedEndAt || assessment?.extended_end_at
    if (!extendedRaw) return fromDuration
    const hasZone = /[zZ]|[+-]\d{2}:?\d{2}$/.test(String(extendedRaw))
    const extendedEnd = hasZone
      ? new Date(extendedRaw)
      : new Date(`${String(extendedRaw).replace(' ', 'T')}+05:30`)
    if (!Number.isFinite(extendedEnd.getTime())) return fromDuration
    // Complete Time Reset end is authoritative (may be earlier than start+duration).
    if (assessment?.result?.complete_time_reset) return extendedEnd
    if (!fromDuration) return extendedEnd
    return extendedEnd.getTime() > fromDuration.getTime() ? extendedEnd : fromDuration
  }, [
    assessment?.result?.extended_end_at,
    assessment?.extendedEndAt,
    assessment?.extended_end_at,
    assessment?.result?.complete_time_reset,
    effectiveTotalDurationSeconds,
    scheduledStartAt,
  ])
  const waitingForScheduledStart = Boolean(
    scheduledStartAt && timerNow < scheduledStartAt.getTime()
  )
  const lobbyStartsInSeconds = waitingForScheduledStart
    ? Math.max(1, Math.ceil((scheduledStartAt.getTime() - timerNow) / 1000))
    : 0
  const lobbyReadyCountdown = formatCountdown(lobbyStartsInSeconds)
  const lobbyStartLabel = !hasAgreed
    ? (waitingForScheduledStart ? 'Tick the box to be ready' : 'Tick the box to start')
    : waitingForScheduledStart ? `Ready, starts in ${lobbyReadyCountdown}` : 'Start Proctored Exam'
  const lobbyGuidance = !hasAgreed
    ? (waitingForScheduledStart
      ? `Lobby open. Starts in ${lobbyReadyCountdown}. Step 1: tick the box below.`
      : 'The exam has started and your time is running. Tick the box, then press Start.')
    : waitingForScheduledStart
      ? `You are ready. The button opens at ${scheduledStartLabel}.`
      : 'Press Start. The exam opens in fullscreen.'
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
  const remainingDurationSeconds = (hasStarted || isAssessmentLive) && effectiveTotalDurationSeconds
    ? Math.max(0, Math.floor(((scheduledEndAt?.getTime() || fallbackEndAt || timerNow) - timerNow) / 1000))
    : effectiveTotalDurationSeconds
  const shouldShowRemainingTime = Boolean((hasStarted || isAssessmentLive) && effectiveTotalDurationSeconds)
  const durationDisplay = shouldShowRemainingTime
    ? formatCountdown(remainingDurationSeconds)
    : assessment?.totalDuration || '-'
  const isTimeLimitCritical = shouldShowRemainingTime && remainingDurationSeconds <= 300
  const activeSequenceDurationSeconds = isSplitProctoredFlow
    ? activeSection === 'mcq'
      ? mcqSequenceDurationSeconds + (mcqExtensionMinutes * 60)
      : descriptiveSequenceDurationSeconds + (descriptiveExtensionMinutes * 60)
    : 0
  const shouldShowSequenceTimer = Boolean(hasStarted && isSplitProctoredFlow && activeSequenceStartedAt && activeSequenceDurationSeconds > 0)
  const activeSequenceRemainingSeconds = shouldShowSequenceTimer
    ? Math.max(0, activeSequenceDurationSeconds - Math.floor((timerNow - activeSequenceStartedAt) / 1000))
    : activeSequenceDurationSeconds
  const isSectionTimeExpired = shouldShowSequenceTimer && activeSequenceRemainingSeconds === 0
  const isMcqLocked = isSubmitting || isMcqSubmitted || isAssessmentSubmitted || (shouldShowRemainingTime && remainingDurationSeconds === 0) || (activeSection === 'mcq' && isSectionTimeExpired)
  const isDescriptiveLocked = isSubmitting || isDescriptiveSubmitted || isAssessmentSubmitted || (shouldShowRemainingTime && remainingDurationSeconds === 0) || (activeSection === 'descriptive' && isSectionTimeExpired)
  const activeSequenceTimeDisplay = activeSequenceDurationSeconds > 0 ? formatCountdown(activeSequenceRemainingSeconds) : '-'
  const isSequenceTimeCritical = shouldShowSequenceTimer && activeSequenceRemainingSeconds <= 300
  const sequenceTransitionRemainingSeconds = sequenceTransitionModal
    ? Math.max(0, 5 - Math.floor((timerNow - sequenceTransitionModal.startedAt) / 1000))
    : 0
  const headerChips = [{ label: 'Type', value: assessment?.examType || '-', tone: 'type' }, {
    label: shouldShowRemainingTime ? 'Total time remaining' : 'Total duration',
    value: durationDisplay, tone: 'duration', isCritical: isTimeLimitCritical,
  }, ...(displayedExtensionMinutes > 0
    ? [{ label: 'Extended', value: `+${displayedExtensionMinutes} mins`, tone: 'extended' }]
    : [])]
  const sideNavMetaItems = [
    { label: 'Type', value: assessment?.examType || '-', tone: 'type' },
    {
      label: isSplitProctoredFlow ? activeSequenceLabel + ' time remaining' : shouldShowRemainingTime ? 'Time Remaining' : 'Duration',
      value: isSplitProctoredFlow ? activeSequenceTimeDisplay : durationDisplay,
      tone: 'duration',
      isCritical: shouldShowSequenceTimer ? isSequenceTimeCritical : isTimeLimitCritical,
    },
    ...(displayedExtensionMinutes > 0
      ? [{ label: 'Extended', value: `+${displayedExtensionMinutes} mins`, tone: 'extended' }]
      : []),
  ]
  const detailItems = [
    { label: 'Total Marks', value: assessment?.totalMarks ?? '-', icon: Award },
    { label: 'Questions', value: assessment?.questionCount ?? setup.questionCount ?? questionRows.length, icon: Hash },
    { label: 'Total Duration', value: formatCountdown(totalDurationSeconds), icon: Timer },
    ...(shouldShowRemainingTime ? [{ label: 'Remaining Time', value: durationDisplay, icon: Timer }] : []),
    { label: 'Start Date', value: formatDisplayDate(assessment?.startDate), icon: CalendarDays },
    { label: 'Start Time', value: scheduledStartLabel, icon: Clock3 },
    { label: 'End Date', value: formatDisplayDate(assessment?.endDate), icon: CalendarDays },
    ...splitSequenceSections.map((section, index) => ({
      label: 'Sequence ' + (index + 1) + ': ' + (section === 'mcq' ? 'MCQ' : 'Descriptive'),
      value: formatCountdown(section === 'mcq' ? mcqSequenceDurationSeconds : descriptiveSequenceDurationSeconds), icon: Timer,
    })),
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
        const keys = getDescriptiveAnswerKeys(question, group.key, index)
        const complete = keys.every(key => hasAnswerContent(descriptiveAnswers[key]))
        if (!complete) unattemptedQuestions.push(`${group.key} ${index + 1}`)
      }))
    }
  }

  const submitModalCopy = submitModal?.isFinal
    ? {
        title: 'Submit Assessment?',
        message: `You are about to submit the complete proctored assessment for ${assessment?.name || 'this assessment'}. Once confirmed, this assessment will be marked as completed.`,
        success: `${assessment?.name || 'Assessment'} has been completed successfully.`,
      questions: questionRows.length,
      marks: assessment?.totalMarks ?? (mcqTotalMarks + descriptiveTotalMarks),
      answered: null,
    }
    : submitModal?.section === 'descriptive'
      ? {
        title: 'Submit Descriptive Assessment?',
        message: `You are about to submit the descriptive section for ${assessment?.name || 'this proctored assessment'}. After confirmation, descriptive responses will be locked and the next section will open.`,
        success: 'Descriptive section submitted successfully.',
        questions: descriptiveQuestions.length,
        marks: descriptiveTotalMarks,
        answered: null,
      }
      : {
        title: 'Submit MCQ Assessment?',
        message: `You are about to submit the MCQ section for ${assessment?.name || 'this proctored assessment'}. After confirmation, MCQ answers will be locked and the next section will open.`,
        success: 'MCQ section submitted successfully.',
        questions: mcqQuestions.length,
        marks: mcqTotalMarks,
        answered: `${attendedMcqCount} / ${mcqQuestions.length} answered`,
      }

  const showProctorViolation = (reason, details) => {
    let nextPhase = 'warning'
    let nextMessage = `Warning ${proctorViolation.count + 1}: ${reason}.`
    let nextRemaining = 0
    let shouldAutoSubmit = false

    setProctorViolation((current) => {
      const nextCount = Number(current.count || 0) + 1
      if (nextCount === 1) {
        nextPhase = 'warning'
        nextMessage = `Security warning (${nextCount}/4): ${reason}.`
        appendStudentViolationLog(assessment, resolveExamStudentId(assessment), `${reason}${details ? ` | ${details}` : ''}`)
        return {
          ...current,
          count: nextCount,
          phase: nextPhase,
          message: nextMessage,
          endsAt: 0,
          showFullscreenLock: true,
        }
      }

      if (nextCount === 2) {
        nextPhase = 'penalty'
        nextRemaining = PROCTOR_PENALTY_SECONDS
        nextMessage = `Violation ${nextCount}/4: Penalty applied. Pause for ${nextRemaining} seconds.`
        appendStudentViolationLog(assessment, resolveExamStudentId(assessment), `Penalty ${nextRemaining}s applied: ${reason}${details ? ` | ${details}` : ''}`)
        return {
          ...current,
          count: nextCount,
          phase: nextPhase,
          message: nextMessage,
          endsAt: serverNowMs() + (nextRemaining * 1000),
          showFullscreenLock: true,
        }
      }

      if (nextCount === 3) {
        nextPhase = 'lock'
        nextRemaining = PROCTOR_LOCK_SECONDS
        nextMessage = `Violation ${nextCount}/4: Locked for ${nextRemaining} seconds.`
        appendStudentViolationLog(assessment, resolveExamStudentId(assessment), `Lock ${nextRemaining}s applied: ${reason}${details ? ` | ${details}` : ''}`)
        return {
          ...current,
          count: nextCount,
          phase: nextPhase,
          message: nextMessage,
          endsAt: serverNowMs() + (nextRemaining * 1000),
          showFullscreenLock: true,
        }
      }

      nextPhase = 'auto-submitted'
      nextMessage = `Auto-submitted due repeated security violations.`
      shouldAutoSubmit = true
      appendStudentViolationLog(assessment, resolveExamStudentId(assessment), `Exam auto-submitted: ${reason}${details ? ` | ${details}` : ''}`)
      return {
        ...current,
        count: nextCount,
        phase: nextPhase,
        message: nextMessage,
        endsAt: serverNowMs() + 2000,
        showFullscreenLock: true,
      }
    })

    if (shouldAutoSubmit) {
      setIsAutoExitAfterViolation(true)
      finalizeAssessmentSubmission({ submissionStatus: 'Auto Submit' })
    }
  }

  const switchSection = (section) => {
    if (shouldBlockProctoringActions) return
    if (!isSectionAccessibleInSequence(section) || section === activeSection) return
    if (section === 'mcq' && isMcqSubmitted) return
    if (section === 'descriptive' && isDescriptiveSubmitted) return
    setActiveSection(section)
    setActiveQuestionIndex(0)
    if (section === 'descriptive' && descriptiveGroups.length) {
      setActiveDescriptiveGroupKey(descriptiveGroups[0].key)
      setDescriptiveQuestionIndex(0)
    }
    if (hasStarted && isSplitProctoredFlow) {
      setActiveSequenceStartedAt(serverNowMs())
    }
  }

  const setMcqStatus = (question, index, status) => {
    if (shouldBlockProctoringActions) return
    const key = getMcqQuestionKey(question, index)
    setMcqQuestionStatuses((current) => ({
      ...current,
      [key]: status,
    }))
  }

  const selectMcqOption = (question, index, optionIndex) => {
    if (!mcqAllowsAnswerInput) return
    if (invigilatorLockInProgressRef.current || isExamActionLocked || isMcqLocked) return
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
    if (isExamActionLocked || shouldBlockProctoringActions) return
    if (!currentQuestions.length) return
    if (!currentQuestion) {
      setActiveQuestionIndex(0)
      return
    }
    const key = getMcqQuestionKey(currentQuestion, activeQuestionIndex)
    const status = mcqQuestionStatuses[key]
    if (mcqAllowsAnswerInput && !isMcqLocked && !shouldBlockProctoringActions && (!status || status === 'viewed' || status === 'not-viewed')) {
      setMcqStatus(currentQuestion, activeQuestionIndex, 'try-later')
    }
    if (activeQuestionIndex >= currentQuestions.length - 1 && canContinueToDescriptive) {
      switchSection('descriptive')
      return
    }
    setActiveQuestionIndex((current) => Math.min(currentQuestions.length - 1, current + 1))
  }

  const updateDescriptiveAnswer = (key, value) => {
    if (invigilatorLockInProgressRef.current) return
    if (isDescriptiveLocked || shouldBlockProctoringActions) return
    const owner = descriptiveGroups.flatMap(group => group.questions.map((question, index) => ({ question, groupKey: group.key, index })))
      .find(item => getDescriptiveAnswerKeys(item.question, item.groupKey, item.index).includes(key))
    if (owner) setDescriptiveQuestionStatuses(current => ({ ...current, [getDescriptiveNavigationKey(owner.groupKey, owner.index)]: 'viewed' }))
    setDescriptiveAnswers((current) => ({
      ...current,
      [key]: value,
    }))
  }

  const startExam = async () => {
    if (startInFlightRef.current) return
    startInFlightRef.current = true
    try {
      if (isStarting || waitingForScheduledStart || (!isDirectResume && !hasAgreed)) return
      const requiresFullscreen = requiresExamFullscreen()
      const restriction = isRestrictedProctorEnvironment()
      if (restriction) {
        setEnvironmentRestrictionType(detectMultiMonitorSetup() ? 'displays' : 'verification')
        setEnvironmentRestrictionMessage(restriction)
        setShowEnvironmentRestriction(true)
        setFullscreenError('')
        return
      }
      environmentDialogRef.current?.close()
      setShowEnvironmentRestriction(false)
      setEnvironmentRestrictionMessage('')

      setProctorViolation({
        count: 0,
        phase: 'idle',
        message: '',
        endsAt: 0,
        showFullscreenLock: false,
      })
      setFullscreenError('')
      setExamPause({
        active: false,
        message: '',
        requiresFullscreen: false,
      })
      try {
        if (window.history && window.history.pushState) {
          window.history.pushState({ proctor: 'locked' }, '', window.location.href)
        }
        if (requiresFullscreen && !isMobileOrTabletDevice() && window.screen?.orientation?.lock) {
          window.screen.orientation.lock('landscape').catch(() => {})
        }
        if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
          await requestExamFullscreen()
        } else if (requiresFullscreen && !document.documentElement.requestFullscreen) {
          setFullscreenError('Fullscreen is required. Open this exam in a browser that supports fullscreen on your device.')
          return
        }
      } catch {
        if (requiresFullscreen) {
          setFullscreenError('Fullscreen is required. Open this exam in a browser that supports fullscreen on your device.')
          return
        }
      }

      if (requiresFullscreen && !document.fullscreenElement) {
        setFullscreenError('Please enter fullscreen mode to start the proctored exam.')
        return
      }

      setIsStarting(true)
      try {
        const resumeLockAt = readExamControlsState(getAssessmentId(assessment))[resolveExamStudentId(assessment)]?.invigilatorLock?.lockedAt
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
          if (document.fullscreenElement && document.exitFullscreen) {
            document.exitFullscreen().catch(() => {})
          }
          if (result.response?.data) {
            setAssessment((current) => mergeAssessmentExamPayload(current, result.response.data))
          }
          const nextTime = result.response?.data?.startTime || ''
          setFullscreenError(nextTime
            ? `The start time has changed to ${nextTime}.`
            : 'The start time has changed.')
          return
        }
        const response = result.response
        if (response?.data) {
          const nextAssessment = mergeAssessmentExamPayload(assessment, {
            ...response.data,
            resumeDirectly: false,
            id: response.data.id || assessment?.id,
            assessmentId: response.data.assessmentId || assessment?.assessmentId,
          })
          writeExamSessionAssessment(ONLINE_PROCTORED_EXAM_STORAGE_KEY, nextAssessment)
          setAssessment(nextAssessment)

          // Restore or clear answers from server on Resume & Extend.
          const resultMeta = response.data?.result && typeof response.data.result === 'object'
            ? response.data.result
            : {}
          if (isDirectResume) {
            const serverConfirmedUnlock = Boolean(resultMeta.invigilator_lock_cleared
              || resultMeta.resume_unlocked_at || resultMeta.invigilator_lock?.active === false)
            const serverStillLocked = resultMeta.invigilator_lock?.active === true
              || (!serverConfirmedUnlock && ['violation', 'locked'].includes(String(response.data.studentStatus || response.data.attempt?.status || resultMeta.overall_status || '').toLowerCase()))
            if (serverStillLocked) {
              setInvigilatorLockNotice({ title: 'Exam Locked', message: 'Contact invigilator to continue.' })
              return
            }
            writeExamControlsState(nextAssessment, resolveExamStudentId(nextAssessment), (current) => {
              // A lock recorded while the resume request was in flight must survive.
              if (current.invigilatorLock?.lockedAt !== resumeLockAt) return current
              return {
                ...current,
                invigilatorLock: { ...(current.invigilatorLock || {}), active: false },
                accessRequest: { ...(current.accessRequest || {}), active: false },
                pendingViolation: null,
                serverLockObserved: false,
                resumeUnlockedAt: resultMeta.resume_unlocked_at || new Date().toISOString(),
                questionPressWarningCount: 0,
                overallStatus: 'In Progress',
              }
            })
            invigilatorLockInProgressRef.current = false
            setInvigilatorLockNotice(null)
          }
          const serverMaps = extractServerAnswerMaps(response.data?.attempt || response.data)
          // One-shot clear: only while answers_cleared is true and this clear event is new.
          const clearedAt = String(resultMeta.answers_cleared_at || resultMeta.resume_unlocked_at || '')
          const clearedMs = Date.parse(clearedAt) || 0
          const handledMs = Date.parse(answersClearedHandledAtRef.current || '') || 0
          const answersCleared = Boolean(resultMeta.answers_cleared)
            && (!handledMs || (clearedMs > 0 && clearedMs > handledMs) || (!clearedMs && !answersClearedHandledAtRef.current))
          if (answersCleared) {
            answersClearedHandledAtRef.current = clearedAt || new Date().toISOString()
            setAnswers({})
            setDescriptiveAnswers({})
            setDescriptiveQuestionStatuses({})
            setMcqQuestionStatuses({})
            writeStoredAttempt(assessment, {
              ...(readStoredAttempt(assessment) || {}),
              answers: {},
              descriptiveAnswers: {},
              mcqQuestionStatuses: {},
            })
          } else if (hasAnyAnswers(serverMaps.mcq, serverMaps.descriptive)) {
            const localMaps = {
              mcq: answers || {},
              descriptive: descriptiveAnswers || {},
              statuses: mcqQuestionStatuses || {},
            }
            const nextMcq = { ...serverMaps.mcq, ...localMaps.mcq }
            const nextDesc = { ...serverMaps.descriptive, ...localMaps.descriptive }
            const nextStatuses = { ...serverMaps.statuses, ...localMaps.statuses }
            setAnswers(nextMcq)
            setDescriptiveAnswers(nextDesc)
            setMcqQuestionStatuses(nextStatuses)
            writeStoredAttempt(assessment, {
              ...(readStoredAttempt(assessment) || {}),
              answers: nextMcq,
              descriptiveAnswers: nextDesc,
              mcqQuestionStatuses: nextStatuses,
            })
          }
        }
      } catch (error) {
        if (!examMountedRef.current) return
        setFullscreenError(error?.message || 'Unable to start this assessment right now.')
        return
      } finally {
        if (examMountedRef.current) setIsStarting(false)
      }

      await requestExamKeyboardLock()
      setIsFullscreenMode(Boolean(document.fullscreenElement))
      setExamPause({
        active: false,
        message: '',
        requiresFullscreen: false,
      })
      const startedAt = serverNowMs()
      setExamStartedAt(startedAt)
      setActiveSequenceStartedAt(isSplitProctoredFlow ? startedAt : null)
      setTimerNow(startedAt)
      setHasStarted(true)
      setIsInstructionsOpen(!isDirectResume)
      writeStudentExamSession(assessment, startedAt)
      if (isSplitProctoredFlow) {
        const section = isDirectResume && isSplitSectionCompleted(firstSplitSection)
          ? splitSequenceSecond : firstSplitSection
        setActiveSection(section)
        if (section !== activeSection) {
          setActiveQuestionIndex(0)
          setDescriptiveQuestionIndex(0)
          setActiveDescriptiveGroupKey(descriptiveGroups[0]?.key || '')
        }
      } else if (isDirectResume && ((activeSection === 'mcq' && isMcqSubmitted) || (activeSection === 'descriptive' && isDescriptiveSubmitted))) {
        setActiveSection(hasMcqSection && !isMcqSubmitted ? 'mcq' : 'descriptive')
      }
    } finally {
      startInFlightRef.current = false
    }
  }

  useEffect(() => {
    if (!isDirectResume || resumeStartedRef.current) return
    resumeStartedRef.current = true
    startExam()
      .catch((error) => setFullscreenError(error?.message || 'Unable to resume this assessment.'))
      .finally(() => setIsResuming(false))
  }, [isDirectResume, startExam])

  const handleStartExamPointerDown = () => {
    startPointerIntentRef.current = true
  }

  const handleStartExamClick = (event) => {
    if (isKeyboardGeneratedClick(event) || !startPointerIntentRef.current) {
      blockExamKeyboardEvent(event)
      return
    }

    startPointerIntentRef.current = false
    if (!hasAgreed) { promptForAgreement(); return }
    startExam()
  }

  const openSubmitModal = (section) => {
    if (invigilatorLockInProgressRef.current || isExamActionLocked) return
    if (Object.keys(answerImageUploads).length) return
    if (section === 'final') {
      setSubmitModal({ section: 'final', isFinal: true, phase: 'confirm' })
      return
    }

    const isFinal = section === 'mcq' ? !hasPendingDescriptive : !hasPendingMcq
    setSubmitModal({ section, isFinal, phase: 'confirm' })
  }

  const closeSubmitModal = () => {
    if (submitModal?.phase === 'success') return
    setSubmitModal(null)
  }

  const confirmSubmit = async () => {
    if (invigilatorLockInProgressRef.current || isExamActionLocked) return
    if (shouldBlockProctoringActions || isSectionTimeExpired || sectionSubmitPendingRef.current || serverSubmitStartedRef.current) return
    const modal = submitModal
    const isFinalSubmit = modal?.section === 'final' || Boolean(modal?.isFinal)
    sectionSubmitPendingRef.current = true
    setIsSubmitting(true)
    try {
      if (isFinalSubmit) {
        if (!await finalizeAssessmentSubmission()) return
      } else {
        await draftSaveBusyRef.current
        await submitNewUiAssessment(getStudentAuthToken(), {
          assessment_id: getAssessmentId(assessment),
          answers: { ...answers },
          descriptive_answers: { ...descriptiveAnswers },
          mcq_statuses: { ...mcqQuestionStatuses },
          finalize: false,
        })
        if (modal?.section === 'mcq') setIsMcqSubmitted(true)
        if (modal?.section === 'descriptive') setIsDescriptiveSubmitted(true)
      }
      setSubmissionError('')
      setSubmitModal({ ...modal, isFinal: isFinalSubmit, phase: 'success' })
    } catch (error) {
      setSubmissionError(error?.message || 'Unable to save assessment answers. Please retry.')
    } finally {
      sectionSubmitPendingRef.current = false
      setIsSubmitting(false)
    }
  }

  const draftAssessmentId = getAssessmentId(assessment)
  draftSnapshotRef.current = {
    assessmentId: draftAssessmentId, answers, descriptiveAnswers, mcqQuestionStatuses,
    canSave: hasStarted && !isAssessmentSubmitted && !isExamActionLocked && !(shouldShowRemainingTime && remainingDurationSeconds <= 0),
  }

  /** Serialize full snapshots; partial-answer merge semantics are not confirmed.
   * @returns {Promise<boolean>} Whether the draft save completed successfully.
   */
  const persistDraftAnswers = useCallback(() => {
    if (draftSaveBusyRef.current) return draftSaveBusyRef.current
    const save = async () => {
      try {
        while (examMountedRef.current && draftSnapshotRef.current?.canSave && !serverSubmitStartedRef.current
          && !sectionSubmitPendingRef.current && !invigilatorLockInProgressRef.current) {
          const snapshot = draftSnapshotRef.current
          const token = getStudentAuthToken()
          if (!token || !snapshot.assessmentId) return false
          const signature = JSON.stringify([snapshot.assessmentId, snapshot.answers, snapshot.descriptiveAnswers])
          if (signature === savedDraftSignatureRef.current) return true
          await submitNewUiAssessment(token, {
            assessment_id: snapshot.assessmentId,
            answers: { ...snapshot.answers },
            descriptive_answers: { ...snapshot.descriptiveAnswers },
            mcq_statuses: { ...snapshot.mcqQuestionStatuses },
            finalize: false,
          })
          savedDraftSignatureRef.current = signature
          draftRecoveryRef.current = { attempts: 0, eligible: false }
          if (examMountedRef.current) setDraftSaveError('')
          // Read the latest snapshot again so edits during this request are not dropped.
        }
        return true
      } catch (error) {
        const status = Number(error?.status)
        draftRecoveryRef.current.eligible = status === 408 || status === 429 || (status >= 500 && status < 600)
          || (!status && /timed out|unable to reach|failed to fetch|network/i.test(error?.message || ''))
        if (examMountedRef.current) setDraftSaveError(error?.message || 'Answers could not be saved. Please retry.')
        return false
      }
    }
    const pending = save()
    draftSaveBusyRef.current = pending
    pending.finally(() => {
      if (draftSaveBusyRef.current === pending) draftSaveBusyRef.current = null
    })
    return pending
  }, [])

  const queueDraftSave = useCallback(() => {
    if (draftSaveTimerRef.current) window.clearTimeout(draftSaveTimerRef.current)
    draftSaveTimerRef.current = window.setTimeout(() => {
      draftSaveTimerRef.current = null
      persistDraftAnswers()
    }, 1200)
  }, [persistDraftAnswers])

  useEffect(() => {
    const retry = () => { void persistDraftAnswers() }
    window.addEventListener('online', retry)
    return () => window.removeEventListener('online', retry)
  }, [persistDraftAnswers])

  // Recover an unsaved snapshot without waiting for another answer change or poll.
  useEffect(() => {
    if (!draftSaveError) return undefined
    const timer = window.setInterval(() => {
      const recovery = draftRecoveryRef.current
      if (!examMountedRef.current || !recovery.eligible || recovery.attempts >= 5
        || draftSaveBusyRef.current || !draftSnapshotRef.current?.canSave
        || serverSubmitStartedRef.current || sectionSubmitPendingRef.current
        || invigilatorLockInProgressRef.current || navigator.onLine === false) return
      recovery.attempts += 1
      void persistDraftAnswers()
    }, 5000 + Math.floor(Math.random() * 3001))
    return () => window.clearInterval(timer)
  }, [draftSaveError, persistDraftAnswers])

  const canAutoSubmit = (key) => {
    const now = serverNowMs()
    if (autoSubmitRetryRef.current.key !== key) {
      autoSubmitRetryRef.current = { key, attempts: 0, at: now + Math.floor(Math.random() * 20001) }
    }
    const retry = autoSubmitRetryRef.current
    if (now < retry.at || retry.attempts >= 6 || serverSubmitStartedRef.current) return false
    retry.attempts += 1
    return true
  }

  const scheduleAutoSubmitRetry = () => {
    const retry = autoSubmitRetryRef.current
    retry.at = serverNowMs() + Math.min(60000, 2000 * (2 ** Math.max(0, retry.attempts - 1))) + Math.floor(Math.random() * 2001)
    if (retry.attempts >= 6) setSubmissionError('Automatic submission could not be confirmed. Please retry submission or contact your invigilator.')
  }

  const finalizeAssessmentSubmission = async (options = {}) => {
    if (invigilatorLockInProgressRef.current) return false
    const { navigateAway = false, submissionStatus = 'Manual Submit' } = options
    if (serverSubmitStartedRef.current) return false
    if (!serverSubmitStartedRef.current) {
      serverSubmitStartedRef.current = true
      setIsSubmitting(true)
      if (draftSaveTimerRef.current) window.clearTimeout(draftSaveTimerRef.current)
      await draftSaveBusyRef.current
      const answerSnapshot = { ...answers }
      const descriptiveSnapshot = { ...descriptiveAnswers }
      const statusSnapshot = { ...mcqQuestionStatuses }
      try {
        await submitNewUiAssessment(getStudentAuthToken(), {
          assessment_id: getAssessmentId(assessment),
          answers: answerSnapshot,
          descriptive_answers: descriptiveSnapshot,
          mcq_statuses: statusSnapshot,
          finalize: true,
        })
      } catch (error) {
        serverSubmitStartedRef.current = false
        setSubmissionError(error?.message || 'Unable to save assessment submission. Please retry.')
        setIsSubmitting(false)
        return false
      }
    }

    setSubmissionError('')
    setIsSubmitting(false)
    setIsAssessmentSubmitted(true)
    if (hasMcqSection) setIsMcqSubmitted(true)
    if (hasDescriptiveSection) setIsDescriptiveSubmitted(true)
    setProctorViolation((current) => ({
      ...current,
      phase: 'idle',
      message: '',
      endsAt: 0,
      showFullscreenLock: false,
    }))
    setIsAutoExitAfterViolation(false)
    setExamPause({
      active: false,
      message: '',
      requiresFullscreen: false,
    })
    if (document.fullscreenElement && document.exitFullscreen) {
      isIntentionalFullscreenExitRef.current = true
      document.exitFullscreen().catch(() => {})
    }
    releaseExamKeyboardLock()
    setIsFullscreenMode(false)
    writeStudentSubmissionStatus(assessment, submissionStatus)
    persistCompletedAssessment()
    setSubmitModal((current) => (current?.phase === 'success' ? current : null))
    setIsExitModalOpen(false)

    if (navigateAway) leaveExamSurface()
    return true
  }

  const persistCompletedAssessment = () => {
    if (!assessment) return
    const completedAssessment = {
      ...assessment,
      status: 'completed',
      completedAt: new Date().toISOString(),
    }

    writeExamSessionAssessment(ONLINE_PROCTORED_EXAM_STORAGE_KEY, completedAssessment)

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

  /** Retry observed events through the existing non-final submission contract.
   * proctoring_logs contains only observed actions; a log-only request never changes lock/count fields.
   */
  const syncPendingViolation = async () => {
    const session = proctorSessionRef.current
    const currentAssessment = session.assessment
    const assessmentId = getAssessmentId(currentAssessment)
    const studentId = resolveExamStudentId(currentAssessment)
    const state = readExamControlsState(assessmentId)[studentId] || {}
    const pending = state.pendingViolation
    const events = state.pendingProctorEvents || []
    if ((!pending && !events.length) || violationSyncInProgressRef.current || session.isAssessmentSubmitted) return
    violationSyncInProgressRef.current = true
    const sentIds = new Set(events.map(event => event.id))
    try {
      const token = getStudentAuthToken()
      if (!token) throw new Error('Session unavailable')
      const payload = pending || {
        assessment_id: assessmentId,
        finalize: false,
        answers: session.answers || {},
        descriptive_answers: session.descriptiveAnswers || {},
        mcq_statuses: session.mcqQuestionStatuses || {},
      }
      await submitNewUiAssessment(token, {
        ...payload,
        proctoring: {
          ...payload.proctoring,
          proctoring_logs: [...(payload.proctoring?.proctoring_logs || []), ...events],
        },
      })
      writeExamControlsState(currentAssessment, studentId, (current) => ({
        ...current,
        pendingViolation: pending && current.pendingViolation?.proctoring?.invigilator_lock?.lockedAt === pending.proctoring.invigilator_lock.lockedAt
          ? null : current.pendingViolation,
        pendingProctorEvents: (current.pendingProctorEvents || []).filter(event => !sentIds.has(event.id)),
      }))
    } catch {
      if (pending) setInvigilatorLockNotice({ title: 'Exam Locked', message: 'Unable to sync the violation. Reconnect to the internet. Retrying automatically; contact invigilator to continue.' })
      // Keep log-only events queued for the existing online/interval retry.
    } finally {
      violationSyncInProgressRef.current = false
    }
  }

  /** Lock mobile/tablet exams on observed attempts; retain desktop attempt logging.
   * @param {string} reason Observed action, never an inferred application or screenshot.
   * @param {string} details Shortcut/event evidence; no clipboard or answer contents.
   * @param {boolean} relatedToLock Allow a specific signal immediately following a lock.
   * @param {boolean} logOnly Record a warning without locking a mobile/tablet exam.
   */
  const recordObservedAttempt = (reason, details = '', relatedToLock = false, logOnly = false) => {
    const session = proctorSessionRef.current
    if (!session.assessment || !session.hasStarted || session.isAssessmentSubmitted || isIntentionalFullscreenExitRef.current) return
    if (invigilatorLockInProgressRef.current && !relatedToLock) return
    if (isMobileOrTabletDevice() && !relatedToLock && !logOnly) {
      lockExamHandlerRef.current(`${reason}${details ? ` | ${details}` : ''}`)
      return
    }
    const now = Date.now()
    const assessmentId = getAssessmentId(session.assessment)
    const studentId = resolveExamStudentId(session.assessment)
    if (!assessmentId || !studentId) return
    const eventKey = `${assessmentId}:${studentId}:${reason.split(' | ')[0]}`
    if (now - (observedAttemptTimesRef.current.get(eventKey) || 0) < PROCTOR_VIOLATION_COOLDOWN_MS) return
    observedAttemptTimesRef.current.set(eventKey, now)
    const current = readExamControlsState(assessmentId)[studentId] || {}
    const event = {
      id: `${studentId}-attempt-${now}-${(current.pendingProctorEvents || []).length}`,
      time: formatCompactTime(new Date(now)),
      at: new Date(now).toISOString(),
      action: 'Proctoring attempt',
      remarks: `${reason}${details ? ` | ${details}` : ''}`,
      faculty: 'System',
    }
    writeExamControlsState(session.assessment, studentId, {
      logs: [event, ...(current.logs || [])],
      pendingProctorEvents: [...(current.pendingProctorEvents || []), event],
    })
    void syncPendingViolation()
  }
  recordAttemptHandlerRef.current = recordObservedAttempt

  /** Count question-area context-menu attempts per student/assessment until faculty resume.
   * The existing non-final proctoring API records warnings and handles the third-attempt lock.
   */
  questionPressHandlerRef.current = () => {
    const session = proctorSessionRef.current
    if (!session.assessment || !session.hasStarted || session.isAssessmentSubmitted ||
      invigilatorLockInProgressRef.current || isIntentionalFullscreenExitRef.current) return
    const assessmentId = getAssessmentId(session.assessment)
    const studentId = resolveExamStudentId(session.assessment)
    if (!assessmentId || !studentId) return
    const key = assessmentId + ':' + studentId
    const current = readExamControlsState(assessmentId)[studentId] || {}
    if (current.invigilatorLock?.active) return
    const fallback = questionPressCounterRef.current.key === key ? questionPressCounterRef.current.count : 0
    const count = Math.min(3, Math.max(0, Number(current.questionPressWarningCount ?? fallback) || 0) + 1)
    questionPressCounterRef.current = { key, count }
    writeExamControlsState(session.assessment, studentId, { questionPressWarningCount: count })
    if (count >= 3) {
      setNavigationWarningSequence(0)
      setQuestionPressWarning(0)
      lockExamHandlerRef.current('Question-area long press/right-click: third attempt (3 of 3)')
      return
    }
    setQuestionPressWarning(count)
    setNavigationWarningSequence(value => value + 1)
    recordObservedAttempt('Question-area long press/right-click warning ' + count + ' of 3',
      'Context menu blocked. The third attempt requires faculty Resume & Extend.', false, true)
  }

  const lockExamForInvigilator = (reason = 'Browser fullscreen exited') => {
    const { assessment, hasStarted, isAssessmentSubmitted, answers, descriptiveAnswers, mcqQuestionStatuses } = proctorSessionRef.current
    if (!assessment || !hasStarted || isAssessmentSubmitted) return
    if (invigilatorLockInProgressRef.current) {
      const lock = readExamControlsState(getAssessmentId(assessment))[resolveExamStudentId(assessment)]?.invigilatorLock
      const fullscreenExitObserved = /^(?:Browser )?fullscreen exited$/i.test(reason)
      const addsFullscreenEvidence = fullscreenExitObserved && !/fullscreen exited/i.test(lock?.reason || '')
      const addsShortcutEvidence = /^(Screenshot|Tab-switch|Application-switch) shortcut attempted/.test(reason)
        && lock?.reason !== reason
      if ((addsFullscreenEvidence || addsShortcutEvidence)
        && Date.now() - Date.parse(lock?.lockedAt || '') < 1500) {
        recordAttemptHandlerRef.current(fullscreenExitObserved ? 'Fullscreen exited' : reason,
          'Observed immediately after exam lock; original lock reason retained.', true)
      }
      return
    }
    if (isIntentionalFullscreenExitRef.current) return

    invigilatorLockInProgressRef.current = true
    if (fullscreenRestoreTimerRef.current) {
      window.clearTimeout(fullscreenRestoreTimerRef.current)
      fullscreenRestoreTimerRef.current = null
    }
    releaseExamKeyboardLock()

    const assessmentId = getAssessmentId(assessment)
    const studentId = resolveExamStudentId(assessment)
    try {
      window.localStorage.setItem(CURRENT_STUDENT_STORAGE_KEY, studentId)
    } catch {
      // ignore
    }
    const controlsState = readExamControlsState(assessmentId)
    const currentState = controlsState[studentId] || {}
    const previousExitCount = Number(
      currentState.fullscreenViolationTotal
      ?? currentState.fullscreenExitCount
      ?? currentState.invigilatorLock?.exitCount
      ?? 0,
    )
    const nextExitCount = previousExitCount + 1
    const nowIso = new Date().toISOString()
    const timeLabel = formatCompactTime(new Date())

    setInvigilatorLockNotice({
      title: 'Exam Locked',
      message: 'Contact invigilator to continue.',
    })
    setExamPause({
      active: true,
      message: 'Contact invigilator to continue.',
      requiresFullscreen: false,
    })
    writeExamControlsState(assessment, studentId, {
      fullscreenExitCount: nextExitCount,
      fullscreenViolationTotal: nextExitCount,
      resumeUnlockedAt: '',
      accessRequest: null,
      invigilatorLock: {
        active: true,
        lockedAt: nowIso,
        reason,
        exitCount: nextExitCount,
      },
      overallStatus: 'Violation',
      logs: [{
        id: `${studentId}-fullscreen-lock-${Date.now()}`,
        time: timeLabel,
        action: 'Exam Locked',
        remarks: `${reason} | Resume & Extend required from Exam Controls.`,
        faculty: 'System',
      }, ...(currentState.logs || [])],
    })

    if (assessmentId) {
      const pendingViolation = {
        assessment_id: assessmentId,
        finalize: false,
        answers: answers || {},
        descriptive_answers: descriptiveAnswers || {},
        mcq_statuses: mcqQuestionStatuses || {},
        proctoring: {
          overall_status: 'Violation',
          invigilator_lock: {
            active: true,
            lockedAt: nowIso,
            reason,
            exitCount: nextExitCount,
          },
          access_requested: false,
          access_request: { active: false },
          proctoring_logs: [{
            time: timeLabel,
            at: nowIso,
            action: 'Violation',
            remarks: `${reason} | Resume & Extend required from Exam Controls.`,
            faculty: 'System',
          }],
          fullscreenViolationTotal: nextExitCount,
          fullscreenExitCount: nextExitCount,
        },
      }
      writeExamControlsState(assessment, studentId, { pendingViolation, serverLockObserved: false })
      void syncPendingViolation()
    }
  }
  lockExamHandlerRef.current = lockExamForInvigilator

  useEffect(() => {
    if (!assessment || isResuming) return undefined
    const retry = () => { void syncPendingViolation() }
    retry()
    const timer = window.setInterval(retry, 5000)
    window.addEventListener('online', retry)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('online', retry)
    }
  }, [assessment?.id, assessment?.assessmentId, isResuming])

  const leaveExamSurface = useCallback(() => {
    setAccessRequestStatus('idle')
    isIntentionalFullscreenExitRef.current = true
    if (fullscreenRestoreTimerRef.current) {
      window.clearTimeout(fullscreenRestoreTimerRef.current)
      fullscreenRestoreTimerRef.current = null
    }
    setInvigilatorLockNotice(null)
    setExamPause({
      active: false,
      message: '',
      requiresFullscreen: false,
    })
    setIsExitModalOpen(false)
    releaseExamKeyboardLock()
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {})
    }
    setIsFullscreenMode(false)
    try {
      window.sessionStorage.removeItem(ONLINE_PROCTORED_EXAM_STORAGE_KEY)
    } catch {
      // Best-effort cleanup so the exam route does not remount this lock screen.
    }
    onExit?.(APP_PAGES.MY_ASSESSMENT)
  }, [onExit])

  useEffect(() => {
    if (accessRequestStatus !== 'sent') return undefined
    const timeoutId = window.setTimeout(leaveExamSurface, 2000)
    return () => window.clearTimeout(timeoutId)
  }, [accessRequestStatus, leaveExamSurface])

  const requestExit = () => {
    if (!hasStarted || isAssessmentSubmitted) {
      leaveExamSurface()
      return
    }

    setIsExitModalOpen(true)
  }

  const finishTest = () => {
    if (!hasStarted) {
      leaveExamSurface()
      return
    }

    setIsExitModalOpen(false)
    finalizeAssessmentSubmission({ navigateAway: true })
  }

  const exitAnyway = () => {
    leaveExamSurface()
  }

  const registerViolation = (reason, details = '') => {
    if (!hasStarted || isAssessmentSubmitted) return
    const now = Date.now()
    if (now - violationCooldownRef.current < PROCTOR_VIOLATION_COOLDOWN_MS) return
    violationCooldownRef.current = now
    if (requiresExamFullscreen() && !document.fullscreenElement) {
      setFullscreenError('Fullscreen mode is required to continue.')
    }
    showProctorViolation(reason, details)
  }

  const recordMonitoringEvent = (reason, details = '') => {
    if (!hasStarted || isAssessmentSubmitted) return
    const eventKey = `${reason}:${details}`
    if (lastMonitoringEventRef.current === eventKey) return
    lastMonitoringEventRef.current = eventKey
    appendStudentMonitoringLog(assessment, resolveExamStudentId(assessment), `${reason}${details ? ` | ${details}` : ''}`)
  }

  const openImagePreview = (images, index = 0) => {
    if (isExamActionLocked) return
    if (!Array.isArray(images) || !images.length) return
    setImagePreview({
      images,
      index: Math.min(Math.max(0, index), images.length - 1),
    })
  }

  const closeImagePreview = () => {
    setImagePreview(null)
  }

  /** @param {KeyboardEvent} event @returns {{reason:string,details:string,requiresLock:boolean}|null} */
  const detectViolationShortcut = (event) => {
    const key = String(event.key || '')
    const lowerKey = key.toLowerCase()
    const command = event.ctrlKey || event.metaKey
    let reason = ''
    let requiresLock = false
    if (isScreenshotShortcut(event)) {
      reason = 'Screenshot shortcut attempted'
      requiresLock = true
    } else if (command && key === 'Tab') {
      reason = event.metaKey ? 'Application-switch shortcut attempted' : 'Tab-switch shortcut attempted'
      requiresLock = true
    } else if ((event.altKey || event.metaKey) && key === 'Tab') {
      reason = 'Application-switch shortcut attempted'
    } else if (key === 'F12' || (command && event.shiftKey && ['i', 'j', 'c'].includes(lowerKey))) {
      reason = 'Developer-tools shortcut attempted'
    } else if (command && ['c', 'v', 'x', 'p', 's', 'u', 'r', 'w', 't', 'n'].includes(lowerKey)) {
      reason = ({ c: 'Copy attempted', v: 'Paste attempted', x: 'Cut attempted', p: 'Print shortcut attempted',
        s: 'Save-page shortcut attempted', u: 'View-source shortcut attempted', r: 'Refresh shortcut attempted',
        w: 'Close-tab shortcut attempted', t: 'New-tab shortcut attempted', n: 'New-window shortcut attempted' })[lowerKey]
    } else if (['F1', 'F3', 'F4', 'F5', 'F6', 'F10', 'F11'].includes(key)) {
      reason = key === 'F5' ? 'Refresh shortcut attempted' : 'Restricted function key attempted'
    }
    if (!reason) return null
    const shortcut = [event.ctrlKey && 'Ctrl', event.metaKey && 'Meta', event.altKey && 'Alt',
      event.shiftKey && 'Shift', key.length === 1 ? key.toUpperCase() : key].filter(Boolean).join('+')
    return { reason, details: `Detected shortcut: ${shortcut}. This records the key attempt, not a completed action.`, requiresLock }
  }

  const moveImagePreview = (direction) => {
    setImagePreview((current) => {
      if (!current) return current
      const nextIndex = Math.min(Math.max(0, current.index + direction), current.images.length - 1)
      return { ...current, index: nextIndex }
    })
  }

  const returnToFullscreen = async () => {
    if (!document.documentElement.requestFullscreen || document.fullscreenElement) return
    try {
      if (fullscreenRestoreTimerRef.current) {
        window.clearTimeout(fullscreenRestoreTimerRef.current)
        fullscreenRestoreTimerRef.current = null
      }
      await requestExamFullscreen()
      if (!document.fullscreenElement) {
        setFullscreenError('Fullscreen mode is required to continue the proctored exam.')
        return
      }
      await requestExamKeyboardLock()
      setIsFullscreenMode(true)
      setExamPause({
        active: false,
        message: '',
        requiresFullscreen: false,
      })
      setFullscreenError('')
    } catch {
      setFullscreenError('Fullscreen mode is required for proctored exam.')
    }
  }

  const scheduleFullscreenRestore = () => {
    if (fullscreenRestoreTimerRef.current || !document.documentElement.requestFullscreen || document.fullscreenElement) return
    fullscreenRestoreTimerRef.current = window.setTimeout(() => {
      fullscreenRestoreTimerRef.current = null
      if (!hasStarted || isAssessmentSubmitted || document.fullscreenElement) return
      returnToFullscreen()
    }, 1000)
  }

  const resumePausedExam = async () => {
    if (invigilatorLockInProgressRef.current) return
    if (isFullscreenRequiredForDevice && !document.fullscreenElement) {
      await returnToFullscreen()
      return
    }
    await requestExamKeyboardLock()
    setIsFullscreenMode(Boolean(document.fullscreenElement))
    setExamPause({
      active: false,
      message: '',
      requiresFullscreen: false,
    })
    setFullscreenError('')
  }

  const syncExamControlsState = () => {
    if (!assessment || isAssessmentSubmitted) return
    // Resume must verify displays and reconcile the saved lock with the server first.
    if (isDirectResume && !hasStarted) return
    const assessmentId = getAssessmentId(assessment)
    const controlsState = readExamControlsState(assessmentId)
    const studentState = controlsState[resolveExamStudentId(assessment)] || {}
    const isLocked = Boolean(studentState.invigilatorLock?.active || studentState.pendingViolation)

    if (isLocked) {
      invigilatorLockInProgressRef.current = true
      const message = 'Contact invigilator to continue.'
      if (!invigilatorLockNotice || invigilatorLockNotice.message !== message) {
        setInvigilatorLockNotice({
          title: 'Exam Locked',
          message,
        })
      }
      setExamPause({
        active: true,
        message,
        requiresFullscreen: false,
      })
      setFullscreenError('')
      return
    }

    invigilatorLockInProgressRef.current = false
    setInvigilatorLockNotice(null)
    setExamPause((current) => {
      if (!current.active) return current
      if (!current.message.includes('Contact invigilator to continue')) {
        return current
      }
      return {
        active: false,
        message: '',
        requiresFullscreen: false,
      }
    })
    if (hasStarted) {
      setIsFullscreenMode(Boolean(document.fullscreenElement))
      if (isFullscreenRequiredForDevice && !document.fullscreenElement) {
        scheduleFullscreenRestore()
      }
      requestExamKeyboardLock()
      setFullscreenError('')
    }
  }

  const markDescriptiveTryLater = () => {
    if (isDescriptiveLocked || isExamActionLocked || Object.keys(answerImageUploads).length || !currentDescriptiveKey) return
    setDescriptiveQuestionStatuses(current => ({ ...current, [currentDescriptiveKey]: current[currentDescriptiveKey] === 'try-later' ? 'viewed' : 'try-later' }))
    const next = descriptiveSteps[descriptiveStepIndex + 1]
    if (next && currentDescriptiveStatus !== 'try-later') showDescriptiveSection(next.groupKey, next.index)
  }

  const examNavigationSteps = [
    ...mcqQuestions.map((question, index) => ({ section: 'mcq', index, question })),
    ...descriptiveSteps.map(step => ({ ...step, section: 'descriptive', question: descriptiveGroups.find(group => group.key === step.groupKey)?.questions[step.index] })),
  ]
  const examNavigationIndex = activeSection === 'mcq' ? activeQuestionIndex : mcqQuestions.length + descriptiveStepIndex
  const examQuestionNumber = activeSection === 'mcq' ? currentQuestionDisplayNumber
    : previewQuestionDisplayNumbers[examNavigationSteps[examNavigationIndex]?.question?.id ?? `${visibleDescriptiveGroup?.key}-${questionRows.indexOf(examNavigationSteps[examNavigationIndex]?.question)}`] ?? examNavigationIndex + 1
  const examNavigationLocked = isSubmitting || isExamActionLocked || Object.keys(answerImageUploads).length > 0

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
    if (!isSectionAccessibleInSequence(step.section)) return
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
    if (isDescriptiveLocked || isExamActionLocked || Object.keys(answerImageUploads).length) return
    if (!isSectionAccessibleInSequence('descriptive')) return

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
    document.documentElement.classList.add('assessment-exam-standalone-root')
    document.body.classList.add('assessment-exam-standalone-body')
    if (hasStarted) {
      requestExamFullscreen().then(() => {
        setIsFullscreenMode(Boolean(document.fullscreenElement))
      })
    }

    return () => {
      document.documentElement.classList.remove('assessment-exam-standalone-root')
      document.body.classList.remove('assessment-exam-standalone-body')
    }
  }, [])

  useEffect(() => {
    if (!assessment || isAssessmentSubmitted || isResuming) return undefined

    const sync = () => syncExamControlsState()
    const handleStorage = (event) => {
      if (event.key === `${EXAM_CONTROLS_STATE_KEY}:${getAssessmentId(assessment)}`) {
        sync()
      }
    }
    const handleControlsStateChanged = (event) => {
      if (!event?.detail) {
        sync()
        return
      }
      if (!event.detail.assessmentId || event.detail.assessmentId === getAssessmentId(assessment)) {
        sync()
      }
    }

    sync()
    window.addEventListener('storage', handleStorage)
    window.addEventListener(EXAM_CONTROLS_STATE_CHANGED_EVENT, handleControlsStateChanged)

    return () => {
      window.removeEventListener('storage', handleStorage)
      window.removeEventListener(EXAM_CONTROLS_STATE_CHANGED_EVENT, handleControlsStateChanged)
    }
  }, [assessment, hasStarted, isAssessmentSubmitted, isResuming])

  useEffect(() => {
    const dialog = environmentDialogRef.current
    if (!dialog) return undefined
    if (showEnvironmentRestriction && !hasStarted && !isAssessmentSubmitted) {
      if (!dialog.open) dialog.showModal()
      const previousOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      return () => { document.body.style.overflow = previousOverflow }
    }
    if (dialog.open) dialog.close()
    return undefined
  }, [showEnvironmentRestriction, hasStarted, isAssessmentSubmitted])

  useEffect(() => {
    // Only refresh the restriction message after the student has already
    // clicked Start and been blocked — never gray out / warn on page load.
    if (!showEnvironmentRestriction || hasStarted || isAssessmentSubmitted) return undefined

    const updateEnvironmentRestriction = () => {
      const restriction = isRestrictedProctorEnvironment()
      setEnvironmentRestrictionType(restriction && detectMultiMonitorSetup() ? 'displays' : 'verification')
      setEnvironmentRestrictionMessage(restriction || 'Display setup changed. Select Check again to verify your display and continue.')
    }

    window.addEventListener('resize', updateEnvironmentRestriction)
    window.addEventListener('orientationchange', updateEnvironmentRestriction)
    window.screen?.addEventListener?.('change', updateEnvironmentRestriction)

    return () => {
      window.removeEventListener('resize', updateEnvironmentRestriction)
      window.removeEventListener('orientationchange', updateEnvironmentRestriction)
      window.screen?.removeEventListener?.('change', updateEnvironmentRestriction)
    }
  }, [hasStarted, isAssessmentSubmitted, showEnvironmentRestriction])

  useEffect(() => {
    if (!hasStarted) return
    if (!isAssessmentSubmitted) return

    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {})
    }
  }, [hasStarted, isAssessmentSubmitted])

  useEffect(() => {
    if (!proctorViolation.endsAt || !['penalty', 'lock', 'auto-submitted'].includes(proctorViolation.phase)) return undefined
    if (timerNow < proctorViolation.endsAt) return undefined

    if (proctorViolation.phase === 'auto-submitted') {
      return undefined
    }

    setProctorViolation((current) => (
      current.phase === proctorViolation.phase && current.endsAt === proctorViolation.endsAt
        ? {
          ...current,
          phase: 'idle',
          message: '',
          endsAt: 0,
        }
        : current
    ))
    return undefined
  }, [proctorViolation.endsAt, proctorViolation.phase, timerNow])

  useEffect(() => {
    if (!isProctorViolationActive || proctorViolation.phase !== 'warning') return undefined

    const timeoutId = window.setTimeout(() => {
      setProctorViolation((current) => (
        current.phase === 'warning'
          ? { ...current, phase: 'idle', message: '', endsAt: 0 }
          : current
      ))
    }, 3000)

    return () => window.clearTimeout(timeoutId)
  }, [isProctorViolationActive, proctorViolation.phase, proctorViolation.message])

  useEffect(() => {
    if (!isAutoExitAfterViolation || !isAssessmentSubmitted || proctorViolation.phase !== 'auto-submitted') return undefined

    const timeoutId = window.setTimeout(() => {
      leaveExamSurface()
    }, 1800)

    return () => window.clearTimeout(timeoutId)
  }, [isAutoExitAfterViolation, isAssessmentSubmitted, onExit, proctorViolation.phase])

  useEffect(() => {
    if (!shouldBlockKeyboardForExamPage) return undefined

    // Only editable descriptive answers may receive text input during the exam.
    const isEditableAnswer = (target) => hasStarted
      && activeSection === 'descriptive'
      && descriptiveAllowsAnswerInput
      && !isDescriptiveLocked
      && !isExamActionLocked
      && target instanceof HTMLElement
      && Boolean(target.closest('.descriptive-editor-content[contenteditable="true"]'));
    const handleExamKeyboardEvent = (event) => {
      if (isTemporarilyAllowedShortcut(event)) return
      if (isLocalExamNetworkCheck() && event.key === 'F12') return
      const attempt = hasStarted && !event.repeat
        && (event.type === 'keydown' || (event.type === 'keyup' && isScreenshotShortcut(event)))
        ? detectViolationShortcut(event) : null
      if (attempt) {
        blockExamKeyboardEvent(event)
        if (attempt.requiresLock) lockExamHandlerRef.current(`${attempt.reason} | ${attempt.details}`)
        else recordAttemptHandlerRef.current(attempt.reason, attempt.details)
        return
      }
      if (isEditableAnswer(event.target) && !event.ctrlKey && !event.metaKey && !event.altKey
        && event.key !== 'Escape' && !/^F\d+$/.test(event.key || '')) return
      blockExamKeyboardEvent(event)
      if (event.type === 'keydown' && isKeyboardLockedForExam) {
        requestExamKeyboardLock()
      }
    }
    const handleExamTextFocus = (event) => {
      if (!isTextInputTarget(event.target) || isEditableAnswer(event.target)) return
      blockExamKeyboardEvent(event)
      if (typeof event.target.blur === 'function') {
        event.target.blur()
      }
    }

    if (isKeyboardLockedForExam) {
      requestExamKeyboardLock()
    }
    if (isTextInputTarget(document.activeElement) && !isEditableAnswer(document.activeElement) && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur()
    }
    window.addEventListener('keydown', handleExamKeyboardEvent, true)
    window.addEventListener('keypress', handleExamKeyboardEvent, true)
    window.addEventListener('keyup', handleExamKeyboardEvent, true)
    window.addEventListener('beforeinput', handleExamKeyboardEvent, true)
    window.addEventListener('input', handleExamKeyboardEvent, true)
    window.addEventListener('compositionstart', handleExamKeyboardEvent, true)
    window.addEventListener('compositionupdate', handleExamKeyboardEvent, true)
    window.addEventListener('compositionend', handleExamKeyboardEvent, true)
    window.addEventListener('focusin', handleExamTextFocus, true)
    document.addEventListener('keydown', handleExamKeyboardEvent, true)
    document.addEventListener('keypress', handleExamKeyboardEvent, true)
    document.addEventListener('keyup', handleExamKeyboardEvent, true)
    document.addEventListener('beforeinput', handleExamKeyboardEvent, true)
    document.addEventListener('input', handleExamKeyboardEvent, true)
    document.addEventListener('compositionstart', handleExamKeyboardEvent, true)
    document.addEventListener('compositionupdate', handleExamKeyboardEvent, true)
    document.addEventListener('compositionend', handleExamKeyboardEvent, true)
    document.addEventListener('focusin', handleExamTextFocus, true)

    return () => {
      window.removeEventListener('keydown', handleExamKeyboardEvent, true)
      window.removeEventListener('keypress', handleExamKeyboardEvent, true)
      window.removeEventListener('keyup', handleExamKeyboardEvent, true)
      window.removeEventListener('beforeinput', handleExamKeyboardEvent, true)
      window.removeEventListener('input', handleExamKeyboardEvent, true)
      window.removeEventListener('compositionstart', handleExamKeyboardEvent, true)
      window.removeEventListener('compositionupdate', handleExamKeyboardEvent, true)
      window.removeEventListener('compositionend', handleExamKeyboardEvent, true)
      window.removeEventListener('focusin', handleExamTextFocus, true)
      document.removeEventListener('keydown', handleExamKeyboardEvent, true)
      document.removeEventListener('keypress', handleExamKeyboardEvent, true)
      document.removeEventListener('keyup', handleExamKeyboardEvent, true)
      document.removeEventListener('beforeinput', handleExamKeyboardEvent, true)
      document.removeEventListener('input', handleExamKeyboardEvent, true)
      document.removeEventListener('compositionstart', handleExamKeyboardEvent, true)
      document.removeEventListener('compositionupdate', handleExamKeyboardEvent, true)
      document.removeEventListener('compositionend', handleExamKeyboardEvent, true)
      document.removeEventListener('focusin', handleExamTextFocus, true)
      if (isKeyboardLockedForExam) {
        releaseExamKeyboardLock()
      }
    }
  }, [isKeyboardLockedForExam, shouldBlockKeyboardForExamPage, hasStarted, activeSection, descriptiveAllowsAnswerInput, isDescriptiveLocked, isExamActionLocked])

  useEffect(() => {
    if (!navigationWarningSequence) return undefined
    if (!hasStarted || isAssessmentSubmitted) {
      setNavigationWarningSequence(0)
      return undefined
    }
    const timeoutId = window.setTimeout(() => setNavigationWarningSequence(0), 5000)
    return () => window.clearTimeout(timeoutId)
  }, [navigationWarningSequence, hasStarted, isAssessmentSubmitted])

  useEffect(() => {
    if (!navigationWarningExit) return undefined
    const timeoutId = window.setTimeout(() => {
      setNavigationWarningSequence(current => current === navigationWarningExit.sequence ? 0 : current)
      setNavigationWarningExit(null)
    }, 240)
    return () => window.clearTimeout(timeoutId)
  }, [navigationWarningExit])

  useEffect(() => {
    if (!hasStarted || isAssessmentSubmitted) return undefined
    const requiresFullscreen = requiresExamFullscreen()
    const hasExamFullscreen = () => Boolean(document.fullscreenElement || document.webkitFullscreenElement)
    let hadExamFullscreen = hasExamFullscreen()
    const pauseExam = (message, requiresFullscreenRestore = false) => {
      setExamPause((current) => (
        current.active
          && current.message === message
          && current.requiresFullscreen === requiresFullscreenRestore
          ? current
          : {
            active: true,
            message,
            requiresFullscreen: requiresFullscreenRestore,
          }
      ))
    }
    const resumeExam = () => {
      if (invigilatorLockInProgressRef.current) return
      setExamPause((current) => (
        current.active
          ? {
            active: false,
            message: '',
            requiresFullscreen: false,
          }
          : current
      ))
    }

    const handleVisibilityChange = () => {
      if (TEMP_ALLOW_SCREENSHOT_AND_TAB_SWITCH) {
        setIsFullscreenMode(Boolean(document.fullscreenElement))
        return
      }
      setIsFullscreenMode(Boolean(document.fullscreenElement))
      if (requiresFullscreen && !document.fullscreenElement) {
        recordMonitoringEvent('Fullscreen interrupted', 'Page visibility changed while fullscreen was inactive')
        lockExamForInvigilator('Fullscreen exited')
        return
      }
      if (document.hidden) {
        lockExamHandlerRef.current('Exam page hidden: tab switched, window minimized, or screen locked')
        return
      }
      resumeExam()
    }
    const handleBlur = () => {
      if (TEMP_ALLOW_SCREENSHOT_AND_TAB_SWITCH) {
        setIsFullscreenMode(Boolean(document.fullscreenElement))
        return
      }
      if (isLocalExamNetworkCheck()) return
      setIsFullscreenMode(Boolean(document.fullscreenElement))
      if (requiresFullscreen && !document.fullscreenElement) {
        recordMonitoringEvent('Fullscreen interrupted', 'Window lost focus while fullscreen was inactive')
        lockExamForInvigilator('Fullscreen exited')
        return
      }
      lockExamHandlerRef.current('Exam window lost focus - exact action unknown')
    }
    const handleFocus = () => {
      if (TEMP_ALLOW_SCREENSHOT_AND_TAB_SWITCH) {
        setIsFullscreenMode(Boolean(document.fullscreenElement))
        return
      }
      setIsFullscreenMode(Boolean(document.fullscreenElement))
      if (requiresFullscreen && !document.fullscreenElement) return
      if (browserClosePromptRef.current) {
        browserClosePromptRef.current = false
        pauseExam('Exam paused. Resume when you are ready to continue.')
        return
      }
      resumeExam()
    }
    const handleFullscreenChange = () => {
      if (TEMP_ALLOW_SCREENSHOT_AND_TAB_SWITCH) {
        setIsFullscreenMode(Boolean(document.fullscreenElement))
        return
      }
      const isFullscreen = hasExamFullscreen()
      const exitedFullscreen = hadExamFullscreen && !isFullscreen
      hadExamFullscreen = isFullscreen
      setIsFullscreenMode(isFullscreen)
      if ((requiresFullscreen || exitedFullscreen) && !isFullscreen) {
        if (isIntentionalFullscreenExitRef.current) {
          isIntentionalFullscreenExitRef.current = false
          return
        }
        recordMonitoringEvent('Fullscreen interrupted', 'Browser fullscreen exited')
        lockExamForInvigilator('Browser fullscreen exited')
        return
      }
      if (isFullscreen) {
        isIntentionalFullscreenExitRef.current = false
        requestExamKeyboardLock()
      }
      resumeExam()
    }
    const handleCopy = (event) => {
      event.preventDefault()
      event.stopPropagation()
      recordAttemptHandlerRef.current('Copy attempted', 'Browser event detected and blocked.')
    }
    const handleCut = (event) => {
      event.preventDefault()
      event.stopPropagation()
      recordAttemptHandlerRef.current('Cut attempted', 'Browser event detected and blocked.')
    }
    const handlePaste = (event) => {
      event.preventDefault()
      event.stopPropagation()
      recordAttemptHandlerRef.current('Paste attempted', 'Browser event detected and blocked.')
    }
    /** Only layout padding/gaps and navigation are exempt; question descendants stay protected.
     * @param {EventTarget | null} eventTarget
     * @returns {boolean}
     */
    const isWarningOnlyTarget = (eventTarget) => {
      const target = eventTarget instanceof Element ? eventTarget : eventTarget?.parentElement
      if (!target?.closest('#student-exam-workspace')) return false
      return Boolean(target.closest('.online-practice-header, .exam-navigation, .exam-controls-footer, .exam-navigation-press-warning') ||
        target.matches('#student-exam-workspace, .online-practice-workspace, .online-practice-exam-layout, .online-practice-exam-main, .exam-section-bar'))
    }
    let warningPressTimer = null
    let warningPress = null
    const cancelWarningPress = () => {
      window.clearTimeout(warningPressTimer)
      warningPressTimer = null
      warningPress = null
    }
    /** @param {PointerEvent} event Show feedback promptly without warning on taps or scrolling. */
    const handleWarningPointerDown = (event) => {
      cancelWarningPress()
      if (!event.isPrimary || !isWarningOnlyTarget(event.target)) return
      if (event.target instanceof Element && event.target.closest('.exam-navigation-press-warning')) return
      if (event.button === 2) {
        setQuestionPressWarning(0)
        setNavigationWarningSequence(current => current + 1)
        return
      }
      if (event.button !== 0) return
      warningPress = { id: event.pointerId, x: event.clientX, y: event.clientY }
      warningPressTimer = window.setTimeout(() => {
        setQuestionPressWarning(0)
        setNavigationWarningSequence(current => current + 1)
        cancelWarningPress()
      }, 350)
    }
    /** @param {PointerEvent} event Cancel a pending hold when the user scrolls or drags. */
    const handleWarningPointerMove = (event) => {
      if (warningPress && event.pointerId === warningPress.id &&
        Math.hypot(event.clientX - warningPress.x, event.clientY - warningPress.y) > 10) {
        cancelWarningPress()
      }
    }
    const handleContextMenu = (event) => {
      event.preventDefault()
      event.stopPropagation()
      cancelWarningPress()
      if (isWarningOnlyTarget(event.target)) {
        setQuestionPressWarning(0)
        setNavigationWarningSequence(current => current + 1)
        return
      }
      const target = event.target instanceof Element ? event.target : event.target?.parentElement
      if (target?.closest('#student-exam-workspace .online-practice-question-card')) {
        questionPressHandlerRef.current()
        return
      }
      recordAttemptHandlerRef.current('Right-click/context menu attempted', 'Browser event detected and blocked.')
    }
    /** @param {TouchEvent} event Browser-visible multi-touch, not proof of a screenshot. */
    const handleRestrictedTouch = (event) => {
      if (TEMP_ALLOW_SCREENSHOT_AND_TAB_SWITCH) return
      if (!isMobileOrTabletDevice() || event.touches.length < 3) return
      if (event.cancelable) event.preventDefault()
      event.stopPropagation()
      recordAttemptHandlerRef.current('Restricted multi-touch gesture', `${event.touches.length} simultaneous touches detected. Screenshot capture is not confirmed.`)
    }
    const handleDragStart = (event) => {
      event.preventDefault()
      event.stopPropagation()
    }
    const handleSelectStart = (event) => {
      const target = event.target instanceof HTMLElement ? event.target : event.target?.parentElement
      if (target?.closest('.descriptive-editor-content[contenteditable="true"]')) return
      event.preventDefault()
      event.stopPropagation()
    }
    const handleDrop = (event) => {
      event.preventDefault()
      event.stopPropagation()
    }
    const handleTopEdgePointer = (event) => {
      if (event.target instanceof Element && event.target.closest('.exam-navigation-press-warning')) return
      if (TEMP_ALLOW_SCREENSHOT_AND_TAB_SWITCH) return
      if (typeof event.clientY !== 'number' || event.clientY > PROCTOR_TOP_EDGE_GUARD_PX) return
      event.preventDefault()
      event.stopPropagation()
      if (typeof event.stopImmediatePropagation === 'function') {
        event.stopImmediatePropagation()
      }
      pauseExam('Exam paused. Move away from browser controls and resume when ready.')
      recordMonitoringEvent('Browser control area reached', 'Pointer moved to the top screen edge')
    }
    const handleVisibilityAndHistory = () => {
      if (!hasStarted || isAssessmentSubmitted) return
      if (window.history && window.history.pushState) {
        window.history.pushState({ proctor: 'locked' }, '', window.location.href)
      }
    }
    const handlePopState = () => {
      lockExamHandlerRef.current('Browser back or forward navigation attempted')
      handleVisibilityAndHistory()
    }
    const handleFullscreenError = () => {
      if (TEMP_ALLOW_SCREENSHOT_AND_TAB_SWITCH) {
        setIsFullscreenMode(Boolean(document.fullscreenElement))
        return
      }
      if (requiresFullscreen) {
        recordMonitoringEvent('Fullscreen restore failed', 'Browser reported a fullscreen error')
        lockExamForInvigilator('Fullscreen restore failed')
      }
    }

    const handleBeforeUnload = (event) => {
      if (!hasStarted || isAssessmentSubmitted) return
      if (isIntentionalFullscreenExitRef.current) return
      browserClosePromptRef.current = true
      lockExamHandlerRef.current('Exam close or refresh attempted')
      event.preventDefault()
      event.returnValue = ''
    }
    const handlePageHide = () => {
      setIsFullscreenMode(Boolean(document.fullscreenElement))
      lockExamHandlerRef.current('Exam page left or hidden')
    }
    let multipleDisplaysReported = false
    const handleDisplayChange = () => {
      if (detectMultiMonitorSetup()) {
        if (!multipleDisplaysReported && invigilatorLockInProgressRef.current) {
          recordAttemptHandlerRef.current('Multiple displays detected', 'An additional display was detected while the exam was already locked.', true)
        }
        multipleDisplaysReported = true
        lockExamHandlerRef.current('Multiple displays detected')
      } else {
        multipleDisplaysReported = false
      }
    }
    const handleResize = () => {
      handleDisplayChange()
      setIsFullscreenMode(Boolean(document.fullscreenElement))
      if (!TEMP_ALLOW_SCREENSHOT_AND_TAB_SWITCH && requiresFullscreen && !document.fullscreenElement) {
        recordMonitoringEvent('Fullscreen interrupted', 'Window resized while fullscreen was inactive')
        lockExamForInvigilator('Fullscreen exited')
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange, true)
    window.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('blur', handleBlur)
    window.addEventListener('focus', handleFocus)
    document.addEventListener('fullscreenchange', handleFullscreenChange, true)
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange, true)
    document.addEventListener('fullscreenerror', handleFullscreenError, true)
    window.addEventListener('fullscreenchange', handleFullscreenChange)
    window.addEventListener('contextmenu', handleContextMenu)
    window.addEventListener('pointerdown', handleWarningPointerDown, true)
    window.addEventListener('pointermove', handleWarningPointerMove, true)
    window.addEventListener('pointerup', cancelWarningPress, true)
    window.addEventListener('pointercancel', cancelWarningPress, true)
    window.addEventListener('scroll', cancelWarningPress, true)
    window.addEventListener('touchstart', handleRestrictedTouch, { capture: true, passive: false })
    window.addEventListener('touchmove', handleRestrictedTouch, { capture: true, passive: false })
    window.addEventListener('copy', handleCopy)
    window.addEventListener('cut', handleCut)
    window.addEventListener('paste', handlePaste)
    window.addEventListener('dragstart', handleDragStart)
    window.addEventListener('selectstart', handleSelectStart)
    window.addEventListener('drop', handleDrop)
    window.addEventListener('pointermove', handleTopEdgePointer, true)
    window.addEventListener('mousemove', handleTopEdgePointer, true)
    document.addEventListener('pointermove', handleTopEdgePointer, true)
    document.addEventListener('mousemove', handleTopEdgePointer, true)
    window.addEventListener('fullscreenerror', handleFullscreenError)
    window.addEventListener('popstate', handlePopState)
    window.addEventListener('beforeunload', handleBeforeUnload)
    window.addEventListener('pagehide', handlePageHide)
    window.addEventListener('resize', handleResize)
    window.screen?.addEventListener?.('change', handleDisplayChange)
    const displayCheckTimer = window.setInterval(handleDisplayChange, 1000)
    handleDisplayChange()
    window.history && window.history.pushState && window.history.pushState({ proctor: 'locked' }, '', window.location.href)

    return () => {
      if (fullscreenRestoreTimerRef.current) {
        window.clearTimeout(fullscreenRestoreTimerRef.current)
        fullscreenRestoreTimerRef.current = null
      }
      releaseExamKeyboardLock()
      document.removeEventListener('visibilitychange', handleVisibilityChange, true)
      window.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('blur', handleBlur)
      window.removeEventListener('focus', handleFocus)
      document.removeEventListener('fullscreenchange', handleFullscreenChange, true)
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange, true)
      document.removeEventListener('fullscreenerror', handleFullscreenError, true)
      window.removeEventListener('fullscreenchange', handleFullscreenChange)
      window.removeEventListener('contextmenu', handleContextMenu)
      cancelWarningPress()
      window.removeEventListener('pointerdown', handleWarningPointerDown, true)
      window.removeEventListener('pointermove', handleWarningPointerMove, true)
      window.removeEventListener('pointerup', cancelWarningPress, true)
      window.removeEventListener('pointercancel', cancelWarningPress, true)
      window.removeEventListener('scroll', cancelWarningPress, true)
      window.removeEventListener('touchstart', handleRestrictedTouch, true)
      window.removeEventListener('touchmove', handleRestrictedTouch, true)
      window.removeEventListener('copy', handleCopy)
      window.removeEventListener('cut', handleCut)
      window.removeEventListener('paste', handlePaste)
      window.removeEventListener('dragstart', handleDragStart)
      window.removeEventListener('selectstart', handleSelectStart)
      window.removeEventListener('drop', handleDrop)
      window.removeEventListener('pointermove', handleTopEdgePointer, true)
      window.removeEventListener('mousemove', handleTopEdgePointer, true)
      document.removeEventListener('pointermove', handleTopEdgePointer, true)
      document.removeEventListener('mousemove', handleTopEdgePointer, true)
      window.removeEventListener('fullscreenerror', handleFullscreenError)
      window.removeEventListener('popstate', handlePopState)
      window.removeEventListener('beforeunload', handleBeforeUnload)
      window.removeEventListener('pagehide', handlePageHide)
      window.removeEventListener('resize', handleResize)
      window.screen?.removeEventListener?.('change', handleDisplayChange)
      window.clearInterval(displayCheckTimer)
    }
  }, [hasStarted, isAssessmentSubmitted])

  useEffect(() => {
    if (!hasStarted || isAssessmentSubmitted) return undefined
    queueDraftSave()
    return () => {
      if (draftSaveTimerRef.current) {
        window.clearTimeout(draftSaveTimerRef.current)
        draftSaveTimerRef.current = null
      }
    }
  }, [answers, descriptiveAnswers, hasStarted, isAssessmentSubmitted, queueDraftSave])

  useEffect(() => {
    if (!assessment) return
    writeStoredAttempt(assessment, {
      hasStarted,
      examStartedAt,
      activeSequenceStartedAt,
      sequenceTransitionModal,
      activeSection,
      descriptiveView,
      activeDescriptiveGroupKey,
      descriptiveQuestionIndex,
      descriptiveQuestionStatuses,
      activeQuestionIndex,
      answers,
      mcqQuestionStatuses,
      descriptiveAnswers,
      isMcqSubmitted,
      isDescriptiveSubmitted,
      isAssessmentSubmitted,
      appliedResetVersion,
    })
  }, [
    descriptiveView,
    activeDescriptiveGroupKey,
    descriptiveQuestionIndex,
    descriptiveQuestionStatuses,
    activeQuestionIndex,
    activeSection,
    activeSequenceStartedAt,
    sequenceTransitionModal,
    answers,
    appliedResetVersion,
    assessment,
    descriptiveAnswers,
    examStartedAt,
    hasStarted,
    isAssessmentSubmitted,
    isDescriptiveSubmitted,
    isMcqSubmitted,
    mcqQuestionStatuses,
  ])

  useEffect(() => {
    if (!assessment || !hasStarted) return undefined

    const writeHeartbeat = () => {
      writeStudentExamHeartbeat(assessment, resolveExamStudentId(assessment), {
        isSubmitted: isAssessmentSubmitted,
        isPaused: examPause.active,
        fullscreenActive: Boolean(document.fullscreenElement),
        pageVisible: !document.hidden,
        windowFocused: document.hasFocus(),
        activeSection,
        activeQuestionIndex,
      })
    }

    writeHeartbeat()
    if (isAssessmentSubmitted) return undefined

    const intervalId = window.setInterval(writeHeartbeat, EXAM_HEARTBEAT_INTERVAL_MS)
    return () => window.clearInterval(intervalId)
  }, [
    activeQuestionIndex,
    activeSection,
    assessment,
    examPause.active,
    hasStarted,
    isAssessmentSubmitted,
  ])

  useEffect(() => {
    const applyReset = () => {
      const reset = readStudentExamReset(assessment)
      const storedAttempt = readStoredAttempt(assessment) || {}
      if (!reset?.version || storedAttempt.appliedResetVersion === reset.version) return

      setHasStarted(false)
      setExamStartedAt(null)
      setActiveSequenceStartedAt(null)
      setActiveQuestionIndex(0)
      setSubmitModal(null)
      setIsExitModalOpen(false)
      setIsTimeLimitModalOpen(false)
      setSequenceAutoNotice('')
      setSequenceTransitionModal(null)
      setIsMcqSubmitted(false)
      setIsDescriptiveSubmitted(false)
      setIsAssessmentSubmitted(false)
      serverSubmitStartedRef.current = false
      savedDraftSignatureRef.current = null
      autoSubmitRetryRef.current = { key: '', attempts: 0, at: 0 }
      setSubmissionError('')

      if (reset.mode === 'clear') {
        positionRestoredRef.current = false
        setDescriptiveView('single')
        setAppliedResetVersion(reset.version)
        setActiveSection('mcq')
        setActiveDescriptiveGroupKey('')
        setAnswers({})
        setMcqQuestionStatuses({})
        setDescriptiveAnswers({})
          setDescriptiveQuestionStatuses({})
        writeStoredAttempt(assessment, { appliedResetVersion: reset.version })
        return
      }

      positionRestoredRef.current = false
      setActiveQuestionIndex(Number(storedAttempt.activeQuestionIndex || 0))
      setDescriptiveView(storedAttempt.descriptiveView === 'all' ? 'all' : 'single')
      setActiveSection(storedAttempt.activeSection || 'mcq')
      setActiveDescriptiveGroupKey(storedAttempt.activeDescriptiveGroupKey || '')
      setDescriptiveQuestionIndex(storedAttempt.descriptiveQuestionIndex || 0)
      setDescriptiveQuestionStatuses(storedAttempt.descriptiveQuestionStatuses || {})
      setAnswers(storedAttempt.answers || {})
      setMcqQuestionStatuses(storedAttempt.mcqQuestionStatuses || {})
      setDescriptiveAnswers(storedAttempt.descriptiveAnswers || {})
      setAppliedResetVersion(reset.version)
      writeStoredAttempt(assessment, {
        ...storedAttempt,
        hasStarted: false,
        examStartedAt: null,
        activeSequenceStartedAt: null,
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

  // Poll faculty extend/resume so live timer and resume unlock update without refresh.
  useEffect(() => {
    if (!assessment || !hasStarted || isAssessmentSubmitted) return undefined
    const assessmentId = getAssessmentId(assessment)
    const token = getStudentAuthToken()
    if (!assessmentId || !token) return undefined

    let cancelled = false
    let inFlight = false
    let pollTab = 'live'
    const syncLiveControls = async () => {
      if (cancelled || inFlight || serverSubmitStartedRef.current) return
      inFlight = true
      try {
        // Live sync needs this exam's card fields only — not the full My Assessments dump.
        const response = await getNewUiAssessments(token, {
          tab: pollTab,
          page: 1,
          limit: 50,
          includeSummary: false,
        })
        const items = Array.isArray(response?.data?.data)
          ? response.data.data
          : (Array.isArray(response?.data) ? response.data : [])
        let match = items.find((item) => (
          String(item?.id || item?.assessmentId || '') === String(assessmentId)
        ))
        if (cancelled || serverSubmitStartedRef.current) return
        if (!match) {
          pollTab = pollTab === 'live' ? 'all' : 'live'
          return
        }
        if (!match || cancelled || serverSubmitStartedRef.current) return

        const nextExtended = match.extendedMinutes ?? match.extended_minutes
        const studentStatus = String(match.studentStatus || match.attempt?.status || '').toLowerCase()
        const resultPayload = match.result && typeof match.result === 'object' ? match.result : {}
        const localControls = readExamControlsState(assessmentId)[resolveExamStudentId(assessment)] || {}
        const serverLocked = Boolean(resultPayload.invigilator_lock?.active)
          || studentStatus === 'violation'
        if (serverLocked) {
          writeExamControlsState(assessment, resolveExamStudentId(assessment), (current) => ({
            ...current,
            serverLockObserved: true,
            invigilatorLock: { ...(current.invigilatorLock || {}), active: true },
            overallStatus: 'Violation',
          }))
        }
        const resumeIsNewer = Date.parse(resultPayload.resume_unlocked_at || '')
          > Date.parse(localControls.invigilatorLock?.lockedAt || '')
        const resumeUnlocked = Boolean(
          !serverLocked && !localControls.pendingViolation
          && (!localControls.invigilatorLock?.active || resumeIsNewer || localControls.serverLockObserved)
          && (resultPayload.resume_unlocked_at
          || resultPayload.invigilator_lock_cleared
          || (
            resultPayload.invigilator_lock
            && resultPayload.invigilator_lock.active === false
            && (Number(resultPayload.extended_minutes) > 0 || resultPayload.last_faculty_action)
          ))
        )

        setAssessment((current) => {
          const ctrActive = Boolean(resultPayload.complete_time_reset)
          const apiExtendedEnd = Object.prototype.hasOwnProperty.call(match, 'extendedEndAt')
            || Object.prototype.hasOwnProperty.call(match, 'extended_end_at')
            ? (match.extendedEndAt ?? match.extended_end_at ?? null)
            : undefined
          const next = mergeAssessmentExamPayload(current, {
            ...match,
            id: assessmentId,
            assessmentId,
            // Prefer API totalDuration (already includes faculty extensions as HH:MM:SS).
            totalDuration: match.totalDuration || current.totalDuration,
            baseTotalDuration: match.baseTotalDuration || current.baseTotalDuration,
            extendedMinutes: nextExtended ?? (ctrActive ? 0 : current.extendedMinutes ?? current.extended_minutes ?? 0),
            // CTR / explicit null must replace a stale Resume & Extend end — never keep current via ||.
            extendedEndAt: (ctrActive || apiExtendedEnd !== undefined)
              ? (apiExtendedEnd ?? match.extendedEndAt ?? match.extended_end_at ?? null)
              : (match.extendedEndAt || match.extended_end_at || current.extendedEndAt),
            extended_end_at: (ctrActive || apiExtendedEnd !== undefined)
              ? (apiExtendedEnd ?? match.extended_end_at ?? match.extendedEndAt ?? null)
              : (match.extended_end_at || match.extendedEndAt || current.extended_end_at),
          })
          writeExamSessionAssessment(ONLINE_PROCTORED_EXAM_STORAGE_KEY, next)
          return next
        })

        if (resumeUnlocked) {
          writeExamControlsState(assessment, resolveExamStudentId(assessment), (current) => ({
            ...current,
            invigilatorLock: { ...(current.invigilatorLock || {}), active: false },
            accessRequest: { ...(current.accessRequest || {}), active: false },
            pendingViolation: null,
            resumeUnlockedAt: resultPayload.resume_unlocked_at || new Date().toISOString(),
            questionPressWarningCount: current.invigilatorLock?.active ||
              (resultPayload.resume_unlocked_at && resultPayload.resume_unlocked_at !== current.resumeUnlockedAt)
              ? 0 : current.questionPressWarningCount,
            overallStatus: 'In Progress',
          }))
          setInvigilatorLockNotice(null)
          setExamPause({
            active: false,
            message: '',
            requiresFullscreen: false,
          })

          // After faculty Resume & Extend, clear once per answers_cleared_at (never on sticky poll).
          const serverMaps = extractServerAnswerMaps(match.attempt || match)
          const clearedAt = String(resultPayload.answers_cleared_at || resultPayload.resume_unlocked_at || '')
          const clearedMs = Date.parse(clearedAt) || 0
          const handledMs = Date.parse(answersClearedHandledAtRef.current || '') || 0
          const answersCleared = Boolean(resultPayload.answers_cleared)
            && (!handledMs || (clearedMs > 0 && clearedMs > handledMs) || (!clearedMs && !answersClearedHandledAtRef.current))
          if (answersCleared) {
            answersClearedHandledAtRef.current = clearedAt || new Date().toISOString()
            setAnswers({})
            setDescriptiveAnswers({})
            setDescriptiveQuestionStatuses({})
            setMcqQuestionStatuses({})
            writeStoredAttempt(assessment, {
              ...(readStoredAttempt(assessment) || {}),
              answers: {},
              descriptiveAnswers: {},
              mcqQuestionStatuses: {},
            })
          } else if (hasAnyAnswers(serverMaps.mcq, serverMaps.descriptive)) {
            setAnswers((current) => (
              Object.keys(current || {}).length ? current : { ...serverMaps.mcq }
            ))
            setDescriptiveAnswers((current) => (
              Object.keys(current || {}).length ? current : { ...serverMaps.descriptive }
            ))
            setMcqQuestionStatuses((current) => (
              Object.keys(current || {}).length ? current : { ...serverMaps.statuses }
            ))
          }
        }


      } catch {
        // Keep the running exam if the poll fails.
      } finally {
        inFlight = false
      }
    }

    let intervalId
    const firstPollId = window.setTimeout(() => {
      void syncLiveControls()
      intervalId = window.setInterval(syncLiveControls, 5000)
    }, Math.floor(Math.random() * 5000))
    return () => {
      cancelled = true
      window.clearTimeout(firstPollId)
      window.clearInterval(intervalId)
    }
  }, [assessment?.id, assessment?.assessmentId, hasStarted, isAssessmentSubmitted])

  useEffect(() => {
    if (!hasStarted || activeSection !== 'mcq' || !currentQuestion) return

    const key = getMcqQuestionKey(currentQuestion, activeQuestionIndex)
    setMcqQuestionStatuses((current) => (
      current[key] ? current : { ...current, [key]: 'viewed' }
    ))
  }, [activeQuestionIndex, activeSection, currentQuestion, hasStarted])

  useEffect(() => {
    if (!hasStarted || !isSplitProctoredFlow || activeSequenceStartedAt || !examStartedAt) return
    // Restore an already-started attempt that predates support for the admin split fields.
    const firstDuration = firstSplitSection === 'mcq'
      ? mcqSequenceDurationSeconds + mcqExtensionMinutes * 60
      : descriptiveSequenceDurationSeconds + descriptiveExtensionMinutes * 60
    const firstCompleted = firstSplitSection === 'mcq' ? isMcqSubmitted : isDescriptiveSubmitted
    setActiveSequenceStartedAt(examStartedAt + (firstCompleted ? firstDuration * 1000 : 0))
  }, [hasStarted, isSplitProctoredFlow, activeSequenceStartedAt, examStartedAt, firstSplitSection,
    mcqSequenceDurationSeconds, descriptiveSequenceDurationSeconds, mcqExtensionMinutes,
    descriptiveExtensionMinutes, isMcqSubmitted, isDescriptiveSubmitted])

  useEffect(() => {
    if (!hasStarted || !isSplitProctoredFlow || submitModal || sequenceTransitionModal) return
    const isFirstSectionCompleted = isSplitSectionCompleted(splitSequenceFirst)

    if (activeSection === splitSequenceSecond && !isFirstSectionCompleted) {
      setActiveSection(splitSequenceFirst)
      setActiveQuestionIndex(0)
      if (splitSequenceFirst === 'descriptive' && descriptiveGroups.length) {
        setActiveDescriptiveGroupKey(descriptiveGroups[0].key)
      }
      return
    }

    if (activeSection === splitSequenceFirst && !isFirstSectionCompleted) return

    if (activeSection === splitSequenceFirst && isFirstSectionCompleted) {
      setActiveSection(splitSequenceSecond)
      setActiveSequenceStartedAt(serverNowMs())
      setActiveQuestionIndex(0)
      if (splitSequenceSecond === 'descriptive' && descriptiveGroups.length) {
        setActiveDescriptiveGroupKey(descriptiveGroups[0].key)
      }
    }
  }, [activeSection, descriptiveGroups, hasStarted, isSplitProctoredFlow, isMcqSubmitted, isDescriptiveSubmitted, splitSequenceFirst, splitSequenceSecond, firstSplitSection, submitModal, sequenceTransitionModal])

  useEffect(() => {
    if (!shouldShowSequenceTimer || activeSequenceRemainingSeconds > 0 || isAssessmentSubmitted
      || sequenceTransitionModal || remainingDurationSeconds <= 0 || sectionSubmitPendingRef.current
      || invigilatorLockInProgressRef.current
      || isSplitSectionCompleted(activeSection)) return

    if (!canAutoSubmit(`section:${activeSection}:${activeSequenceStartedAt}:${activeSequenceDurationSeconds}`)) return

    // Save the first section without finalizing the assessment. Keep expired inputs locked on failure.
    const submitExpiredSection = async () => {
      sectionSubmitPendingRef.current = true
      try {
        if (activeSection === splitSequenceFirst) {
          await draftSaveBusyRef.current
          await submitNewUiAssessment(getStudentAuthToken(), {
            assessment_id: getAssessmentId(assessment),
            answers: { ...answers },
            descriptive_answers: { ...descriptiveAnswers },
            mcq_statuses: { ...mcqQuestionStatuses },
            finalize: false,
          })
          setSubmitModal(null)
          if (activeSection === 'mcq') setIsMcqSubmitted(true)
          else setIsDescriptiveSubmitted(true)
          setSequenceTransitionModal({
            fromLabel: activeSequenceLabel,
            toSection: splitSequenceSecond,
            toLabel: splitSequenceSecond === 'mcq' ? 'MCQ' : 'Descriptive',
            startedAt: activeSequenceStartedAt + activeSequenceDurationSeconds * 1000,
          })
        } else {
          const saved = await finalizeAssessmentSubmission({ submissionStatus: 'Auto Submit' })
          if (saved) setIsTimeLimitModalOpen(true)
          else scheduleAutoSubmitRetry()
        }
      } catch (error) {
        setSubmissionError(error?.message || 'Unable to save the expired section.')
        scheduleAutoSubmitRetry()
      } finally {
        sectionSubmitPendingRef.current = false
      }
    }
    submitExpiredSection()
  }, [activeSection, activeSequenceRemainingSeconds, shouldShowSequenceTimer, isAssessmentSubmitted,
    sequenceTransitionModal, remainingDurationSeconds, timerNow, isMcqSubmitted, isDescriptiveSubmitted])

  useEffect(() => {
    if (!sequenceTransitionModal || sequenceTransitionRemainingSeconds > 0) return

    const nextStartedAt = sequenceTransitionModal.startedAt
    setActiveSection(sequenceTransitionModal.toSection)
    setActiveQuestionIndex(0)
    setActiveSequenceStartedAt(nextStartedAt)
    if (sequenceTransitionModal.toSection === 'descriptive' && descriptiveGroups.length) {
      setActiveDescriptiveGroupKey(descriptiveGroups[0].key)
    }
    setSequenceTransitionModal(null)
  }, [descriptiveGroups, sequenceTransitionModal, sequenceTransitionRemainingSeconds])

  useEffect(() => {
    if (!sequenceAutoNotice) return undefined

    const timeoutId = window.setTimeout(() => {
      setSequenceAutoNotice('')
    }, 2500)

    return () => window.clearTimeout(timeoutId)
  }, [sequenceAutoNotice])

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

      if (isFinalSubmit) {
        leaveExamSurface()
        return
      }

      if (submittedSection === 'mcq') {
        switchSection('descriptive')
        return
      }

      if (submittedSection === 'descriptive') {
        switchSection('mcq')
        return
      }
    }, 2000)

    return () => window.clearTimeout(timeoutId)
  }, [submitModal])

  useEffect(() => {
    if (!shouldShowRemainingTime || remainingDurationSeconds > 0 || isAssessmentSubmitted) return

    if (!hasStarted || sectionSubmitPendingRef.current) return
    if (!canAutoSubmit(`final:${examStartedAt}:${effectiveTotalDurationSeconds}`)) return
    finalizeAssessmentSubmission({ submissionStatus: 'Auto Submit' }).then(saved => {
      if (saved) setIsTimeLimitModalOpen(true)
      else scheduleAutoSubmitRetry()
    })
  }, [hasStarted, isAssessmentSubmitted, remainingDurationSeconds, shouldShowRemainingTime, timerNow])

  useEffect(() => {
    if (!isTimeLimitModalOpen) return undefined

    const timeoutId = window.setTimeout(() => {
      leaveExamSurface()
    }, 2000)

    return () => window.clearTimeout(timeoutId)
  }, [isTimeLimitModalOpen, onExit])

  useEffect(() => {
    if (!imagePreview) return undefined

    const handleKeyDown = (event) => {
      if (isKeyboardLockedForExam) {
        event.preventDefault()
        event.stopPropagation()
        return
      }
      if (event.key === 'Escape') {
        closeImagePreview()
        return
      }
      if (event.key === 'ArrowLeft') moveImagePreview(-1)
      if (event.key === 'ArrowRight') moveImagePreview(1)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [imagePreview, isKeyboardLockedForExam])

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
  }, [hasStarted, isResuming, isCompactExam, questionNavOpen, isInformationOpen, isExamActionLocked])

  if (!assessment) {
    return (
      <main className="online-practice-exam-page is-proctored-exam proctored-exam-theme">
        <section className="online-practice-empty">
          <h1>Assessment not found</h1>
          <p>Please return to My Assessment and start the assessment again.</p>
          <button type="button" onClick={leaveExamSurface}>
            <ArrowLeft size={16} strokeWidth={2.2} />
            Back to My Assessment
          </button>
        </section>
      </main>
    )
  }

  if (!isProctoredFlowAssessment) {
    return (
      <main className="online-practice-exam-page is-proctored-exam proctored-exam-theme">
        <section className="online-practice-empty">
          <h1>Proctored exam only</h1>
          <p>This page is available only for Online Proctored Exam assessments.</p>
          <button type="button" onClick={leaveExamSurface}>
            <ArrowLeft size={16} strokeWidth={2.2} />
            Back to My Assessment
          </button>
        </section>
      </main>
    )
  }

  if (isResuming) {
    return (
      <main className="exam-resume-loading" role="status" aria-label="Resuming assessment" aria-busy="true">
        <span className="exam-resume-loading-spinner">
          <CircularProgress size={44} thickness={4} color="inherit" />
        </span>
      </main>
    )
  }

  const navigationPressWarning = hasStarted && !isAssessmentSubmitted && navigationWarningSequence > 0 ? (
    <div className={'exam-navigation-press-warning' + (navigationWarningExit?.sequence === navigationWarningSequence ? ' is-dismissing-' + navigationWarningExit.direction : '')} role="alert" aria-live="assertive" aria-atomic="true"
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0 || navigationWarningExit?.sequence === navigationWarningSequence) {
          navigationWarningSwipeRef.current = null
          return
        }
        navigationWarningSwipeRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
        event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerUp={(event) => {
        const start = navigationWarningSwipeRef.current
        navigationWarningSwipeRef.current = null
        if (!start || start.id !== event.pointerId) return
        const deltaX = event.clientX - start.x
        const upwardDistance = start.y - event.clientY
        const direction = Math.abs(deltaX) >= 24 && Math.abs(deltaX) > Math.abs(upwardDistance)
          ? (deltaX < 0 ? 'left' : 'right')
          : upwardDistance >= 24 && upwardDistance >= Math.abs(deltaX) ? 'up' : null
        if (direction) setNavigationWarningExit({ sequence: navigationWarningSequence, direction })
      }}
      onPointerCancel={() => { navigationWarningSwipeRef.current = null }}
      onLostPointerCapture={() => { navigationWarningSwipeRef.current = null }}
      onWheel={(event) => {
        if (event.deltaY < 0 && navigationWarningExit?.sequence !== navigationWarningSequence) {
          setNavigationWarningExit({ sequence: navigationWarningSequence, direction: 'up' })
        }
      }}
    >
      <AlertTriangle size={22} aria-hidden="true" />
      <span><strong>{questionPressWarning ? 'Warning ' + questionPressWarning + ' of 3. Long press or right-click is not allowed on questions.' : 'Long press or right-click is not allowed here.'}</strong><br />{questionPressWarning ? (questionPressWarning === 2 ? 'Next attempt will lock the exam.' : 'The third attempt will lock the exam.') : 'No violation recorded.'}</span>
    </div>
  ) : null

  return (
    <main id={hasStarted ? "student-exam-workspace" : undefined}
      className={`online-practice-exam-page student-exam-workspace is-proctored-exam proctored-exam-theme practice-exam-theme ${hasStarted ? 'has-fixed-header' : 'is-before-start'} ${
        shouldBlockProctoringActions ? 'is-proctor-locked' : ''
      } ${isProctorViolationActive ? 'is-proctor-restricted' : ''}`.trim()}
    >
      {!(isCompactExam && questionNavOpen) && navigationPressWarning}
      {isKeyboardLockedForExam ? <div className="online-proctored-top-edge-guard" aria-hidden="true" /> : null}
      {hasStarted ? (
        <header className={`online-practice-header ${headerChips.length ? '' : 'has-no-chips'}`.trim()}>
          {headerLogo ? (
            <img src={headerLogo} alt={`${setup.collegeName || assessment.collegeName || 'College'} logo`} className="online-practice-logo-image" />
          ) : (
            <span className="online-practice-logo-mark" aria-hidden="true">
              <ListChecks size={20} strokeWidth={2.3} />
            </span>
          )}
          <div className="online-practice-header-title">
            <h1>{assessment.assessmentName || 'Proctored Assessment'}</h1>
            <p>{setup.collegeName || assessment.collegeName || 'College not selected'}</p>
            <small>
              {[assessment.examCategory, assessment.assignTo || setup.assignYear, 'Proctored exam']
                .filter(Boolean)
                .join(' / ')}
            </small>
          </div>
          {headerChips.length ? (
            <div className="online-practice-header-chips" aria-label="Assessment configuration summary">
              {headerChips.map((chip) => (
                <span key={chip.tone} className={`is-${chip.tone} ${['type', 'extended'].includes(chip.tone) ? 'exam-header-badge' : ''} ${chip.isCritical ? 'is-critical' : ''}`.trim()}>
                  {chip.tone === 'type' && <LayersOutlined className="exam-header-badge-icon" aria-hidden="true" />}
                  {['duration', 'extended'].includes(chip.tone) && <Clock3 className="exam-header-badge-icon" size={17} aria-hidden="true" />}
                  <em>{chip.label}</em>
                  <strong>{chip.value}</strong>
                </span>
              ))}
            </div>
          ) : null}
          <div className="online-practice-header-actions">
            <span className={`exam-violation-count ${proctorViolation.count > 0 ? 'has-violations' : ''}`} role="status" aria-live="polite" aria-atomic="true">
              <ShieldCheck size={16} aria-hidden="true" />
              <span>Violations: <strong>{proctorViolation.count}</strong></span>
            </span>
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
                  ['End date', assessment.endDate], ['Total Duration', formatCountdown(totalDurationSeconds)],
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
            <button type="button" className="online-practice-theme-btn" onClick={onToggleTheme} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} aria-pressed={theme === 'dark'}>
              <ThemeIcon size={16} strokeWidth={2.2} />
            </button>
            {!isKeyboardLockedForExam ? (
              <button type="button" className="online-practice-exit-btn" onClick={requestExit}>
                Exit
              </button>
            ) : null}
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
              <h1>{assessment.assessmentName || 'Proctored Assessment'}</h1>
              <p>{setup.collegeName || assessment.collegeName || 'College not selected'}</p>
              <small>
                {[assessment.examCategory, assessment.assignTo || setup.assignYear, 'Proctored exam']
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

          <section className="online-proctored-guidelines" aria-label="Important exam guidelines">
            <h2>
              <Info size={16} strokeWidth={2.4} />
              Important Exam Guidelines
            </h2>
            <div className="online-proctored-guideline-grid">
              <span>
                <BatteryCharging size={16} strokeWidth={2.4} />
                <strong>Power:</strong>
                <p>Ensure your device is sufficiently charged before taking the exam.</p>
              </span>
              <span>
                <Ban size={16} strokeWidth={2.4} />
                <strong>Restricted Items:</strong>
                <p>Use of calculators, smartwatches, or unauthorized electronic devices is strictly prohibited.</p>
              </span>
              <span>
                <Wifi size={16} strokeWidth={2.4} />
                <strong>Stable Internet:</strong>
                <p>Maintain a stable internet connection. If disconnected, your answers are saved locally, but you must reconnect to submit.</p>
              </span>
              <span>
                <Hand size={16} strokeWidth={2.4} />
                <strong>Technical Support:</strong>
                <p>If you face any technical issues, raise your hand to alert the physical invigilator immediately.</p>
              </span>
              <span>
                <BellOff size={16} strokeWidth={2.4} />
                <strong>No Interruptions:</strong>
                <p>Disable all notifications and close background applications to prevent accidental tab switches.</p>
              </span>
              <span>
                <CheckCircle2 size={16} strokeWidth={2.4} />
                <strong>Final Submission:</strong>
                <p>Do not close the browser window until you see the final "Submitted Successfully" screen.</p>
              </span>
            </div>
          </section>

          <section className="online-proctored-rules" aria-label="Online testing environment rules">
            <h2>
              <Monitor size={16} strokeWidth={2.4} />
              Online Testing Environment Rules
            </h2>
            <ul>
              <li>To ensure a fair testing environment, the system uses a controlled online exam window.</li>
              <li>Please remain on the exam page at all times until you submit the assessment.</li>
              <li>Desktop and tablet exams require fullscreen mode throughout the assessment. Leaving fullscreen locks the exam. Phone exams are monitored through app and page activity.</li>
              <li>Keyboard input is disabled during the live proctored exam. Use mouse or touch controls only.</li>
              <li>Only one active display is allowed. When the browser detects an additional display, entry is blocked or the active exam is locked for invigilator review.</li>
              <li>Display detection depends on browser support and settings. If detection is unavailable, you can continue, but you must still use only one display.</li>
              <li>Do not close the browser window before final submission.</li>
              <li>On tablets and phones, copy, cut, paste, restricted keyboard shortcuts, and gestures using three or more fingers lock the exam when detected. Long press or right-click on question and answer content gives two warnings; the third attempt locks the exam on all devices. Faculty Resume &amp; Extend resets these warnings. Long press or right-click on the header, sidebar, footer, or empty layout spaces only shows a brief warning on all devices. Staff approval is required to continue. Use one finger to scroll or two fingers to zoom.</li>
            </ul>
          </section>

          <div ref={lobbyFooterRef} className="online-practice-start-footer exam-lobby-footer">
            <p id="exam-lobby-guidance" className={`exam-lobby-guidance ${!hasAgreed && !waitingForScheduledStart ? 'is-urgent' : ''}`}>{lobbyGuidance}</p>
            <span className="exam-lobby-announcement" role="status" aria-live="polite" aria-atomic="true">{hasAgreed ? (waitingForScheduledStart ? 'You are ready. Waiting for the scheduled start.' : 'The exam has started. Press Start.') : (waitingForScheduledStart ? (agreementPrompt ? 'Please tick this box first. The exam starts soon.' : 'Tick the box to be ready.') : 'The exam has started and your time is running. Please tick this box first.')}</span>
            <label ref={agreementRef} className={`online-practice-agree ${agreementPrompt && !hasAgreed ? 'needs-agreement' : ''} ${agreementShake ? 'shake-agreement' : ''}`} onAnimationEnd={() => setAgreementShake(false)}>
              <input
                type="checkbox"
                checked={hasAgreed}
                aria-describedby="exam-lobby-guidance exam-start-agreement-hint" onChange={(event) => updateAgreement(event.target.checked)}
                onKeyDown={blockExamKeyboardEvent}
              />
              <span>I acknowledge and agree to comply with all stated assessment guidelines.</span>
            </label>

            <div className="online-practice-start-action">
            <button
              type="button"
              className="online-practice-start-btn"
              aria-busy={isStarting}
              aria-describedby={!hasAgreed ? 'exam-start-agreement-hint' : undefined}
              disabled={isStarting || (hasAgreed && waitingForScheduledStart)}
              onKeyDown={blockExamKeyboardEvent}
              onKeyUp={blockExamKeyboardEvent}
              onKeyPress={blockExamKeyboardEvent}
              onPointerDown={handleStartExamPointerDown}
              onClick={handleStartExamClick}
            >
              {isStarting ? <span role="status">Starting... Loading your paper...</span> : lobbyStartLabel}
            </button>
            <p id="exam-start-agreement-hint" className="online-practice-start-hint">{!hasAgreed ? (agreementPrompt ? 'Please tick this box first.' : 'Tick the agreement checkbox to enable Start.') : 'Agreement confirmed.'}</p>
            </div>
          </div>
          <dialog ref={environmentDialogRef} className="exam-information-panel exam-readiness-dialog" aria-labelledby="exam-readiness-title" aria-describedby="exam-readiness-message" onCancel={() => setShowEnvironmentRestriction(false)}>
            <button type="button" className="exam-dialog-close" aria-label="Close readiness check" onClick={() => setShowEnvironmentRestriction(false)}><X size={16} /></button>
            <h2 id="exam-readiness-title"><Monitor size={18} />{{ displays: 'Multiple displays detected' }[environmentRestrictionType] || 'Exam readiness check'}</h2>
            <p id="exam-readiness-message" role="alert">{environmentRestrictionMessage}</p>
            <p>Resolve the issue above, then select Check again to continue. Fullscreen is still required.</p>
            {environmentRestrictionType === 'displays' && (
              <>
                <ul className="exam-readiness-steps">
                  <li><strong>Windows:</strong> Press Windows + P and choose PC screen only, or disconnect the extra display.</li>
                  <li><strong>Mac:</strong> Disconnect the external display.</li>
                  <li><strong>Phone or tablet:</strong> Disconnect external displays and stop screen casting.</li>
                </ul>
                <p>The website cannot disable a display automatically. After changing your setup, select Check again.</p>
              </>
            )}
            <div className="exam-dialog-actions">
              <button type="button" onClick={() => setShowEnvironmentRestriction(false)}>Cancel</button>
              <button type="button" className="online-practice-start-btn" disabled={isStarting || waitingForScheduledStart} onClick={() => startExam()}>Check again &amp; continue</button>
            </div>
          </dialog>
          {fullscreenError ? (
            <div className="online-proctored-fullscreen-alert" role="alert">
              <AlertTriangle size={16} strokeWidth={2.4} />
              {fullscreenError}
            </div>
          ) : null}
        </section>
      ) : (
        <section className="online-practice-workspace">
          {submissionError && <div className="online-proctored-fullscreen-alert" role="alert">
            <span>{submissionError}</span>
            <button type="button" onClick={() => {
              autoSubmitRetryRef.current = { key: '', attempts: 0, at: 0 }
              setSubmissionError('')
              if (remainingDurationSeconds > 0 && !isSectionTimeExpired) openSubmitModal('final')
            }}>Retry submission</button>
          </div>}
          {draftSaveError && <div className="online-proctored-fullscreen-alert" role="alert">
            <span>{draftSaveError}</span>
            <button type="button" onClick={() => { void persistDraftAnswers() }}>Retry saving</button>
          </div>}
          <div className="exam-section-bar">
              <div className="exam-monitoring-status" role="status"><ShieldCheck size={16} aria-hidden="true" /><span>{isExamActionLocked ? 'Session restricted' : 'Monitoring active'}</span><span>{isFullscreenMode ? 'Fullscreen active' : 'Fullscreen inactive'}</span></div>
              {!isUnifiedExamView && shouldShowSectionTabs ? (
                <div className="online-practice-tabs" role="tablist" aria-label="Question sections">
                  {hasMcqSection ? (
                    <button
                      type="button"
                      className={`${activeSection === 'mcq' ? 'is-active' : ''} ${isMcqSubmitted ? 'is-completed' : ''}`.trim()}
                      onClick={() => switchSection('mcq')}
                      disabled={isMcqSubmitted || isExamActionLocked}
                    >
                      {mcqSectionTitle} <span className="exam-section-count">{mcqQuestions.length}</span>
                    </button>
                  ) : null}
                  {hasDescriptiveSection ? (
                    <button
                      type="button"
                      className={`${activeSection === 'descriptive' ? 'is-active' : ''} ${isDescriptiveSubmitted ? 'is-completed' : ''}`.trim()}
                      onClick={() => switchSection('descriptive')}
                      disabled={isDescriptiveSubmitted || isExamActionLocked}
                    >
                      {descriptiveGroups.length === 1 ? descriptiveGroups[0].title : 'Descriptive'} <span className="exam-section-count">{descriptiveQuestions.length}</span>
                    </button>
                  ) : null}
                </div>
              ) : isSplitProctoredFlow ? (
                <div className="online-proctored-sequence-note">
                  <ShieldCheck size={15} strokeWidth={2.4} />
                  <strong>{activeSequenceLabel}</strong>
                </div>
              ) : null}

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
                      {renderQuestionImages(question.images, 'is-mcq', openImagePreview, isExamActionLocked)}
                      {!mcqAllowsAnswerInput && <p className="exam-mcq-readonly-note"><Info size={16} aria-hidden="true" /><span>Read only ? write your answers on paper. Options cannot be selected here.</span></p>}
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
                                  {renderQuestionImages(question.images, '', openImagePreview, isExamActionLocked)}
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
                                              <DescriptiveAnswerEditor allowFormatting={false} allowImageUpload={false} allowPaste={false} onBusyChange={handleAnswerImageBusy}
                                                disabled={isDescriptiveLocked || isExamActionLocked}
                                                value={descriptiveAnswers[section.id ?? `${question.id}-section-${index}`] ?? ''}
                                                onChange={(value) => updateDescriptiveAnswer(section.id ?? `${question.id}-section-${index}`, value)}
                                                aria-label="Your answer"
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
                                                  <DescriptiveAnswerEditor allowFormatting={false} allowImageUpload={false} allowPaste={false} onBusyChange={handleAnswerImageBusy}
                                                    disabled={isDescriptiveLocked || isExamActionLocked}
                                                    value={descriptiveAnswers[child.id ?? `${question.id}-child-${index}-${childIndex}`] ?? ''}
                                                    onChange={(value) => updateDescriptiveAnswer(child.id ?? `${question.id}-child-${index}-${childIndex}`, value)}
                                                    aria-label="Your answer"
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
                                      <DescriptiveAnswerEditor allowFormatting={false} allowImageUpload={false} allowPaste={false} onBusyChange={handleAnswerImageBusy}
                                        disabled={isDescriptiveLocked || isExamActionLocked}
                                        value={descriptiveAnswers[question.id ?? `${group.key}-${questionIndex}`] ?? ''}
                                        onChange={(value) => updateDescriptiveAnswer(question.id ?? `${group.key}-${questionIndex}`, value)}
                                        aria-label="Your answer"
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
              {isCompactExam && questionNavOpen && navigationPressWarning}
              {isCompactExam && <header className="exam-dialog-heading"><h2 id="exam-questions-title">Questions</h2><p>Choose a question to return to the exam.</p><button type="button" className="exam-dialog-close" aria-label="Close questions" onClick={() => setQuestionNavOpen(false)}><X size={16} /></button></header>}
            <aside className={`online-practice-side-nav ${isUnifiedExamView ? 'is-combined-navigator' : ''}`} aria-label="Question navigation" onClick={(event) => { if (isCompactExam && event.target.closest(".online-practice-number-nav button, .online-practice-section-nav button")) setQuestionNavOpen(false) }}>
              {Object.keys(answerImageUploads).length > 0 && <p role="status">Reading answer image. Please wait before submitting.</p>}
              {!isUnifiedExamView && <div className="online-proctored-side-meta" aria-label="Proctored assessment summary">
                <span className="online-proctored-side-badge">
                  <Monitor size={14} strokeWidth={2.3} />
                  Proctored Exams
                </span>
                <div className="online-proctored-side-meta-grid">
                  {sideNavMetaItems.map((item) => (
                    <span key={item.tone} className={`is-${item.tone} ${item.isCritical ? 'is-critical' : ''}`.trim()}>
                      <em>{item.label}</em>
                      <strong>{item.value}</strong>
                    </span>
                  ))}
                </div>
              </div>}

              {sequenceAutoNotice ? (
                <div className="online-proctored-sequence-alert" role="status">
                  {sequenceAutoNotice}
                </div>
              ) : null}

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
                              disabled={isMcqLocked || isExamActionLocked}
                            >
                              {previewQuestionDisplayNumbers[question.id ?? `MCQ-${questionRows.indexOf(question)}`] ?? index + 1}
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
                    {['single', 'all'].map(mode => <button type="button" key={mode} aria-pressed={descriptiveView === mode} disabled={isDescriptiveLocked || isExamActionLocked || Object.keys(answerImageUploads).length > 0} onClick={() => { setDescriptiveView(mode); window.requestAnimationFrame(() => document.getElementById(`${getDescriptiveSectionDomId(visibleDescriptiveGroup?.key)}-question-${visibleDescriptiveIndex}`)?.scrollIntoView({ block: 'start', behavior: 'instant' })) }}>{mode === 'single' ? 'Single question' : 'All questions'}</button>)}
                  </div>)}
                  <p className="descriptive-nav-progress">{isUnifiedExamView ? 'Descriptive' : `Question ${descriptiveStepIndex + 1} of ${descriptiveSteps.length}`}{isUnifiedExamView && descriptiveAllowsAnswerInput && <strong>{descriptiveGroups.reduce((sum, group) => sum + group.questions.filter((question, index) => getDescriptiveStatus(question, group.key, index, descriptiveAnswers, descriptiveQuestionStatuses) === 'answered').length, 0)}/{descriptiveSteps.length} answered</strong>}</p>

                  {descriptiveGroups.map(group => (
                    <details className="descriptive-nav-section" key={group.key} open={expandedNavigationSection === `descriptive-${group.key}`}>
                      <summary onClick={event => { event.preventDefault(); setExpandedNavigationSection(current => current === `descriptive-${group.key}` ? null : `descriptive-${group.key}`) }}>{group.title}<span>{group.questions.length}</span></summary>
                      <div className="online-practice-number-nav">
                        {group.questions.map((question, index) => {
                          const status = getDescriptiveStatus(question, group.key, index, descriptiveAnswers, descriptiveQuestionStatuses)
                          const number = previewQuestionDisplayNumbers[question.id ?? `${group.key}-${questionRows.indexOf(question)}`] ?? index + 1
                          return <button type="button" key={question.id ?? index} disabled={isDescriptiveLocked || isExamActionLocked || Object.keys(answerImageUploads).length > 0}
                            className={`is-${status} ${activeSection === 'descriptive' && group.key === visibleDescriptiveGroup?.key && index === visibleDescriptiveIndex ? 'is-active' : ''}`}
                            aria-current={activeSection === 'descriptive' && group.key === visibleDescriptiveGroup?.key && index === visibleDescriptiveIndex ? 'step' : undefined}
                            aria-label={`Question ${number}, ${status.replaceAll('-', ' ')}`}
                            onClick={() => showDescriptiveSection(group.key, index)}>{number}</button>
                        })}
                      </div>
                    </details>
                  ))}
                  {descriptiveAllowsAnswerInput && <div className="online-practice-question-status-legend" aria-label="Descriptive question status counts">
                    {['answered', 'partially-answered', 'try-later', 'not-viewed', 'viewed'].map(status => <span key={status} className={`is-${status}`}>
                      {status === 'answered' ? <Check size={13} aria-hidden="true" /> : status === 'viewed' ? <Eye size={13} aria-hidden="true" /> : status === 'try-later' ? <FlagOutlined className="exam-status-icon" aria-hidden="true" /> : <i aria-hidden="true" />}
                      <span>{({ answered: 'Answered', 'try-later': 'Try Later', 'partially-answered': 'Partial', viewed: 'Viewed', 'not-viewed': 'Not viewed' })[status]}</span>
                      <strong>{descriptiveGroups.reduce((sum, group) => sum + group.questions.filter((question, index) => getDescriptiveStatus(question, group.key, index, descriptiveAnswers, descriptiveQuestionStatuses) === status).length, 0)}</strong>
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
                {activeSection === 'descriptive' && descriptiveAllowsAnswerInput && <button type="button" className={`online-practice-try-later-btn ${currentDescriptiveStatus === 'try-later' ? 'is-active' : ''}`} aria-pressed={currentDescriptiveStatus === 'try-later'} disabled={examNavigationLocked || isDescriptiveLocked} onClick={markDescriptiveTryLater}>Try Later</button>}
                <span className="descriptive-question-position">Question {examQuestionNumber} <small>({examNavigationIndex + 1} of {examNavigationSteps.length})</small></span>
                <span className="online-practice-question-nav-actions">
                  <button type="button" disabled={examNavigationLocked || examNavigationIndex <= 0} onClick={() => goToExamStep(examNavigationIndex - 1)}><ChevronLeft size={16} />Previous</button>
                  <button type="button" disabled={examNavigationLocked || examNavigationIndex >= examNavigationSteps.length - 1} onClick={() => { if (activeSection === 'mcq' && mcqAllowsAnswerInput) goToNextQuestion(); goToExamStep(examNavigationIndex + 1) }}>Next question<ChevronRight size={16} /></button>
                </span>
              </footer>}
              {!isUnifiedExamView && activeSection === 'descriptive' && descriptiveSteps.length > 0 && (
                <footer className="online-practice-question-nav" aria-label="Descriptive question navigation">
                  {descriptiveAllowsAnswerInput && <button type="button" className={`online-practice-try-later-btn ${currentDescriptiveStatus === 'try-later' ? 'is-active' : ''}`}
                    aria-pressed={currentDescriptiveStatus === 'try-later'}
                    disabled={isDescriptiveLocked || isExamActionLocked || Object.keys(answerImageUploads).length > 0}
                    onClick={markDescriptiveTryLater}>Try Later</button>}
                  <span className="descriptive-question-position">Question {examQuestionNumber} <small>({descriptiveStepIndex + 1} of {descriptiveSteps.length})</small></span>
                  <span className="online-practice-question-nav-actions">
                    {[-1, 1].map(direction => (
                      <button type="button" key={direction}
                        disabled={isDescriptiveLocked || isExamActionLocked || Object.keys(answerImageUploads).length > 0 || !descriptiveSteps[descriptiveStepIndex + direction]}
                        onClick={() => { const step = descriptiveSteps[descriptiveStepIndex + direction]; showDescriptiveSection(step.groupKey, step.index) }}>
                        {direction === -1 ? <><ChevronLeft size={16} />Previous</> : <>Next<ChevronRight size={16} /></>}
                      </button>
                    ))}
                  </span>
                </footer>
              )}

              {!isUnifiedExamView && activeSection === 'mcq' ? (
                <footer className="online-practice-question-nav">
                  {mcqAllowsAnswerInput && <button
                    type="button"
                    className={`online-practice-try-later-btn ${currentMcqStatus === 'try-later' ? 'is-active' : ''}`}
                    onClick={markTryLater}
                  >
                    Try Later
                  </button>}
                  <span className="descriptive-question-position">Question {currentQuestionDisplayNumber} <small>({activeQuestionIndex + 1} of {currentQuestions.length})</small></span>
                  <span className="online-practice-question-nav-actions">
                    <button
                      type="button"
                      disabled={activeQuestionIndex <= 0 || isExamActionLocked}
                      onClick={() => setActiveQuestionIndex((current) => Math.max(0, current - 1))}
                    >
                      <ChevronLeft size={16} strokeWidth={2.2} />
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={(activeQuestionIndex >= currentQuestions.length - 1 && !canContinueToDescriptive) || isExamActionLocked}
                      onClick={goToNextQuestion}
                    >
                      Next
                      <ChevronRight size={16} strokeWidth={2.2} />
                    </button>
                  </span>
                </footer>
              ) : null}

              <div className={`exam-submit-actions ${isUnifiedExamView && examNavigationIndex === examNavigationSteps.length - 1 ? 'is-review-ready' : ''}`}>
                {shouldShowMcqSubmit && mcqAllowsAnswerInput ? (
                        <button
                          type="button"
                          className="online-practice-submit-mcq-btn"
                          onClick={() => openSubmitModal('mcq')}
                        ><ListChecks size={16} aria-hidden="true" />
                          {isMcqSubmitted ? 'MCQ Assessment Submitted' : splitSectionSubmitLabel('mcq')}
                        </button>
                      ) : null}
                {shouldShowMcqSubmit && !mcqAllowsAnswerInput ? (
                <button
                  type="button"
                  className="online-practice-submit-mcq-btn online-practice-submit-assessment-btn"
                  onClick={() => openSubmitModal('mcq')}
                ><ListChecks size={16} aria-hidden="true" />
                  {isMcqSubmitted ? 'MCQ Assessment Submitted' : splitSectionSubmitLabel('mcq')}
                </button>
              ) : null}
                {shouldShowDescriptiveSubmit ? (
                <button
                  type="button"
                  className="online-practice-submit-mcq-btn online-practice-submit-assessment-btn"
                  onClick={() => openSubmitModal('descriptive')}
                ><ListChecks size={16} aria-hidden="true" />
                  {isAssessmentSubmitted ? 'Assessment Submitted' : isDescriptiveSubmitted ? 'Descriptive Assessment Submitted' : splitSectionSubmitLabel('descriptive')}
                </button>
              ) : null}
                {shouldShowFinalSubmit ? (
                <button
                  type="button"
                  className="online-practice-submit-mcq-btn online-practice-submit-assessment-btn"
                  onClick={() => openSubmitModal('final')}
                ><ListChecks size={16} aria-hidden="true" />Review &amp; Submit</button>
              ) : null}
              </div>
            </div>
          </div>
        </section>
      )}

      {invigilatorLockNotice || accessRequestStatus === 'sent' ? (
        <div className="online-practice-submit-overlay online-proctored-lock-overlay" role="presentation">
          <section className="online-proctored-violation-overlay online-practice-submit-modal is-paused" role="dialog" aria-modal="true" aria-labelledby="online-proctored-invigilator-lock-title">
            <span className="online-practice-time-limit-icon" aria-hidden="true">
              <AlertTriangle size={34} strokeWidth={2.4} />
            </span>
            <h2 id="online-proctored-invigilator-lock-title">{accessRequestStatus === 'sent' ? 'Request Sent' : invigilatorLockNotice?.title}</h2>
            <p role="status">{accessRequestStatus === 'sent'
              ? 'Your request has been sent to the invigilator. Returning to My Assessment…'
              : accessRequestStatus === 'error'
                ? 'Unable to send your request. Please try again.'
                : invigilatorLockNotice?.message}</p>
            <div className="online-practice-submit-actions online-practice-exit-actions">
              <button
                type="button"
                disabled={accessRequestStatus === 'sending' || accessRequestStatus === 'sent'}
                onClick={async () => {
                  const studentId = resolveExamStudentId(assessment)
                  const assessmentId = getAssessmentId(assessment)
                  const currentState = readExamControlsState(assessmentId)[studentId] || {}
                  setAccessRequestStatus('sending')
                  const nowIso = new Date().toISOString()
                  const timeLabel = formatCompactTime(new Date())
                  const accessRequest = {
                    active: true,
                    requestedAt: nowIso,
                    requestedBy: studentId,
                    message: 'Student requested invigilator access after a proctoring violation.',
                  }
                  const token = getStudentAuthToken()
                  try {
                    if (!token || !assessmentId) throw new Error('Assessment session unavailable')
                    await submitNewUiAssessment(token, {
                      assessment_id: assessmentId,
                      finalize: false,
                      proctoring: {
                        overall_status: 'Violation',
                        invigilator_lock: currentState.invigilatorLock || { active: true },
                        access_requested: true,
                        access_request: accessRequest,
                        proctoring_logs: [{
                          time: timeLabel,
                          at: nowIso,
                          action: 'Access Requested',
                          remarks: 'Student requested invigilator access after violation.',
                          faculty: 'System',
                        }],
                      },
                    })
                    writeExamControlsState(assessment, studentId, {
                      accessRequest,
                      overallStatus: 'Violation',
                      invigilatorLock: currentState.invigilatorLock || { active: true },
                      logs: [{
                        id: `${studentId}-access-request-${Date.now()}`,
                        time: timeLabel,
                        action: 'Access Requested',
                        remarks: 'Student requested invigilator access after violation.',
                        faculty: 'System',
                      }, ...(currentState.logs || [])],
                    })
                    setAccessRequestStatus('sent')
                  } catch {
                    setAccessRequestStatus('error')
                  }
                }}
              >
                {accessRequestStatus === 'sending' ? 'Sending…' : accessRequestStatus === 'sent' ? 'Request Sent' : 'Request Access'}
              </button>
              <button type="button" onClick={leaveExamSurface} disabled={accessRequestStatus === 'sending'}>
                Return to My Assessment
              </button>
            </div>
          </section>
        </div>
      ) : null}

      {shouldShowExamPauseOverlay && !invigilatorLockNotice ? (
        <div className="online-practice-submit-overlay online-proctored-lock-overlay" role="presentation">
          <section className="online-proctored-violation-overlay online-practice-submit-modal is-paused" role="dialog" aria-modal="true" aria-labelledby="online-proctored-pause-title">
            <span className="online-practice-time-limit-icon" aria-hidden="true">
              <AlertTriangle size={34} strokeWidth={2.4} />
            </span>
            <h2 id="online-proctored-pause-title">Exam Paused</h2>
            <p>{examPause.message || 'Return to the exam screen to continue.'}</p>
            <div className="online-practice-submit-actions online-practice-exit-actions">
              {examPause.requiresFullscreen ? (
                <button type="button" onClick={returnToFullscreen}>
                  Return Fullscreen
                </button>
              ) : (
                <button type="button" onClick={resumePausedExam}>
                  Resume Exam
                </button>
              )}
            </div>
          </section>
        </div>
      ) : null}

      {shouldShowFullscreenViolation ? (
        <div className="online-practice-submit-overlay" role="presentation">
          <section className={`online-proctored-violation-overlay online-practice-submit-modal is-${proctorViolation.phase}`} role="dialog" aria-modal="true" aria-labelledby="online-proctored-violation-title">
            <span className="online-practice-time-limit-icon" aria-hidden="true">
              <AlertTriangle size={34} strokeWidth={2.4} />
            </span>
            <h2 id="online-proctored-violation-title">Security Violation</h2>
            <p>{proctorViolation.message}</p>
            {isFullscreenRequiredForDevice && !isFullscreenMode ? (
              <p className="online-proctored-violation-note">Fullscreen mode is required to continue. Return to fullscreen to resume.</p>
            ) : null}
            {proctorViolationRemainingSeconds > 0 ? (
              <p className="online-proctored-violation-note">
                {isProctorPenaltyOrLock ? 'Restricted for' : 'Auto action in'}
                {' '}
                {String(proctorViolationRemainingSeconds).padStart(2, '0')}
                {' '}
                seconds.
              </p>
            ) : null}
            <div className="online-practice-submit-actions online-practice-exit-actions">
              {isFullscreenRequiredForDevice && !isFullscreenMode ? (
                <button type="button" onClick={returnToFullscreen}>
                  Return Fullscreen
                </button>
              ) : null}
            </div>
          </section>
        </div>
      ) : null}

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
                  {submitModal.isFinal || submitModal.section === 'final'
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
            <p>This proctored exam is still in progress. Exiting now may leave the assessment incomplete. Are you sure you want to quit right now?</p>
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

      {sequenceTransitionModal ? (
        <div className="online-practice-submit-overlay" role="presentation">
          <section className="online-practice-submit-modal online-proctored-sequence-modal" role="dialog" aria-modal="true" aria-labelledby="online-proctored-sequence-title">
            <span className="online-practice-time-limit-icon" aria-hidden="true">
              <Timer size={32} strokeWidth={2.4} />
            </span>
            <h2 id="online-proctored-sequence-title">Section Time Completed</h2>
            <p>{sequenceTransitionModal.fromLabel} time has ended. The next section will begin shortly.</p>
            <div className="online-proctored-sequence-countdown" aria-live="polite">
              <strong>{sequenceTransitionRemainingSeconds}</strong>
              <span>Continuing to {sequenceTransitionModal.toLabel} in {sequenceTransitionRemainingSeconds} seconds...</span>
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
    </main>
  )
}

export default OnlineProctoredExamPage

/** Stored response: legacy plain string, or {format:'html', html:string}.
 * Image data URLs are durable mock-upload results stored atomically with the answer.
 * Images are embedded in the answer; no server upload is performed.
 */
const isRichAnswer = answer => answer?.format === 'html' && typeof answer.html === 'string'
const escapeAnswerText = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const answerHtml = answer => isRichAnswer(answer) ? answer.html : escapeAnswerText(answer).replaceAll('\n', '<br>')
export function hasAnswerContent(answer) {
  if (!isRichAnswer(answer)) return Boolean(String(answer ?? '').trim())
  const html = answer.html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
  return /<img\b[^>]*\bsrc=["'](?:data:image\/(?:png|jpeg|webp);base64,|https:\/\/)[^"']+["']/i.test(html)
    || Boolean(html.replace(/<[^>]*>/g, '').replace(/&nbsp;|&#160;|&#xA0;|[\s\u200B-\u200D\uFEFF]/gi, ''))
}

/** @param {File} file @returns {Promise<{url:string,name:string}>} */
async function uploadAnswerImage(file) {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) throw new Error('Choose a PNG, JPEG or WebP image.')
  if (file.size > 512 * 1024) throw new Error('Choose an image smaller than 512 KB.')
  const url = await new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('The image could not be read. Please try again.'))
    reader.readAsDataURL(file)
  })
  await new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve()
    image.onerror = () => reject(new Error('This image is damaged or unsupported. Choose another image.'))
    image.src = url
  })
  return { url, name: file.name }
}

/** Rebuild answer markup using only editor tags and safe image attributes. */
function sanitizeRichHtml(value) {
  if (typeof document === 'undefined') return escapeAnswerText(value)
  const source = new DOMParser().parseFromString(String(value ?? ''), 'text/html')
  const allowed = new Set(['P','BR','DIV','SPAN','B','STRONG','I','EM','U','UL','OL','LI','TABLE','TBODY','THEAD','TR','TD','TH','IMG'])
  const output = document.createElement('div')
  const append = (node, parent) => {
    if (node.nodeType === 3) { parent.appendChild(document.createTextNode(node.textContent)); return }
    if (node.nodeType !== 1 || ['SCRIPT','STYLE','IFRAME','OBJECT','SVG','MATH'].includes(node.tagName)) return
    if (!allowed.has(node.tagName)) { Array.from(node.childNodes).forEach(child => append(child,parent)); return }
    const element = document.createElement(node.tagName.toLowerCase())
    if (node.tagName === 'IMG') {
      const src = node.getAttribute('src') || ''
      if (!/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(src) && !/^https:\/\//i.test(src)) return
      element.setAttribute('src',src)
      element.setAttribute('alt',node.getAttribute('alt') || '')
      const width = node.getAttribute('width')
      if (['25%','50%','100%'].includes(width)) element.setAttribute('width',width)
    }
    Array.from(node.childNodes).forEach(child => append(child,element))
    parent.appendChild(element)
  }
  Array.from(source.body.childNodes).forEach(node => append(node,output))
  return output.innerHTML
}

const tools = [['bold', 'Bold', Bold], ['italic', 'Italic', Italic], ['underline', 'Underline', Underline], ['insertUnorderedList', 'Bullet list', List], ['insertOrderedList', 'Numbered list', ListOrdered], ['undo', 'Undo', Undo2], ['redo', 'Redo', Redo2]]

/** One answerable leaf. onChange receives {format:'html',html:string}.
 * onBlur optionally persists the current draft after editing.
 * onBusyChange(editorId, boolean) lets the exam prevent submission during uploads.
 * allowImageUpload=false keeps the image button visible but disables file selection.
 * allowFormatting=false disables toolbar actions and formatting shortcuts while retaining typing/plain-text paste.
 * Legacy string values are escaped before rendering. disabled locks every edit action.
 */
export function DescriptiveAnswerEditor({ value, onChange, onBlur, disabled = false, 'aria-label': ariaLabel, onBusyChange, allowPaste = true, allowImageUpload = true, allowFormatting = true }) {
  const id = useId()
  const editor = useRef(null)
  const fileInput = useRef(null)
  const selection = useRef(null)
  const callbacks = useRef({ onChange, onBusyChange, disabled })
  const mounted = useRef(true)
  const [busy, setBusy] = useState(false)
  const [pendingImage, setPendingImage] = useState(null)
  const [error, setError] = useState('')
  const [more, setMore] = useState(false)
  const [cell, setCell] = useState(null)
  const [image, setImage] = useState(null)
  const [active, setActive] = useState({})
  const locked = disabled || busy
  const toolbarLocked = locked || !allowFormatting
  useEffect(() => { callbacks.current = { onChange, onBusyChange, disabled } }, [onChange, onBusyChange, disabled])
  useEffect(() => {
    const html = sanitizeRichHtml(answerHtml(value))
    if (editor.current && editor.current.innerHTML !== html) editor.current.innerHTML = html
  }, [value])
  useEffect(() => {
    mounted.current = true
    const track = () => {
      const selected = window.getSelection()
      if (!selected?.rangeCount || !editor.current?.contains(selected.anchorNode) || !editor.current.contains(selected.focusNode)) return
      selection.current = selected.getRangeAt(0).cloneRange()
      const node = selected.anchorNode.nodeType === 1 ? selected.anchorNode : selected.anchorNode.parentElement
      setCell(node.closest('td,th'))
      setActive(Object.fromEntries(tools.slice(0, 5).map(([command]) => [command, document.queryCommandState(command)])))
    }
    document.addEventListener('selectionchange', track)
    return () => { mounted.current = false; document.removeEventListener('selectionchange', track); callbacks.current.onBusyChange?.(id, false) }
  }, [id])
  const emit = () => {
    if (callbacks.current.disabled) return
    callbacks.current.onChange({ format: 'html', html: sanitizeRichHtml(editor.current.innerHTML) })
  }
  const restore = () => {
    editor.current.focus()
    const selected = window.getSelection()
    selected.removeAllRanges()
    const range = selection.current
    if (range && editor.current.contains(range.commonAncestorContainer)) selected.addRange(range)
    else { const end = document.createRange(); end.selectNodeContents(editor.current); end.collapse(false); selected.addRange(end) }
  }
  const command = (name, argument = null) => {
    if (locked || (!allowFormatting && name !== 'insertText')) return
    restore()
    document.execCommand('styleWithCSS', false, false)
    document.execCommand(name, false, argument)
    emit()
  }
  const replaceNode = (node, html) => {
    const range = document.createRange()
    range.selectNode(node)
    selection.current = range
    command(html ? 'insertHTML' : 'delete', html || null)
    setCell(null)
    setImage(null)
  }
  const editTable = action => {
    if (!cell || !editor.current.contains(cell)) return
    const table = cell.closest('table')
    const copy = table.cloneNode(true)
    const rowIndex = cell.parentElement.rowIndex
    const columnIndex = cell.cellIndex
    if (action === 'delete') return replaceNode(table, '')
    if (action === 'row' && copy.rows.length < 20) {
      const row = copy.insertRow(rowIndex + 1)
      for (let i = 0; i < table.rows[0].cells.length; i++) row.insertCell().innerHTML = '<br>'
    }
    if (action === 'column' && copy.rows[0].cells.length < 8) Array.from(copy.rows).forEach(row => { row.insertCell(columnIndex + 1).innerHTML = '<br>' })
    if (action === 'remove-row') { if (copy.rows.length === 1) return replaceNode(table, ''); copy.deleteRow(rowIndex) }
    if (action === 'remove-column') { if (copy.rows[0].cells.length === 1) return replaceNode(table, ''); Array.from(copy.rows).forEach(row => row.deleteCell(columnIndex)) }
    replaceNode(table, copy.outerHTML)
  }
  const upload = async event => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || busy || !allowImageUpload) return
    if (editor.current.querySelectorAll('img').length >= 3) { setError('Use up to three images per answer. Remove an image to add another.'); return }
    setError(''); setBusy(true); onBusyChange?.(id, true)
    try {
      const result = await uploadAnswerImage(file)
      if (mounted.current) setPendingImage(result)
    } catch (reason) { if (mounted.current) setError(reason.message) }
    finally { if (mounted.current) setBusy(false); callbacks.current.onBusyChange?.(id, false) }
  }
  useEffect(() => {
    if (!pendingImage || disabled) return
    restore()
    document.execCommand('insertHTML', false, '<img src="' + pendingImage.url + '" alt="' + escapeAnswerText(pendingImage.name) + '" width="100%"><p><br></p>')
    emit()
    setPendingImage(null)
  }, [pendingImage, disabled])
  return <div className="descriptive-editor" data-locked={disabled || undefined}>
    {!disabled && <div className="descriptive-editor-toolbar" role="group" aria-label="Answer formatting">
      {tools.map(([name, label, glyph], index) => { const Glyph = glyph; return <button className={index > 2 ? `descriptive-editor-extra ${more ? 'is-visible' : ''}` : ''} key={name} type="button" title={label} aria-label={label} aria-pressed={index < 5 ? Boolean(active[name]) : undefined} disabled={toolbarLocked} onMouseDown={event => event.preventDefault()} onClick={() => command(name)}><Glyph fontSize="small" /></button> })}
      <button type="button" title="Insert 2 by 2 table" aria-label="Insert table" disabled={toolbarLocked} onMouseDown={event => event.preventDefault()} onClick={() => command('insertHTML', '<table><tbody><tr><td><br></td><td><br></td></tr><tr><td><br></td><td><br></td></tr></tbody></table><p><br></p>')}><Table2 fontSize="small" /></button>
      <button type="button" title={allowImageUpload ? "Insert image (PNG, JPEG or WebP, up to 512 KB)" : "Image upload is unavailable during the exam"} aria-label="Upload image" disabled={toolbarLocked || !allowImageUpload} onMouseDown={event => event.preventDefault()} onClick={() => fileInput.current.click()}><ImagePlus fontSize="small" /></button>
      <button className="descriptive-editor-more" type="button" aria-expanded={more} disabled={toolbarLocked} onClick={() => setMore(!more)}>More</button>
    </div>}
    <input ref={fileInput} disabled={!allowImageUpload || locked} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={upload} />
    {!disabled && cell && editor.current?.contains(cell) && <div className="descriptive-editor-context" role="group" aria-label="Table controls">{[['row','Add row'],['column','Add column'],['remove-row','Remove row'],['remove-column','Remove column'],['delete','Delete table']].map(([action,label]) => <button type="button" key={action} disabled={toolbarLocked || (action === 'row' && cell.closest('table').rows.length >= 20) || (action === 'column' && cell.closest('table').rows[0].cells.length >= 8)} onMouseDown={event => event.preventDefault()} onClick={() => editTable(action)}>{label}</button>)}</div>}
    {!disabled && image && editor.current?.contains(image) && <div className="descriptive-editor-context" role="group" aria-label="Image controls">{[25,50,100].map(width => <button key={width} type="button" disabled={toolbarLocked} onMouseDown={event => event.preventDefault()} onClick={() => { const copy = image.cloneNode(); copy.setAttribute('width', `${width}%`); replaceNode(image, copy.outerHTML) }}>{width}%</button>)}<button type="button" disabled={toolbarLocked} onClick={() => replaceNode(image, '')}>Remove image</button></div>}
    <div ref={editor} className="descriptive-editor-content" contentEditable={!locked} inputMode={locked ? 'none' : 'text'} tabIndex={locked ? -1 : 0} suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label={ariaLabel} aria-readonly={locked} aria-busy={busy} data-empty={!hasAnswerContent(value)} data-descriptive-answer="true" onKeyDown={event => {
      if (!allowFormatting && (event.ctrlKey || event.metaKey) && ['b', 'i', 'u'].includes(event.key.toLowerCase())) event.preventDefault()
    }} onBeforeInput={event => {
      if (!allowFormatting && String(event.nativeEvent.inputType || '').startsWith('format')) event.preventDefault()
    }} onInput={emit} onBlur={() => { emit(); onBlur?.() }} onClick={event => setImage(event.target.tagName === 'IMG' ? event.target : null)} onPaste={event => { event.preventDefault(); if (allowPaste) command('insertText', event.clipboardData.getData('text/plain')) }} onDrop={event => event.preventDefault()} />
    {busy && <span role="status" className="descriptive-editor-note">Reading image... Please wait before submitting.</span>}
    {error && <span role="alert" className="descriptive-editor-error">{error}</span>}
  </div>
}
