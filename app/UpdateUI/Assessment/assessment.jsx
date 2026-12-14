"use client";

import { assessmentYearLabel } from './analyticsAdapter.js'
import { useEffect, useRef, useState } from 'react'
import { Activity, BadgeCheck, CalendarClock, ChartColumnBig, ClipboardList, Download, EyeOff, Hand, Info, ListFilter, Monitor, Search, ShieldCheck, X } from '../components/icons'
import PageBreadcrumbs from '../commoncomponents/Breadcrumbs'
import { APP_PAGES } from '../config/appPages'
import '../../css-styles/css/Assessment/assessment-pages.css'
import { getStudentAuthToken, getLoggedInStudentId } from '../../commonFunction/commonFunction'
import {
  getNewUiAssessments,
  getNewUiAssessmentResult,
  getNewUiAssessmentQuestionPaper,
  getNewUiQuestionPaper,
  startNewUiAssessment,
  submitNewUiAssessment,
  rememberServerNow,
  serverNowMs,
} from '../../helper/apicalls/components/assessment'
import {
  buildPublishedQuestionEvaluationState,
  summarizeEvaluationState,
} from './publishedResultHydrate'
import { downloadQuestionPaperPdf } from './questionPaperPdf'
import { writeExamSessionAssessment } from './examSessionStorage'

const PageNavigationHeader = ({ items = [] }) => (
  <PageBreadcrumbs items={items.map((item) => (typeof item === 'string' ? { label: item } : item))} />
)

const dashboardCards = [
  {
    title: 'Assessment performance',
    description: 'Review dedicated assessment KPIs, completion movement, and result distribution trends.',
    icon: ChartColumnBig,
  },
  {
    title: 'Operational health',
    description: 'Track overdue tasks, evaluator bottlenecks, and workflow interruptions for live assessments.',
    icon: Activity,
  },
  {
    title: 'Governance overview',
    description: 'Highlight approval coverage, audit readiness, and compliance checkpoints for assessment cycles.',
    icon: ShieldCheck,
  },
]

const CURRENT_STUDENT_STORAGE_KEY = 'vx-current-student-id'
const ONLINE_PROCTORED_EXAM_STORAGE_KEY = 'vx-online-proctored-exam-assessment'
const ONLINE_PRACTICE_EXAM_STORAGE_KEY = 'vx-online-practice-exam-assessment'
const EXAM_CONTROLS_STATE_KEY = 'vx-exam-controls-state'
const EXAM_CONTROLS_STATE_CHANGED_EVENT = 'vx-exam-controls-state-changed'
const ASSESSMENT_EVALUATION_SELECTED_KEY = 'vx-assessment-evaluation-selected'
const ASSESSMENT_EVALUATION_STUDENT_KEY = 'vx-assessment-evaluation-student'
const ASSESSMENT_STUDENT_RESULT_SOURCE_KEY = 'vx-assessment-student-result-source'

const resolveStudentId = (assessment) => {
  const id = getLoggedInStudentId(assessment)
  return id || 'anonymous-student'
}

const clearCrossUserExamCache = (nextStudentId) => {
  if (typeof window === 'undefined' || !nextStudentId) return
  try {
    const previous = window.localStorage.getItem(CURRENT_STUDENT_STORAGE_KEY) || ''
    if (previous && previous !== nextStudentId) {
      window.sessionStorage.removeItem(ONLINE_PROCTORED_EXAM_STORAGE_KEY)
      window.sessionStorage.removeItem(ONLINE_PRACTICE_EXAM_STORAGE_KEY)
      window.sessionStorage.removeItem(ASSESSMENT_EVALUATION_SELECTED_KEY)
      window.sessionStorage.removeItem(ASSESSMENT_EVALUATION_STUDENT_KEY)
      window.sessionStorage.removeItem(ASSESSMENT_STUDENT_RESULT_SOURCE_KEY)
    }
    window.localStorage.setItem(CURRENT_STUDENT_STORAGE_KEY, nextStudentId)
  } catch {
    // Best-effort isolation between students on a shared browser.
  }
}
const MY_ASSESSMENT_FILTER_DEFAULTS = {
  status: 'all',
  supervision: 'all',
  examType: 'all',
}
const MY_ASSESSMENT_FILTER_GROUPS = [
  {
    key: 'status',
    label: 'Exam Status',
    options: [
      { value: 'all', label: 'All Status' },
      { value: 'live', label: 'Live' },
      { value: 'upcoming', label: 'Upcoming' },
      { value: 'completed', label: 'Completed' },
    ],
  },
  {
    key: 'supervision',
    label: 'Supervision Type',
    options: [
      { value: 'all', label: 'All Types' },
      { value: 'practice', label: 'Practice Exam' },
      { value: 'proctored', label: 'Proctored Exams' },
    ],
  },
  {
    key: 'examType',
    label: 'Exam type',
    options: [
      { value: 'all', label: 'All Exam types' },
      { value: 'mcq', label: 'MCQ' },
      { value: 'descriptive', label: 'Descriptive' },
      { value: 'hybrid', label: 'Hybrid' },
    ],
  },
]

const isSameAssessmentRecord = (first, second) => {
  if (!first || !second) return false
  if (first.id && second.id) return first.id === second.id

  return (
    first.assessmentName === second.assessmentName
    && first.startDate === second.startDate
    && first.startTime === second.startTime
  )
}

const getAssessmentId = (assessment) => (
  assessment?.id || assessment?.assessmentId || assessment?.setup?.assessmentId || 'selected-assessment'
)

const getCurrentInstitutionKey = () => {
  if (typeof window === 'undefined') return ''
  const firstPathSegment = window.location.pathname.split('/').filter(Boolean)[0]
  return firstPathSegment || window.localStorage.getItem('institution') || ''
}

const requestAssessmentFullscreen = async () => {
  if (typeof document === 'undefined') return
  if (document.fullscreenElement || !document.documentElement?.requestFullscreen) return

  try {
    await document.documentElement.requestFullscreen({ navigationUI: 'hide' })
  } catch {
    try {
      await document.documentElement.requestFullscreen()
    } catch {
      // Browser fullscreen requires a user gesture and can be blocked by browser settings.
    }
  }
}

const navigateToAssessmentExam = (assessment) => {
  if (typeof window === 'undefined') return
  const institutionKey = getCurrentInstitutionKey()
  const assessmentId = encodeURIComponent(getAssessmentId(assessment))
  const destinationPath = institutionKey
    ? `/${institutionKey}/my-assessment/${assessmentId}`
    : `/my-assessment/${assessmentId}`

  window.location.assign(destinationPath)
}

const readAssessmentControlState = (assessment) => {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(`${EXAM_CONTROLS_STATE_KEY}:${getAssessmentId(assessment)}`) || 'null')
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

const clearStudentExamLockLocal = (assessment, studentId) => {
  const assessmentId = getAssessmentId(assessment)
  const resolvedId = studentId || resolveStudentId(assessment)
  if (!assessmentId || !resolvedId) return
  try {
    const state = readAssessmentControlState(assessment)
    const current = state[resolvedId]
    if (!current || typeof current !== 'object') return
    const nextState = {
      ...state,
      [resolvedId]: {
        ...current,
        invigilatorLock: { ...(current.invigilatorLock || {}), active: false },
        accessRequest: { ...(current.accessRequest || {}), active: false },
        pendingViolation: null,
        resumeUnlockedAt: new Date().toISOString(),
        overallStatus: 'In Progress',
        updatedAt: new Date().toISOString(),
      },
    }
    window.localStorage.setItem(`${EXAM_CONTROLS_STATE_KEY}:${assessmentId}`, JSON.stringify(nextState))
    window.dispatchEvent(new CustomEvent(EXAM_CONTROLS_STATE_CHANGED_EVENT, {
      detail: { assessmentId, studentId: resolvedId },
    }))
  } catch {
    // Best-effort unlock mirror for same-browser student sessions.
  }
}

const getStudentAssessmentLockState = (assessment, studentId, now = new Date()) => {
  const resolvedId = studentId || resolveStudentId(assessment)
  const controlState = readAssessmentControlState(assessment)
  const candidateKeys = [
    resolvedId,
    assessment?.student?.user_id,
    assessment?.student?.userId,
    assessment?.student?.id,
  ].map((value) => String(value || '')).filter(Boolean)

  let state = {}
  for (const key of candidateKeys) {
    if (controlState[key] && typeof controlState[key] === 'object') {
      state = controlState[key]
      break
    }
  }

  const serverResult = assessment?.result && typeof assessment.result === 'object' ? assessment.result : {}
  // Faculty Resume & Extend sets these — always win over stale localStorage violation.
  const lockCleared = Boolean(
    serverResult.invigilator_lock_cleared
    || serverResult.resume_unlocked_at
    || (
      serverResult.invigilator_lock
      && serverResult.invigilator_lock.active === false
      && (Number(serverResult.extended_minutes) > 0 || serverResult.last_faculty_action)
    )
  )

  const serverLock = Boolean(serverResult.invigilator_lock?.active) && !lockCleared
  const serverViolation = ['violation', 'locked'].includes(String(serverResult.overall_status || '').toLowerCase()) && !lockCleared
  const localViolation = !lockCleared && (
    Boolean(state.invigilatorLock?.active)
    || ['violation', 'locked'].includes(String(state.overallStatus || '').toLowerCase())
  )
  const isViolation = localViolation || serverLock || serverViolation
  const accessRequested = isViolation && (
    Boolean(state.accessRequest?.active)
    || Boolean(serverResult.access_requested)
    || Boolean(serverResult.access_request?.active)
  )

  const canResumeAfterExtend = Boolean(
    lockCleared
    && (
      Number(serverResult.extended_minutes) > 0
      || Number(assessment?.extendedMinutes ?? assessment?.extended_minutes ?? 0) > 0
      || serverResult.resume_unlocked_at
      || state.resumeUnlockedAt
      || serverResult.last_faculty_action
    )
  )

  return {
    isLocked: isViolation,
    isViolation,
    violationCount: Number(
      state.fullscreenViolationTotal
      ?? state.fullscreenExitCount
      ?? state.invigilatorLock?.exitCount
      ?? serverResult.fullscreenViolationTotal
      ?? serverResult.invigilator_lock?.exitCount
      ?? 0
    ),
    accessRequested,
    lockCleared,
    canResumeAfterExtend,
  }
}

const requestProctorAccess = (assessment, studentId) => {
  try {
    const resolvedId = studentId || resolveStudentId(assessment)
    const state = readAssessmentControlState(assessment)
    if (!state || typeof state !== 'object') return false
    const studentState = state[resolvedId] || {}
    const statusText = String(studentState.overallStatus || '').toLowerCase()
    const serverResult = assessment?.result && typeof assessment.result === 'object' ? assessment.result : {}
    const hasViolationState = Boolean(studentState.invigilatorLock?.active)
      || statusText.includes('violation')
      || statusText.includes('locked')
      || statusText.includes('fullscreen')
      || Boolean(serverResult.invigilator_lock?.active)
      || ['violation', 'locked'].includes(String(serverResult.overall_status || '').toLowerCase())
    if (!hasViolationState) return false
    const nowIso = new Date().toISOString()
    const timeLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    const nextState = {
      ...state,
      [resolvedId]: {
        ...studentState,
        invigilatorLock: studentState.invigilatorLock || serverResult.invigilator_lock || { active: true },
        overallStatus: studentState.overallStatus || serverResult.overall_status || 'Violation',
        accessRequest: {
          active: true,
          requestedAt: nowIso,
          requestedBy: resolvedId,
          message: 'Student requested invigilator access after a proctoring violation.',
        },
        logs: [{
          id: `${resolvedId}-access-request-${Date.now()}`,
          time: timeLabel,
          action: 'Access Requested',
          remarks: 'Student requested invigilator access after violation.',
          faculty: 'System',
        }, ...(studentState.logs || [])],
      },
    }
    window.localStorage.setItem(
      `${EXAM_CONTROLS_STATE_KEY}:${getAssessmentId(assessment)}`,
      JSON.stringify(nextState),
    )
    window.dispatchEvent(new CustomEvent(EXAM_CONTROLS_STATE_CHANGED_EVENT, {
      detail: { assessmentId: getAssessmentId(assessment), studentId: resolvedId },
    }))

    const token = getStudentAuthToken()
    const assessmentId = getAssessmentId(assessment)
    if (token && assessmentId) {
      submitNewUiAssessment(token, {
        assessment_id: assessmentId,
        finalize: false,
        proctoring: {
          overall_status: 'Violation',
          invigilator_lock: nextState[resolvedId].invigilatorLock,
          access_requested: true,
          access_request: nextState[resolvedId].accessRequest,
          proctoring_logs: [{
            time: timeLabel,
            at: nowIso,
            action: 'Access Requested',
            remarks: 'Student requested invigilator access after violation.',
            faculty: 'System',
          }],
        },
      }).catch(() => {})
    }
    return true
  } catch {
    return false
  }
}

/** Use explicit attendance/status fields; missing attempts do not prove absence. */
const isAbsentAssessment = (assessment = {}) => {
  const student = assessment.student || {}
  return assessment.isAbsent === true || student.isAbsent === true || [
    assessment.attendance, assessment.attendanceStatus, assessment.studentStatus,
    student.attendance, student.attendanceStatus, assessment.attempt?.status,
  ].some((value) => ['a', 'absent'].includes(String(value || '').trim().toLowerCase()))
}

/** Normalize published assessment fields, including legacy test_type, for student cards. */
const normalizePublishedAssessment = (record = {}) => {
  const setup = record.setup || {}
  const rawExamType = String(record.examType || setup.examType || record.test_type || setup.test_type
    || record.exam_type || setup.exam_type || '').trim()
  const examType = { mcq: 'MCQ', descriptive: 'Descriptive', hybrid: 'Hybrid' }[rawExamType.toLowerCase()] || rawExamType
  const attemptStatus = String(record.studentStatus || record.attempt?.status || '').trim().toLowerCase().replace(/[\s-]+/g, '_')
  const questionRows = [record.questionRows, record.questions, setup.questions].find(Array.isArray) || []
  const scheduleHint = String(record.scheduleStatus || '').toLowerCase()
  const resultPublished = (
    record.resultPublished === true
    || String(record.resultStatus || '').toLowerCase() === 'published'
  )
  return {
    ...record,
    id: record.id || record.assessmentId || setup.assessmentId,
    assessmentId: record.assessmentId || record.id || setup.assessmentId,
    assessmentName: record.assessmentName || record.name || setup.assessmentName,
    examCategory: record.examCategory || setup.examCategory,
    assignTo: assessmentYearLabel({ ...record, setup }),
    examMode: record.examMode || setup.examMode,
    supervisionType: record.supervisionType || setup.supervisionType,
    examType,
    startDate: record.startDate || record.examDate || setup.examDate,
    // Always prefer faculty schedule fields — never attempt.started_at / login time.
    startTime: record.startTime || setup.startTime || record.start_time || '',
    endDate: record.endDate || setup.endDate,
    endTime: record.endTime || setup.endTime,
    totalDuration: record.totalDuration || setup.totalDuration,
    baseTotalDuration: record.baseTotalDuration || setup.baseTotalDuration || '',
    extendedMinutes: Number(record.extendedMinutes ?? record.extended_minutes ?? setup.extendedMinutes ?? 0) || 0,
    extendedEndAt: record.extendedEndAt || record.extended_end_at || setup.extendedEndAt || '',
    totalMarks: record.totalMarks ?? setup.totalMarks,
    questionCount: record.questionCount ?? setup.questionCount ?? questionRows.length,
    questionRows,
    studentStatus: attemptStatus || record.studentStatus,
    // List API uses camelCase under attempt; older result payloads use snake_case.
    auto_closed: record.attempt?.autoClosed === true || record.auto_closed === true || record.attempt?.auto_closed === true
      || record.result?.auto_closed === true || record.attempt?.result?.auto_closed === true,
    auto_closed_at: record.attempt?.autoClosedAt || record.auto_closed_at || record.attempt?.auto_closed_at
      || record.result?.auto_closed_at || record.attempt?.result?.auto_closed_at || null,
    result: record.result && typeof record.result === 'object' ? record.result : {},
    student: record.student && typeof record.student === 'object' ? record.student : record.student,
    resultPublished,
    resultStatus: resultPublished ? 'Published' : (record.resultStatus || 'Awaiting'),
    questionPaperAvailable: Boolean(
      record.questionPaperAvailable
      ?? record.question_paper_available
      ?? (isAbsentAssessment(record) && resultPublished)
    ),
    scheduleStatus: scheduleHint || undefined,
    status: ['submitted', 'evaluated'].includes(attemptStatus) ? 'completed' : (scheduleHint || record.status),
    setup,
  }
}

const readStorageObject = (key, storage = window.localStorage) => {
  try {
    const parsed = JSON.parse(storage.getItem(key) || 'null')
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

const writeStorageObject = (key, value, storage = window.localStorage) => {
  storage.setItem(key, JSON.stringify(value))
}

const formatDisplayDate = (value) => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-GB').replace(/\//g, '-')
}

/** Scheduled start/end time from faculty — never student login/click time. */
const formatAssessmentClockTime = (value = '') => {
  const match = String(value || '').trim().match(/^(\d{1,2}):(\d{2})$/)
  if (!match) return value || '-'
  const hour24 = Number(match[1])
  const minutes = match[2]
  const period = hour24 >= 12 ? 'PM' : 'AM'
  const hour12 = hour24 % 12 || 12
  return `${String(hour12).padStart(2, '0')}:${minutes} ${period}`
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

/** Build IST (+05:30) Date from faculty wall-clock examDate + startTime. */
const applyAssessmentTime = (date, value) => {
  if (!date) return null
  const year = date.getFullYear()
  const month = date.getMonth()
  const day = date.getDate()
  const match = String(value || '').trim().match(/^(\d{1,2})(?::(\d{2}))?(?::(\d{2}))?\s*(AM|PM)?$/i)

  let hours = 0
  let minutes = 0
  if (match) {
    hours = Number(match[1])
    minutes = Number(match[2] || 0)
    const period = String(match[4] || '').toUpperCase()
    if (period === 'PM' && hours < 12) hours += 12
    if (period === 'AM' && hours === 12) hours = 0
  }

  const pad = (n) => String(n).padStart(2, '0')
  // Faculty schedules are Asia/Kolkata wall-clock — never browser-local or AWS GMT.
  const parsed = new Date(
    `${year}-${pad(month + 1)}-${pad(day)}T${pad(hours)}:${pad(minutes)}:00+05:30`,
  )
  return Number.isFinite(parsed.getTime()) ? parsed : null
}

const deriveAssessmentEndDateLabel = (assessment) => {
  if (assessment?.endDate) return formatDisplayDate(assessment.endDate)
  const startDate = parseAssessmentDate(assessment?.startDate || assessment?.examDate)
  const startAt = applyAssessmentTime(startDate, assessment?.startTime)
  const durationMs = assessment?.baseTotalDuration
    ? parseAssessmentDurationMs(assessment.baseTotalDuration)
      + ((Number(assessment?.extendedMinutes ?? assessment?.extended_minutes ?? 0) || 0) * 60000)
    : parseAssessmentDurationMs(assessment?.totalDuration)
  if (!startAt || durationMs <= 0) return '-'
  const endAt = new Date(startAt.getTime() + durationMs)
  return endAt.toLocaleDateString('en-GB', { timeZone: 'Asia/Kolkata' }).replace(/\//g, '-')
}

const parseDurationToSeconds = (value) => {
  const text = String(value || '').trim()
  if (!text) return 0

  const normalized = Number(text)
  if (Number.isFinite(normalized) && !text.includes(':') && Number.isInteger(normalized)) {
    return Math.max(0, normalized * 60)
  }

  const parts = text.split(':').map((part) => Number(part.trim()))
  if (parts.some((part) => Number.isNaN(part))) return 0

  if (parts.length === 1) return Math.max(0, parts[0] * 60)
  // HH:MM:SS
  if (parts.length === 3) return Math.max(0, (parts[0] * 3600) + (parts[1] * 60) + parts[2])
  // HH:MM (faculty assessments always use this). Never treat as MM:SS.
  if (parts.length === 2) return Math.max(0, (parts[0] * 3600) + (parts[1] * 60))

  return 0
}

const parseAssessmentDurationMs = (value) => {
  return parseDurationToSeconds(value) * 1000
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

const formatAssessmentRemainingTime = (value) => {
  const totalSeconds = Math.max(0, Math.floor((value || 0) / 1000))
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const pad = (item) => String(item).padStart(2, '0')

  if (hours > 0) return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
  return `${pad(minutes)}:${pad(seconds)}`
}

const getDayStart = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())

const parseExtendedEndAt = (value) => {
  const text = String(value || '').trim()
  if (!text) return null
  const hasZone = /[zZ]|[+-]\d{2}:?\d{2}$/.test(text)
  const parsed = hasZone
    ? new Date(text)
    : new Date(`${text.replace(' ', 'T')}+05:30`)
  return Number.isFinite(parsed.getTime()) ? parsed : null
}

/** Students may open the guidelines this long before start. Start stays locked. */
const EXAM_LOBBY_EARLY_OPEN_MS = 15 * 60 * 1000

const getAssessmentStartAt = (assessment) => {
  const startDate = parseAssessmentDate(assessment?.startDate || assessment?.examDate)
  const startAt = applyAssessmentTime(startDate, assessment?.startTime)
  return startAt && !Number.isNaN(startAt.getTime()) ? startAt : null
}

/** True in the 15-minute lobby window before start (not once live). */
const isExamLobbyOpen = (assessment, now = new Date()) => {
  const startAt = getAssessmentStartAt(assessment)
  if (!startAt) return false
  const nowMs = now.getTime()
  const startMs = startAt.getTime()
  if (nowMs >= startMs) return false
  return nowMs >= (startMs - EXAM_LOBBY_EARLY_OPEN_MS)
}

const getPublishedAssessmentScheduleStatus = (assessment, now = new Date()) => {
  // Submitted/evaluated attempts are always completed for the student card.
  const studentStatus = String(assessment?.studentStatus || assessment?.attempt?.status || '').trim().toLowerCase().replace(/[\s-]+/g, '_')
  const isPractice = String(assessment?.supervisionType || assessment?.setup?.supervisionType || '').toLowerCase().includes('practice')
  if (['submitted', 'evaluated'].includes(studentStatus)) {
    return { type: 'completed', label: 'Completed' }
  }

  if (isPractice && assessment?.auto_closed === true) {
    return { type: 'closed', label: 'Closed by system' }
  }
  const startAt = getAssessmentStartAt(assessment)
  if (!startAt) {
    return { type: 'upcoming', label: 'Upcoming' }
  }

  const extendedMinutes = Number(assessment?.extendedMinutes ?? assessment?.extended_minutes ?? 0) || 0
  // API sets baseTotalDuration + extended totalDuration together; avoid double-counting.
  const durationMs = assessment?.baseTotalDuration
    ? parseAssessmentDurationMs(assessment.baseTotalDuration) + (extendedMinutes * 60000)
    : parseAssessmentDurationMs(assessment?.totalDuration)
  const durationEndAt = durationMs > 0 ? new Date(startAt.getTime() + durationMs) : null
  const endDate = parseAssessmentDate(assessment?.endDate || (isPractice && assessment?.endTime ? assessment?.startDate || assessment?.examDate : null))
  let dateEndAt = null
  if (endDate) {
    dateEndAt = assessment?.endTime
      ? applyAssessmentTime(endDate, assessment.endTime)
      : new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 23, 59, 59, 999)
  }
  const extendedEndAt = parseExtendedEndAt(
    assessment?.extendedEndAt || assessment?.extended_end_at || assessment?.setup?.extendedEndAt,
  )
  const endCandidates = [durationEndAt, dateEndAt].filter(Boolean)
  // No duration and no end date → close at end of the start calendar day (not forever).
  let endAt = endCandidates.length
    ? endCandidates.sort((a, b) => a - b)[0]
    : new Date(startAt.getFullYear(), startAt.getMonth(), startAt.getDate(), 23, 59, 59, 999)
  // Practice uses its closing window, just like the exam page, rather than the shorter duration.
  if (isPractice && assessment?.endTime && dateEndAt) {
    endAt = new Date(dateEndAt.getTime() + extendedMinutes * 60000)
  } else if (isPractice && durationEndAt) {
    endAt = durationEndAt
  }
  if (extendedEndAt && (isPractice || extendedEndAt.getTime() > endAt.getTime())) {
    endAt = extendedEndAt
  }

  const remainingMs = Math.max(0, endAt.getTime() - now.getTime())
  // Inclusive end: remaining 00:00 means the window is over (unless faculty later extends).
  if (now.getTime() >= endAt.getTime() || remainingMs <= 0) {
    return isPractice ? { type: 'closed', label: 'Closed — not submitted' } : { type: 'completed', label: 'Completed' }
  }
  if (now.getTime() >= startAt.getTime()) {
    return {
      type: 'live',
      label: isPractice && studentStatus === 'in_progress' ? 'In Progress' : 'Assessment Live',
      remainingMs,
    }
  }

  const diffMs = startAt.getTime() - now.getTime()
  if (diffMs <= EXAM_LOBBY_EARLY_OPEN_MS) {
    if (diffMs < 60 * 1000) {
      const seconds = Math.max(1, Math.ceil(diffMs / 1000))
      return { type: 'upcoming', label: `Lobby · starts in ${seconds}s`, lobbyOpen: true }
    }
    const minutes = Math.max(1, Math.ceil(diffMs / (60 * 1000)))
    return {
      type: 'upcoming',
      label: `Lobby open · ${minutes} ${minutes === 1 ? 'min' : 'mins'} to start`,
      lobbyOpen: true,
    }
  }
  if (diffMs < 60 * 1000) {
    const seconds = Math.max(1, Math.ceil(diffMs / 1000))
    return { type: 'upcoming', label: `${seconds} ${seconds === 1 ? 'second' : 'seconds'} to go` }
  }
  const minutes = Math.max(1, Math.ceil(diffMs / (60 * 1000)))
  const startDay = getDayStart(startAt)
  const currentDay = getDayStart(now)
  const calendarDays = Math.round((startDay.getTime() - currentDay.getTime()) / (24 * 60 * 60 * 1000))

  if (calendarDays >= 1) {
    return { type: 'upcoming', label: `${calendarDays} ${calendarDays === 1 ? 'day' : 'days'} to go` }
  }

  if (minutes > 5 && minutes >= 60) {
    const hours = Math.max(1, Math.floor(minutes / 60))
    return { type: 'upcoming', label: `${hours} ${hours === 1 ? 'hour' : 'hours'} to go` }
  }

  return { type: 'upcoming', label: `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} to go` }
}

const getAssessmentStartTimeValue = (assessment) => {
  const startDate = parseAssessmentDate(assessment?.startDate)
  const startAt = applyAssessmentTime(startDate, assessment?.startTime)
  return startAt && !Number.isNaN(startAt.getTime()) ? startAt.getTime() : Number.MAX_SAFE_INTEGER
}

const sortAssessmentsByStatusPriority = (assessments, now = new Date()) => {
  const priority = {
    live: 0,
    upcoming: 1,
    completed: 2,
    closed: 2,
  }

  return [...assessments].sort((first, second) => {
    const firstStatus = getPublishedAssessmentScheduleStatus(first, now)?.type || 'upcoming'
    const secondStatus = getPublishedAssessmentScheduleStatus(second, now)?.type || 'upcoming'
    const priorityDiff = (priority[firstStatus] ?? 9) - (priority[secondStatus] ?? 9)
    if (priorityDiff) return priorityDiff

    const firstStart = getAssessmentStartTimeValue(first)
    const secondStart = getAssessmentStartTimeValue(second)
    return ['completed', 'closed'].includes(firstStatus)
      ? secondStart - firstStart
      : firstStart - secondStart
  })
}

/** Unwraps a result / question-paper response into the assessment and its question rows. */
const parseAssessmentQuestionsResponse = (response, notFoundMessage) => {
  const body = response?.data && typeof response.data === 'object' && ('status' in response.data || 'data' in response.data)
    ? response.data
    : response
  if (body?.status === false) {
    throw new Error(body?.message || body?.Details || notFoundMessage)
  }
  const payload = body?.data && typeof body.data === 'object' ? body.data : body
  if (!payload || typeof payload !== 'object') {
    throw new Error(notFoundMessage)
  }

  const resultAssessment = normalizePublishedAssessment(payload)
  const questions = Array.isArray(payload?.questionRows) && payload.questionRows.length
    ? payload.questionRows
    : (Array.isArray(payload?.questions) ? payload.questions : (
      Array.isArray(resultAssessment.questions) ? resultAssessment.questions : []
    ))
  return { payload, resultAssessment, questions }
}

/** Loads the published result; questions are only exposed to students after publication. */
const fetchPublishedResult = async (assessment) => {
  if (!assessment.resultPublished) {
    throw new Error('Results are awaiting faculty publication.')
  }
  const response = await getNewUiAssessmentResult(getStudentAuthToken(), getAssessmentId(assessment))
  return parseAssessmentQuestionsResponse(response, 'Result not available')
}

const fetchQuestionPaper = async (assessment) => {
  try {
    const response = await getNewUiAssessmentQuestionPaper(getStudentAuthToken(), getAssessmentId(assessment))
    return parseAssessmentQuestionsResponse(response, 'The question paper is not available yet.')
  } catch (error) {
    // Published results also carry the questions; use them if the paper endpoint is unavailable.
    if (assessment.resultPublished) return fetchPublishedResult(assessment)
    throw error
  }
}

const downloadAssessmentQuestionPaper = async (assessment) => {
  const { resultAssessment, questions } = await fetchQuestionPaper(assessment)
  if (!questions.length) {
    throw new Error('The question paper is not available for this assessment.')
  }
  // The college name and logo live in the faculty's assessment setup. If the paper
  // response omits any of it, take it from the list record the card already has.
  const listSetup = assessment.setup && typeof assessment.setup === 'object' ? assessment.setup : {}
  const paperSetup = resultAssessment.setup && typeof resultAssessment.setup === 'object' ? resultAssessment.setup : {}
  const setup = { ...listSetup }
  Object.entries(paperSetup).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined) setup[key] = value
  })
  await downloadQuestionPaperPdf({
    ...resultAssessment,
    setup,
    assessmentName: resultAssessment.assessmentName || assessment.assessmentName,
    logoPreview: resultAssessment.logoPreview || assessment.logoPreview,
    collegeLogoPreview: resultAssessment.collegeLogoPreview || assessment.collegeLogoPreview,
    collegeLogo: resultAssessment.collegeLogo || assessment.collegeLogo,
    questions,
    questionRows: questions,
  })
}

const handleViewAssessmentResults = async (assessment, onNavigate) => {
  if (!assessment || typeof window === 'undefined') return

  const assessmentId = getAssessmentId(assessment)
  const [{ payload, resultAssessment, questions }] = await Promise.all([
    fetchPublishedResult(assessment),
    import('./AssessmentEvaluationPage'),
  ])
  const student = payload?.student || {}
  const result = payload?.result || {}
  const attempt = payload?.attempt || {}

  const evaluationState = buildPublishedQuestionEvaluationState({
    questions,
    result,
    attempt,
    analytics: payload?.analytics,
  })
  const summary = summarizeEvaluationState(evaluationState)
  const obtainedMarks = Number(result.obtained_marks ?? attempt.obtained_marks ?? summary.obtained) || 0
  const maxMarks = Number(result.max_marks ?? attempt.max_marks ?? summary.maximum ?? resultAssessment.totalMarks) || 0
  const percentage = Number(result.percentage ?? attempt.percentage ?? summary.percentage) || (
    maxMarks ? Math.round((obtainedMarks / maxMarks) * 100) : 0
  )

  const selectedStudent = {
    id: student.user_id || student.id || resolveStudentId(assessment) || 'current-student',
    mongoId: student.id || '',
    userId: student.user_id || '',
    name: student.name || 'Student',
    attendance: 'P',
    attendanceStatus: 'Present',
    evalStatus: 'Completed',
    evaluationStatus: 'Completed',
    attemptStatus: attempt.status || 'submitted',
    attemptAnswers: attempt?.answers?.mcq || {},
    descriptiveAnswers: attempt?.answers?.descriptive || {},
    facultyEvaluation: result.faculty_evaluation && typeof result.faculty_evaluation === 'object'
      ? result.faculty_evaluation
      : {},
    serverResult: result,
    marks: obtainedMarks,
    obtainedMarks,
    maxMarks,
    percentage,
    attemptedQuestions: result.attempted_questions ?? summary.attempted,
    totalQuestions: result.total_questions ?? summary.total,
    submittedAt: attempt.submitted_at || null,
    resultPublished: true,
  }
  const selectedAssessment = {
    ...resultAssessment,
    analytics: payload?.analytics,
    resultPreparedAt: Date.now(),
    id: assessmentId,
    assessmentId,
    questions,
    questionRows: questions,
    resultStatus: 'Published',
    evaluationStatus: 'Published',
    resultPublished: true,
    students: [selectedStudent],
    liveResult: {
      obtainedMarks,
      maxMarks,
      percentage,
      attempted: selectedStudent.attemptedQuestions,
      total: selectedStudent.totalQuestions,
    },
  }

  window.sessionStorage.setItem(ASSESSMENT_EVALUATION_SELECTED_KEY, JSON.stringify(selectedAssessment))
  window.sessionStorage.setItem(ASSESSMENT_EVALUATION_STUDENT_KEY, JSON.stringify(selectedStudent))
  window.sessionStorage.setItem(ASSESSMENT_STUDENT_RESULT_SOURCE_KEY, 'my-assessment')

  const nowIso = new Date().toISOString()
  const sessions = readStorageObject('vx-student-exam-session')
  writeStorageObject('vx-student-exam-session', {
    ...sessions,
    [assessmentId]: {
      ...(sessions[assessmentId] || {}),
      [selectedStudent.id]: {
        loginTime: attempt.started_at || nowIso,
        submitTime: attempt.submitted_at || nowIso,
      },
    },
  })
  const submissions = readStorageObject('vx-student-exam-submission-status')
  writeStorageObject('vx-student-exam-submission-status', {
    ...submissions,
    [assessmentId]: {
      ...(submissions[assessmentId] || {}),
      [selectedStudent.id]: {
        status: 'Manual Submit',
        updatedAt: nowIso,
      },
    },
  })
  const evaluationStatuses = readStorageObject(`vx-assessment-student-evaluation-status:${assessmentId}`)
  writeStorageObject(`vx-assessment-student-evaluation-status:${assessmentId}`, {
    ...evaluationStatuses,
    [selectedStudent.id]: {
      status: 'Completed',
      markedEvaluated: true,
      updatedAt: nowIso,
    },
  })
  writeStorageObject(
    `vx-assessment-student-question-evaluation:${assessmentId}:${selectedStudent.id}`,
    evaluationState,
  )
  const attempts = readStorageObject('vx-online-proctored-exam-attempts')
  writeStorageObject('vx-online-proctored-exam-attempts', {
    ...attempts,
    [assessmentId]: {
      ...(attempts[assessmentId] || {}),
      [selectedStudent.id]: {
        answers: attempt?.answers?.mcq || {},
        descriptiveAnswers: attempt?.answers?.descriptive || {},
        isAssessmentSubmitted: true,
      },
    },
  })

  onNavigate?.(APP_PAGES.ASSESSMENT_STUDENT_RESULT)
}

const isOfflineAssessment = (assessment) => {
  const examMode = String(assessment?.examMode || '').toLowerCase()
  return Boolean(examMode) && examMode !== 'online'
}

const isOnlinePracticeAssessment = (assessment) => (
  String(assessment?.examMode || '').toLowerCase() === 'online'
  && String(assessment?.supervisionType || '').toLowerCase().includes('practice')
)

const isOnlineProctoredAssessment = (assessment) => {
  const supervisionType = String(assessment?.supervisionType || '').toLowerCase()
  return String(assessment?.examMode || '').toLowerCase() === 'online'
    && supervisionType.includes('proctored')
}

export default function AssessmentDashboardPage({ mode = 'dashboard', onNavigate }) {
  const isMyAssessment = mode === 'my-assessment'
  const navigationItems = isMyAssessment
    ? ['My Pages', 'My Assessment']
    : ['My Pages', 'Assessment', 'Dashboard']
  const [publishedAssessments, setPublishedAssessments] = useState([])
  const [assessmentSummary, setAssessmentSummary] = useState({
    total: 0,
    live: 0,
    upcoming: 0,
    completed: 0,
    absent: 0,
  })
  const [assessmentPage, setAssessmentPage] = useState(1)
  const [assessmentHasMore, setAssessmentHasMore] = useState(false)
  const [assessmentTotal, setAssessmentTotal] = useState(0)
  const [isAssessmentsLoadingMore, setIsAssessmentsLoadingMore] = useState(false)
  const [assessmentLoadError, setAssessmentLoadError] = useState('')
  const [isAssessmentsLoading, setIsAssessmentsLoading] = useState(true)
  const [scheduleNow, setScheduleNow] = useState(() => new Date())
  const [myAssessmentSearchValue, setMyAssessmentSearchValue] = useState('')
  const [myAssessmentFilters, setMyAssessmentFilters] = useState(MY_ASSESSMENT_FILTER_DEFAULTS)
  const [isMyAssessmentFilterOpen, setIsMyAssessmentFilterOpen] = useState(false)
  const [accessRequestNotice, setAccessRequestNotice] = useState(null)
  const [absentResultIds, setAbsentResultIds] = useState([])
  const [downloadingPaperId, setDownloadingPaperId] = useState(null)

  const handleDownloadQuestionPaper = async (assessment) => {
    if (downloadingPaperId) return
    setDownloadingPaperId(getAssessmentId(assessment))
    try {
      await downloadAssessmentQuestionPaper(assessment)
    } catch (error) {
      setAccessRequestNotice({
        title: 'Question Paper Unavailable',
        message: error?.message || 'Unable to prepare the question paper right now.',
      })
    } finally {
      setDownloadingPaperId(null)
    }
  }
  const assessmentListRequestId = useRef(0)
  const loadedAssessmentCountRef = useRef(6)
  const listInFlightRef = useRef(false)
  const listInFlightKeyRef = useRef('')
  const activeListFetchTabRef = useRef('')
  const publishedAssessmentsRef = useRef([])
  const aiResultPollsRef = useRef(new Map())
  publishedAssessmentsRef.current = publishedAssessments

  const handleResultError = (assessment, error) => {
    const isAbsent = /results are not available for absent students/i.test(error?.message || '')
    if (isAbsent) {
      setAbsentResultIds((ids) => [...new Set([...ids, getAssessmentId(assessment)])])
    }
    setAccessRequestNotice({
      title: isAbsent ? 'You were absent' : 'Result Unavailable',
      message: isAbsent
        ? 'You were absent for this assessment. Use the Question paper button to download the available question paper.'
        : error?.message || 'Unable to load this result right now.',
    })
  }

  const handleDownloadAbsentQuestionPaper = async (assessment) => {
    const assessmentId = getAssessmentId(assessment)
    if (!assessmentId || downloadingPaperId) return
    const token = getStudentAuthToken()
    if (!token) {
      setAccessRequestNotice({
        title: 'Sign in required',
        message: 'Please sign in again to download the question paper.',
      })
      return
    }
    setDownloadingPaperId(assessmentId)
    try {
      const response = await getNewUiQuestionPaper(token, assessmentId)
      const paper = response?.data || {}
      if (!Array.isArray(paper.questions) && !Array.isArray(paper.questionRows)) {
        throw new Error('Question paper is empty for this assessment.')
      }
      await downloadQuestionPaperPdf({
        ...assessment,
        ...paper,
        assessmentName: paper.assessmentName || assessment.assessmentName,
        examCategory: paper.examCategory || assessment.examCategory,
        academicYear: paper.academicYear || assessment.academicYear,
        assignTo: paper.assignTo || assessment.assignTo,
        totalDuration: paper.totalDuration || assessment.totalDuration,
        totalMarks: paper.totalMarks ?? assessment.totalMarks,
        collegeName: paper.collegeName || assessment.collegeName,
        collegeLogo: paper.collegeLogo || assessment.collegeLogo,
        collegeLogoPreview: paper.collegeLogoPreview || assessment.collegeLogoPreview,
        logoPreview: paper.logoPreview || assessment.logoPreview,
        questions: paper.questions || paper.questionRows || [],
        questionRows: paper.questionRows || paper.questions || [],
        sectionTitles: paper.sectionTitles || assessment.sectionTitles,
        sectionOrder: paper.sectionOrder || assessment.sectionOrder,
        setup: {
          ...(assessment.setup || {}),
          ...(paper.setup || {}),
        },
      })
    } catch (error) {
      setAccessRequestNotice({
        title: 'Download unavailable',
        message: error?.message || 'Unable to prepare the question paper. Please try again.',
      })
    } finally {
      setDownloadingPaperId(null)
    }
  }
  const activeListTab = myAssessmentFilters.status === 'all'
    ? 'all'
    : (myAssessmentFilters.status || 'all')

  const loadPublishedAssessments = async ({
    showLoader = false,
    append = false,
    page = 1,
    tab = activeListTab,
    limit = 6,
    force = false,
    background = false,
  } = {}) => {
    const token = getStudentAuthToken()
    if (!token) {
      setPublishedAssessments([])
      setAssessmentLoadError('Please sign in to view your assessments.')
      setIsAssessmentsLoading(false)
      return
    }
    const requestKey = `${tab}|${page}|${limit}|${append ? 'a' : 'r'}`
    // Drop duplicate in-flight calls for the same page (remount / HMR / tab re-entry).
    if (!force && !append && listInFlightRef.current && listInFlightKeyRef.current === requestKey) {
      return
    }
    const requestId = ++assessmentListRequestId.current
    listInFlightRef.current = true
    listInFlightKeyRef.current = requestKey
    if (showLoader && !append) setIsAssessmentsLoading(true)
    if (append) setIsAssessmentsLoadingMore(true)
    try {
      const studentId = resolveStudentId()
      if (!append) clearCrossUserExamCache(studentId)
      const response = await getNewUiAssessments(token, {
        tab,
        page,
        limit,
        includeSummary: true,
      })
      if (requestId !== assessmentListRequestId.current) return
      const nextAssessments = (response?.data || []).map(normalizePublishedAssessment)
      // After faculty Resume & Extend, clear stale local Violation / Request Sent locks.
      nextAssessments.forEach((assessment) => {
        const result = assessment?.result && typeof assessment.result === 'object' ? assessment.result : {}
        const unlocked = Boolean(
          result.invigilator_lock_cleared
          || result.resume_unlocked_at
          || (
            result.invigilator_lock
            && result.invigilator_lock.active === false
            && (Number(result.extended_minutes) > 0 || result.last_faculty_action)
          )
        )
        if (unlocked) {
          clearStudentExamLockLocal(assessment, resolveStudentId(assessment) || studentId)
        }
      })
      setPublishedAssessments((current) => {
        const next = append ? [...current, ...nextAssessments] : nextAssessments
        loadedAssessmentCountRef.current = Math.max(6, next.length)
        return next
      })
      if (response?.summary && typeof response.summary === 'object') {
        setAssessmentSummary((current) => ({ ...current, ...response.summary }))
      }
      setAssessmentPage(Number(response?.page) || page)
      setAssessmentHasMore(Boolean(response?.hasMore))
      setAssessmentTotal(Number(response?.total) || nextAssessments.length)
      setAssessmentLoadError('')
      if (!append) activeListFetchTabRef.current = tab
    } catch (error) {
      if (requestId !== assessmentListRequestId.current) return
      if (!append && !background) {
        setPublishedAssessments([])
        setAssessmentLoadError(error?.message || 'Unable to load assessments.')
      }
    } finally {
      if (requestId === assessmentListRequestId.current) {
        listInFlightRef.current = false
        listInFlightKeyRef.current = ''
        setIsAssessmentsLoading(false)
        if (append) setIsAssessmentsLoadingMore(false)
      }
    }
  }
  const studentOnlineAssessments = publishedAssessments.filter((assessment) => {
    if (isOfflineAssessment(assessment)) return true
    return isOnlinePracticeAssessment(assessment)
      || isOnlineProctoredAssessment(assessment)
      || !String(assessment?.supervisionType || '').trim()
  })
  const myAssessmentMetrics = [
    {
      key: 'all',
      label: 'Total Assessments',
      count: assessmentSummary.total || 0,
      icon: ClipboardList,
      tone: 'total',
    },
    {
      key: 'live',
      label: 'Live Assessment',
      count: assessmentSummary.live || 0,
      icon: Activity,
      tone: 'live',
    },
    {
      key: 'upcoming',
      label: 'Upcoming',
      count: assessmentSummary.upcoming || 0,
      icon: CalendarClock,
      tone: 'upcoming',
    },
    {
      key: 'completed',
      label: 'Completed',
      count: assessmentSummary.completed || 0,
      icon: BadgeCheck,
      tone: 'completed',
    },
  ]
  const activeMyAssessmentFilterCount = Object.values(myAssessmentFilters).filter((value) => value !== 'all').length
  const hasMyAssessmentFilter = activeMyAssessmentFilterCount > 0
  const hasMyAssessmentSearch = Boolean(myAssessmentSearchValue.trim())
  // Status tab is server-filtered; keep only search/supervision/examType on the loaded page.
  const filteredOnlineAssessments = sortAssessmentsByStatusPriority(studentOnlineAssessments.filter((assessment) => {
    const searchText = [
      assessment.assessmentName,
      assessment.examCategory,
      assessment.assignTo,
      assessment.examMode,
      assessment.examType,
      assessment.supervisionType,
      assessment.startDate,
      formatDisplayDate(assessment.startDate),
      assessment.startTime,
    ].filter(Boolean).join(' ').toLowerCase()
    const searchMatches = !hasMyAssessmentSearch || searchText.includes(myAssessmentSearchValue.trim().toLowerCase())
    const examType = String(assessment.examType || '').toLowerCase()
    const supervisionType = String(assessment.supervisionType || '').toLowerCase()

    return (
      searchMatches
      && (myAssessmentFilters.supervision === 'all' || supervisionType.includes(myAssessmentFilters.supervision))
      && (myAssessmentFilters.examType === 'all' || examType === myAssessmentFilters.examType)
    )
  }), scheduleNow)

  const clearMyAssessmentSearchFilters = () => {
    setMyAssessmentSearchValue('')
    if (myAssessmentFilters.status !== 'all') activeListFetchTabRef.current = ''
    setMyAssessmentFilters(MY_ASSESSMENT_FILTER_DEFAULTS)
    setIsMyAssessmentFilterOpen(false)
  }

  const startAssessmentNow = async (assessment, resumeDirectly = false) => {
    if (!assessment) return
    const isPracticeAssessment = isOnlinePracticeAssessment(assessment)
    const isProctoredAssessment = isOnlineProctoredAssessment(assessment)
    const examMode = String(assessment?.examMode || '').toLowerCase()
    if (!isPracticeAssessment && !isProctoredAssessment && examMode && examMode !== 'online') return
    const isOnlineProctoredFlow = isProctoredAssessment
    const storageKey = isOnlineProctoredFlow
      ? ONLINE_PROCTORED_EXAM_STORAGE_KEY
      : ONLINE_PRACTICE_EXAM_STORAGE_KEY
    const destinationPage = isOnlineProctoredFlow
      ? APP_PAGES.ONLINE_PROCTORED_EXAM
      : APP_PAGES.ONLINE_PRACTICE_EXAM

    try {
      const userAgent = window.navigator.userAgent || ''
      const isMobileOrTablet = /Android|iPhone|iPad|iPod|Tablet|Surface|Kindle|Silk/i.test(userAgent)
        || (/Macintosh|MacIntel/i.test(userAgent + ' ' + window.navigator.platform) && window.navigator.maxTouchPoints > 1)
      if (resumeDirectly && isOnlineProctoredFlow && !isMobileOrTablet && !document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen({ navigationUI: 'hide' })
      }
      // Prepare only — admin Login Time is stamped when student confirms start on exam page.
      const response = await startNewUiAssessment(
        getStudentAuthToken(),
        getAssessmentId(assessment),
        { confirmStart: false },
      )
      rememberServerNow(response?.data?.serverNow)
      assessment = normalizePublishedAssessment(response?.data || assessment)
      assessment.resumeDirectly = resumeDirectly
      const stored = writeExamSessionAssessment(storageKey, assessment)
      if (!stored.ok) {
        setAccessRequestNotice({
          title: 'Unable to Start',
          message: 'Browser storage is full. Clear site data for this app and try again.',
        })
        return
      }
    } catch (error) {
      setAccessRequestNotice({
        title: 'Unable to Start',
        message: error?.message || 'Unable to start this assessment right now.',
      })
      return
    }

    // Fullscreen / Firefox checks happen on the exam start page after Start click.
    if (typeof onNavigate === 'function') {
      onNavigate(destinationPage, assessment)
      return
    }

    navigateToAssessmentExam(assessment)
  }

  const handleStartAssessment = (assessment) => {
    if (!assessment) return
    const scheduleStatus = getPublishedAssessmentScheduleStatus(assessment, scheduleNow)
    if (scheduleStatus?.type === 'upcoming') {
      if (scheduleStatus.lobbyOpen || isExamLobbyOpen(assessment, scheduleNow)) {
        startAssessmentNow(assessment)
        return
      }
      setAccessRequestNotice({
        title: 'Lobby not open yet',
        message: 'Exam lobby opens 15 minutes before the start time.',
      })
      return
    }
    if (['completed', 'closed'].includes(scheduleStatus?.type)) {
      if (assessment.resultPublished) {
        handleViewAssessmentResults(assessment, onNavigate).catch((error) => {
          handleResultError(assessment, error)
        })
      } else {
        setAccessRequestNotice({
          title: 'Unable to Start',
          message: 'Assessment window has ended',
        })
      }
      return
    }
    const lockState = isOnlineProctoredAssessment(assessment)
      ? getStudentAssessmentLockState(assessment, resolveStudentId(assessment), scheduleNow)
      : null
    if (lockState?.isLocked) {
      if (!lockState.accessRequested) handleRequestAccess(assessment)
      return
    }

    startAssessmentNow(assessment, Boolean(lockState?.canResumeAfterExtend))
  }

  const handleRequestAccess = (assessment) => {
    if (!assessment) return
    if (isAbsentAssessment(assessment)
      || absentResultIds.includes(getAssessmentId(assessment))
      || getPublishedAssessmentScheduleStatus(assessment, new Date())?.type === 'completed') return
    const requested = requestProctorAccess(assessment, resolveStudentId(assessment))
    setPublishedAssessments((current) => [...current])
    setAccessRequestNotice({
      title: requested ? 'Request Sent' : 'Request Failed',
      message: requested
        ? 'Your violation request has been sent to the invigilator.'
        : 'Unable to send request right now. Please try again shortly.',
    })
  }

  useEffect(() => {
    if (!accessRequestNotice) return undefined
    const timeoutId = window.setTimeout(() => setAccessRequestNotice(null), 1800)
    return () => window.clearTimeout(timeoutId)
  }, [accessRequestNotice])

  useEffect(() => {
    if (!isMyAssessment) return undefined

    const token = getStudentAuthToken()
    if (!token) {
      setPublishedAssessments([])
      setAssessmentLoadError('Please sign in to view your assessments.')
      setIsAssessmentsLoading(false)
      return undefined
    }

    // Fetch only when the active tab changes — never re-hit the same tab in a loop.
    const alreadyLoadedTab = activeListFetchTabRef.current === activeListTab
    const sameTabInFlight = listInFlightRef.current
      && String(listInFlightKeyRef.current).startsWith(`${activeListTab}|`)
    if (!alreadyLoadedTab && !sameTabInFlight) {
      loadPublishedAssessments({
        showLoader: true,
        page: 1,
        append: false,
        tab: activeListTab,
      })
    } else if (alreadyLoadedTab) {
      setIsAssessmentsLoading(false)
    }

    setScheduleNow(new Date(serverNowMs()))
    const intervalId = window.setInterval(() => {
      setScheduleNow(new Date(serverNowMs()))
    }, 1000)

    // AI polling is bounded; live invigilator unlocks retain their eight-second cadence.
    let lastListPollAt = Date.now()
    let refreshOnVisible = false
    const refreshWaitingCards = () => {
      if (document.hidden) return
      const now = Date.now()
      const studentId = resolveStudentId()
      let waitingForUnlock = false
      const activeAiPolls = []
      publishedAssessmentsRef.current.forEach((assessment) => {
        const id = getAssessmentId(assessment)
        const excluded = isOfflineAssessment(assessment) || isAbsentAssessment(assessment)
        const aiStatus = String(assessment.aiEvaluationStatus || '').toLowerCase()
        const terminalAiStatus = ['failed', 'completed', 'complete', 'success', 'succeeded', 'cancelled', 'canceled'].includes(aiStatus)
        const evaluating = !excluded && !assessment.resultPublished && !terminalAiStatus
          && (assessment.isEvaluating === true || ['queued', 'running'].includes(aiStatus))
        if (evaluating) {
          if (!aiResultPollsRef.current.has(id)) {
            aiResultPollsRef.current.set(id, { startedAt: now, lastPollAt: now })
          }
          activeAiPolls.push(aiResultPollsRef.current.get(id))
        } else {
          aiResultPollsRef.current.delete(id)
        }
        if (excluded || !isOnlineProctoredAssessment(assessment)
          || getPublishedAssessmentScheduleStatus(assessment, new Date(serverNowMs()))?.type === 'completed') return
        const lock = getStudentAssessmentLockState(assessment, studentId)
        if (lock?.isLocked || lock?.accessRequested) waitingForUnlock = true
      })
      const aiPollDue = activeAiPolls.some(({ startedAt, lastPollAt }) => {
        const elapsed = now - startedAt
        return elapsed < 300000 && now - lastPollAt >= (elapsed < 60000 ? 8000 : 30000)
      })
      if (listInFlightRef.current || (!refreshOnVisible && !aiPollDue
        && !(waitingForUnlock && now - lastListPollAt >= 8000))) return
      refreshOnVisible = false
      lastListPollAt = now
      activeAiPolls.forEach((poll) => { poll.lastPollAt = now })
      loadPublishedAssessments({
        showLoader: false,
        page: 1,
        append: false,
        tab: activeListTab,
        limit: Math.max(6, loadedAssessmentCountRef.current || 6),
        force: true,
        background: true,
      })
    }
    const handleListVisibility = () => {
      if (document.hidden) return
      refreshOnVisible = true
      refreshWaitingCards()
    }
    refreshWaitingCards()
    const unlockPollId = window.setInterval(refreshWaitingCards, 1000)
    document.addEventListener('visibilitychange', handleListVisibility)

    return () => {
      window.clearInterval(intervalId)
      window.clearInterval(unlockPollId)
      document.removeEventListener('visibilitychange', handleListVisibility)
    }
  }, [isMyAssessment, activeListTab])

  return (
    <section className={`vx-content assessment-page ${isMyAssessment ? 'is-my-assessment assessment-refresh' : ''}`.trim()}>
      <div className="assessment-page-shell">
        <PageNavigationHeader items={navigationItems} />

        {isMyAssessment ? (
          <>
            {isAssessmentsLoading ? (
              <div className="my-assessment-loading" role="status" aria-live="polite" aria-busy="true">
                <section className="my-assessment-metrics is-skeleton" aria-hidden="true">
                  {[0, 1, 2, 3].map((index) => (
                    <div key={index} className="my-assessment-metric-card is-skeleton-card">
                      <span className="my-assessment-skeleton-block is-icon" />
                      <span className="my-assessment-metric-copy">
                        <span className="my-assessment-skeleton-block is-count" />
                        <span className="my-assessment-skeleton-block is-label" />
                      </span>
                    </div>
                  ))}
                </section>
                <section className="assessment-create-draft-shell assessment-create-published-shell my-assessment-published-shell is-skeleton" aria-hidden="true">
                  <div className="assessment-create-card-heading">
                    <span className="my-assessment-skeleton-block is-heading" />
                  </div>
                  <div className="assessment-create-draft-grid my-assessment-published-grid">
                    {[0, 1, 2].map((index) => (
                      <article key={index} className="assessment-create-draft-card assessment-create-published-card is-skeleton-card">
                        <span className="my-assessment-skeleton-block is-title" />
                        <span className="my-assessment-skeleton-block is-subtitle" />
                        <span className="my-assessment-skeleton-block is-row" />
                        <span className="my-assessment-skeleton-block is-details" />
                        <span className="my-assessment-skeleton-block is-action" />
                      </article>
                    ))}
                  </div>
                </section>
              </div>
            ) : (
              <>
            <AssessmentOverview
              error={assessmentLoadError}
              items={sortAssessmentsByStatusPriority(studentOnlineAssessments, scheduleNow).flatMap((assessment) => {
                const status = getPublishedAssessmentScheduleStatus(assessment, scheduleNow)
                const locked = isOnlineProctoredAssessment(assessment)
                  && getStudentAssessmentLockState(assessment, resolveStudentId(assessment), scheduleNow)?.isLocked
                if (locked || isOfflineAssessment(assessment) || assessment.resultPublished || !['live', 'upcoming'].includes(status?.type)) return []
                return [{ assessment, isLive: status.type === 'live', scheduleLabel: status.type === 'live'
                  ? 'Available now' : `${formatDisplayDate(assessment.startDate)} at ${formatAssessmentClockTime(assessment.startTime)}` }]
              })}
              onStart={handleStartAssessment}
            />
            <section className="my-assessment-metrics" aria-label="My assessment metrics">
              {myAssessmentMetrics.map((metric) => {
                const Icon = metric.icon
                const isActive = metric.key === 'all'
                  ? myAssessmentFilters.status === 'all'
                  : myAssessmentFilters.status === metric.key

                return (
                  <button
                    type="button"
                    key={metric.key}
                    className={`my-assessment-metric-card is-${metric.tone} ${isActive ? 'is-active' : ''}`.trim()}
                      onClick={() => {
                      const nextStatus = metric.key === 'all' || myAssessmentFilters.status === metric.key
                        ? 'all'
                        : metric.key
                      if (nextStatus === myAssessmentFilters.status) return
                      activeListFetchTabRef.current = ''
                      setMyAssessmentFilters((current) => ({
                        ...current,
                        status: nextStatus,
                      }))
                    }}
                    aria-pressed={isActive}
                  >
                    <span className="my-assessment-metric-icon" aria-hidden="true">
                      <Icon size={16} strokeWidth={2.3} />
                    </span>
                    <span className="my-assessment-metric-copy">
                      <strong>{metric.count}</strong>
                      <span>{metric.label}</span>
                    </span>
                  </button>
                )
              })}
            </section>

            <section className="assessment-create-draft-shell assessment-create-published-shell my-assessment-published-shell" aria-label="My online assessments">
              <div className="assessment-create-card-heading">
                {(assessmentSummary.total > 0 || studentOnlineAssessments.length > 0 || isAssessmentsLoading) ? (
                  <div className="assessment-create-published-toolbar my-assessment-toolbar">
                    <div className="assessment-status-chips" role="group" aria-label="Filter assessments by status">
                      {myAssessmentMetrics.map((metric) => {
                        const Icon = metric.icon
                        return <button key={metric.key} type="button"
                          aria-pressed={myAssessmentFilters.status === metric.key}
                          onClick={() => {
                            if (myAssessmentFilters.status === metric.key) return
                            activeListFetchTabRef.current = ''
                            setMyAssessmentFilters((current) => ({ ...current, status: metric.key }))
                          }}>
                          <Icon size={14} aria-hidden="true" />
                          {metric.key === 'all' ? 'All' : metric.key === 'live' ? 'Live' : metric.label}
                          <span>{metric.count}</span>
                        </button>
                      })}
                    </div>
                    <label className="assessment-create-published-search">
                      <Search size={15} strokeWidth={2.2} aria-hidden="true" />
                      <input
                        type="search"
                        value={myAssessmentSearchValue}
                        placeholder="Search my assessments..."
                        onChange={(event) => setMyAssessmentSearchValue(event.target.value)}
                      />
                    </label>
                    <span className="assessment-create-published-filter-wrap">
                      <button
                        type="button"
                        className={`assessment-create-published-filter-btn ${hasMyAssessmentFilter ? 'is-active' : ''}`.trim()}
                        onClick={() => setIsMyAssessmentFilterOpen((current) => !current)}
                        aria-expanded={isMyAssessmentFilterOpen}
                      >
                        <ListFilter size={15} strokeWidth={2.3} />
                        Filter
                        {hasMyAssessmentFilter ? <em>{activeMyAssessmentFilterCount}</em> : null}
                      </button>
                      {isMyAssessmentFilterOpen ? (
                        <span className="assessment-create-published-filter-popover" role="dialog" aria-label="My assessment filters">
                          {MY_ASSESSMENT_FILTER_GROUPS.map((group) => (
                            <label key={group.key}>
                              <span>{group.label}</span>
                              <select
                                value={myAssessmentFilters[group.key]}
                                onChange={(event) => {
                                  const nextValue = event.target.value
                                  if (group.key === 'status' && nextValue !== myAssessmentFilters.status) {
                                    activeListFetchTabRef.current = ''
                                  }
                                  setMyAssessmentFilters((current) => ({ ...current, [group.key]: nextValue }))
                                }}
                              >
                                {group.options.map((option) => (
                                  <option key={option.value} value={option.value}>{option.label}</option>
                                ))}
                              </select>
                            </label>
                          ))}
                          <span className="assessment-create-published-filter-actions">
                            <button type="button" onClick={() => {
                              if (myAssessmentFilters.status !== 'all') activeListFetchTabRef.current = ''
                              setMyAssessmentFilters(MY_ASSESSMENT_FILTER_DEFAULTS)
                            }}>
                              Reset
                            </button>
                            <button type="button" className="is-primary" onClick={() => setIsMyAssessmentFilterOpen(false)}>
                              Apply
                            </button>
                          </span>
                        </span>
                      ) : null}
                    </span>
                    {(hasMyAssessmentSearch || hasMyAssessmentFilter) ? (
                      <button type="button" className="assessment-create-published-clear-btn" onClick={clearMyAssessmentSearchFilters}>
                        <X size={14} strokeWidth={2.3} />
                        Clear
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>
              {studentOnlineAssessments.length ? (
                <div className="assessment-create-draft-grid my-assessment-published-grid">
                  {filteredOnlineAssessments.length ? filteredOnlineAssessments.map((assessment) => {
                    const isPracticeExam = String(assessment.supervisionType || '').toLowerCase().includes('practice')
                    const isProctoredExam = String(assessment.supervisionType || '').toLowerCase().includes('proctored')
                    const SupervisionIcon = isPracticeExam ? EyeOff : Monitor
                    const scheduleStatus = getPublishedAssessmentScheduleStatus(assessment, scheduleNow)
                    const lockState = isProctoredExam ? getStudentAssessmentLockState(assessment, resolveStudentId(assessment), scheduleNow) : null
                    const hasLockState = Boolean(lockState?.isLocked)
                    const assessmentId = getAssessmentId(assessment)
                    const isAbsent = isAbsentAssessment(assessment) || absentResultIds.includes(assessmentId)
                    const canDownloadAbsentPaper = Boolean(
                      isAbsent
                      && (assessment.questionPaperAvailable || assessment.resultPublished)
                    )
                    const isPreparingPaper = downloadingPaperId === assessmentId
                    const isSystemClosedPractice = isPracticeExam && assessment.auto_closed === true
                    const systemClosedAt = isSystemClosedPractice && assessment.auto_closed_at ? new Date(assessment.auto_closed_at) : null
                    const systemClosedLabel = systemClosedAt && Number.isFinite(systemClosedAt.getTime())
                      ? systemClosedAt.toLocaleString('en-GB', {
                        timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true,
                      }) : ''
                    const isPracticeInProgress = isPracticeExam && !isAbsent && !isSystemClosedPractice
                      && !assessment.resultPublished && assessment.studentStatus === 'in_progress'
                      && scheduleStatus?.type === 'live'
                    const practiceClosesLabel = isPracticeInProgress
                      ? new Date(scheduleNow.getTime() + scheduleStatus.remainingMs).toLocaleString('en-GB', {
                        timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true,
                      }) : ''
                    const canResumeAfterExtend = Boolean(
                      !hasLockState
                      && lockState?.canResumeAfterExtend
                      && scheduleStatus?.type === 'live'
                    )
                    const cardStatus = isAbsent
                      ? { type: 'absent', label: 'You were absent' }
                      : hasLockState && scheduleStatus?.type !== 'completed'
                      ? { type: 'violation', label: 'Violation' }
                      : canResumeAfterExtend
                      ? { type: 'live', label: 'Time Extended' }
                      : scheduleStatus
                    const isViolationCard = cardStatus?.type === 'violation'
                    const isClosedPractice = isPracticeExam && cardStatus?.type === 'closed'
                    const isOfflineExam = isOfflineAssessment(assessment)
                    const isAwaitingResults = isOfflineExam
                      ? !assessment.resultPublished
                      : (
                        cardStatus?.type === 'completed'
                        && !assessment.resultPublished
                      )
                    // AI is marking this student's answers right after submit (Auto Publish ON).
                    // Waiting cards refresh every 8 s, so this turns into View Result automatically.
                    const isEvaluatingResults = !isOfflineExam
                      && !isAbsent
                      && isAwaitingResults
                      && assessment.isEvaluating === true
                    const lobbyOpen = Boolean(
                      scheduleStatus?.type === 'upcoming'
                      && (scheduleStatus.lobbyOpen || isExamLobbyOpen(assessment, scheduleNow))
                    )
                    const isStartDisabled = isAbsent
                      ? !canDownloadAbsentPaper || isPreparingPaper
                      : (isOfflineExam
                        ? !assessment.resultPublished
                        : isViolationCard
                          ? Boolean(lockState?.accessRequested)
                          : (scheduleStatus?.type === 'upcoming' && !lobbyOpen) || isAwaitingResults || (isClosedPractice && !assessment.resultPublished))
                    const actionLabel = isAbsent
                      ? canDownloadAbsentPaper
                        ? (isPreparingPaper ? 'Preparing…' : 'Download PDF')
                        : 'Awaiting Results'
                      : isClosedPractice && !assessment.resultPublished
                      ? 'Exam closed'
                      : isEvaluatingResults
                      ? 'Evaluating…'
                      : isAwaitingResults
                      ? 'Awaiting Results'
                      : isOfflineExam || cardStatus?.type === 'completed' || isClosedPractice
                        ? 'View Result'
                        : isViolationCard
                          ? lockState?.accessRequested ? 'Request Sent' : 'Request Access'
                          : canResumeAfterExtend || isPracticeInProgress
                            ? 'Resume Exam'
                            : lobbyOpen
                              ? 'Enter Lobby'
                              : 'Start Assessment'
                    const actionClass = isAbsent
                      ? (canDownloadAbsentPaper ? 'results' : 'awaiting')
                      : isAwaitingResults
                      ? 'awaiting'
                      : isOfflineExam || cardStatus?.type === 'completed' || isClosedPractice
                        ? 'results'
                        : isViolationCard
                          ? 'request'
                          : canResumeAfterExtend
                            ? 'start'
                            : 'start'
                    const practiceStart = getAssessmentStartAt(assessment)
                    const extensionMinutes = Number(assessment.extendedMinutes ?? assessment.extended_minutes ?? 0) || 0
                    const configuredSeconds = assessment.baseTotalDuration ? parseDurationToSeconds(assessment.baseTotalDuration) + extensionMinutes * 60 : parseDurationToSeconds(assessment.totalDuration)
                    const extendedEnd = parseExtendedEndAt(assessment.extendedEndAt || assessment.extended_end_at || assessment.setup?.extendedEndAt)
                    const explicitEnd = assessment.endTime ? applyAssessmentTime(parseAssessmentDate(assessment.endDate || assessment.startDate), assessment.endTime) : null
                    const practiceEnd = extendedEnd || explicitEnd
                    const totalPracticeSeconds = practiceStart && practiceEnd && practiceEnd >= practiceStart
                      ? (practiceEnd.getTime() - practiceStart.getTime()) / 1000 + (extendedEnd ? 0 : extensionMinutes * 60) : configuredSeconds || null
                    const fullDuration = formatPracticeDuration(configuredSeconds || totalPracticeSeconds)
                    const durationValue = !isPracticeExam && !isOfflineExam && scheduleStatus?.type === 'live'
                      ? formatAssessmentRemainingTime(scheduleStatus.remainingMs)
                      : (fullDuration !== '-' ? fullDuration : (assessment.totalDuration || assessment.baseTotalDuration || '-'))
                    const durationLabel = !isPracticeExam && !isOfflineExam && scheduleStatus?.type === 'live' ? 'Remaining Time' : 'Total Duration'

                    return (
                      <article
                        key={assessment.id}
                        data-assessment-status={cardStatus?.type}
                        className={`assessment-create-draft-card assessment-create-published-card ${cardStatus?.type === 'live' ? 'is-live' : ''} ${cardStatus?.type === 'upcoming' ? 'is-upcoming' : ''}`.trim()}
                      >
                        <div className="assessment-create-published-head">
                          <span className="assessment-card-symbol" aria-hidden="true"><SupervisionIcon size={20} /></span>
                          <div>
                            <strong>{assessment.assessmentName || 'Untitled Assessment'}</strong>
                            <small>{assessment.examCategory || '-'} / {assessment.assignTo || '-'}</small>
                          </div>
                        </div>
                        <span className="assessment-create-published-status-row">
                          <span className={`assessment-create-published-status ${isOfflineExam ? 'is-offline' : 'is-online'}`}>
                            {String(assessment.examMode || '-').replace(/^./, (letter) => letter.toUpperCase())}
                          </span>
                          {!isOfflineExam && (
                            <span className={`assessment-create-published-supervision ${isPracticeExam ? 'is-practice' : 'is-proctored'}`}>
                              <SupervisionIcon size={13} strokeWidth={2.3} />
                              {String(assessment.supervisionType || '-').replace(/^./, (letter) => letter.toUpperCase())}
                            </span>
                          )}
                        </span>
                        <div className="assessment-create-published-details" aria-label="Published assessment details">
                          <span><strong>{formatDisplayDate(assessment.startDate)}</strong><em>Start date</em></span>
                          <span><strong>{formatAssessmentClockTime(assessment.startTime)}</strong><em>Start time</em></span>
                          <span><strong>{durationValue}</strong><em>{durationLabel}</em></span>
                          {isPracticeExam && scheduleStatus?.type === 'live' && <span><strong>{formatPracticeDuration(scheduleStatus.remainingMs / 1000)}</strong><em>Remaining time</em></span>}
                          <span><strong>{deriveAssessmentEndDateLabel(assessment)}</strong><em>End date</em></span>
                          <span><strong>{assessment.totalMarks ?? '-'}</strong><em>Total marks</em></span>
                          <span><strong>{assessment.examType || '-'}</strong><em>Exam type</em></span>
                        </div>
                        {isSystemClosedPractice ? <p role="status">Closed at the end time. Your saved answers were submitted.{systemClosedLabel && ` Closed ${systemClosedLabel} IST.`}</p> : null}
                        <div className="assessment-create-draft-footer assessment-create-published-footer">
                          <div className="my-assessment-card-top-status">
                            {cardStatus ? (
                              <span className={`assessment-create-published-schedule-badge is-${cardStatus.type}`}>
                                {lobbyOpen && isProctoredExam && !isOfflineExam && !isStartDisabled && !isViolationCard ? 'Lobby is open.' : cardStatus.label}
                                {isViolationCard && lockState?.accessRequested ? (
                                  <Hand size={12} strokeWidth={2.4} aria-label="Access requested" />
                                ) : null}
                              </span>
                            ) : null}
                            {isPracticeInProgress && (
                              <details className="my-assessment-exam-info" onBlur={(event) => {
                                if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false
                              }} onKeyDown={(event) => {
                                if (event.key === 'Escape') event.currentTarget.open = false
                              }}>
                                <summary aria-label="Exam info" title="Exam info"><Info size={16} aria-hidden="true" /></summary>
                                <p>Submit to get your result.<br />Closes {practiceClosesLabel}.</p>
                              </details>
                            )}
                          </div>
                          {isAbsent ? (
                            <button
                              type="button"
                              className="my-assessment-card-paper"
                              disabled={downloadingPaperId !== null}
                              aria-busy={downloadingPaperId === getAssessmentId(assessment)}
                              title="Download question paper (PDF)"
                              onClick={() => handleDownloadQuestionPaper(assessment)}
                            >
                              <Download size={14} strokeWidth={2.3} aria-hidden="true" />
                              {downloadingPaperId === getAssessmentId(assessment) ? 'Preparing…' : 'Question paper'}
                            </button>
                          ) : null}
                          {!isAbsent && <button
                            type="button"
                            className={`my-assessment-card-action is-${actionClass} ${cardStatus?.type === 'live' ? 'is-live' : ''}`}
                            disabled={isStartDisabled}
                            aria-busy={isPreparingPaper || undefined}
                            onClick={() => {
                              if (isAbsent) {
                                if (!canDownloadAbsentPaper || isPreparingPaper) return
                                handleDownloadAbsentQuestionPaper(assessment)
                                return
                              }
                              if (isOfflineExam) {
                                if (!assessment.resultPublished) return
                                handleViewAssessmentResults(assessment, onNavigate).catch((error) => {
                                  handleResultError(assessment, error)
                                })
                                return
                              }
                              if (isAwaitingResults) return
                              if (cardStatus?.type === 'completed' || isClosedPractice) {
                                handleViewAssessmentResults(assessment, onNavigate).catch((error) => {
                                  handleResultError(assessment, error)
                                })
                                return
                              }
                              if (isViolationCard) {
                                handleRequestAccess(assessment)
                                return
                              }
                              handleStartAssessment(assessment)
                            }}
                          >
                            {isAbsent && canDownloadAbsentPaper ? (
                              <>
                                <Download size={14} strokeWidth={2.3} aria-hidden="true" />
                                {actionLabel}
                              </>
                            ) : actionLabel}
                          </button>}
                        </div>
                      </article>
                    )
                  }) : (
                    <div className="assessment-create-placeholder my-assessment-empty-state">
                      <p>No assessments match your search.</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="assessment-create-placeholder">
                  <p>{assessmentLoadError || 'No assigned online assessments available.'}</p>
                </div>
              )}
              {(assessmentHasMore || studentOnlineAssessments.length > 0) && !assessmentLoadError ? (
                <div className="assessment-load-more my-assessment-load-more">
                  <span role="status">
                    Showing {studentOnlineAssessments.length} of {assessmentTotal || assessmentSummary.total || studentOnlineAssessments.length} assessments
                  </span>
                  {assessmentHasMore ? (
                    <button
                      type="button"
                      className="tool-btn"
                      disabled={isAssessmentsLoadingMore}
                      onClick={() => loadPublishedAssessments({
                        showLoader: false,
                        append: true,
                        page: assessmentPage + 1,
                        tab: activeListTab,
                      })}
                    >
                      {isAssessmentsLoadingMore ? 'Loading…' : 'Load more'}
                    </button>
                  ) : null}
                </div>
              ) : null}
            </section>
              </>
            )}
            {accessRequestNotice ? (
              <div className="my-assessment-request-access-overlay" role="presentation">
                <section className="my-assessment-request-access-modal" role="dialog" aria-modal="true" aria-labelledby="my-assessment-request-title">
                  <span className="my-assessment-request-icon" aria-hidden="true">
                    <ShieldCheck size={22} strokeWidth={2.3} />
                  </span>
                  <h2 id="my-assessment-request-title">{accessRequestNotice.title}</h2>
                  <p>{accessRequestNotice.message}</p>
                </section>
              </div>
            ) : null}
          </>
        ) : (
          <>
            <section className="assessment-page-hero">
              <span className="assessment-page-kicker">Assessment</span>
              <h1>Dashboard</h1>
              <p>Use this dashboard for assessment-only analytics and workflow status, separate from the existing summary dashboards.</p>
            </section>

            <section className="assessment-page-grid" aria-label="Assessment dashboard overview">
              {dashboardCards.map((item) => {
                const Icon = item.icon
                return (
                  <article key={item.title} className="assessment-page-card">
                    <span className="assessment-page-card-icon" aria-hidden="true">
                      <Icon size={18} strokeWidth={2} />
                    </span>
                    <strong>{item.title}</strong>
                    <p>{item.description}</p>
                  </article>
                )
              })}
            </section>
          </>
        )}
      </div>
    </section>
  )
}


/**
 * Presentation only, adapted from the Sathish assessment carousel.
 * @param {{items: Array<{assessment: {id: string|number, assessmentName?: string,
 * examCategory?: string, assignTo?: string}, isLive: boolean, scheduleLabel: string}>,
 * onStart: (assessment: Object) => void, error?: string}} props
 * The parent supplies API records, eligibility and the existing start handler.
 */
function AssessmentOverview({ items, onStart, error = '' }) {
  const [selectedId, setSelectedId] = useState(null)
  const [focused, setFocused] = useState(false)
  const [pausedByEnvironment, setPausedByEnvironment] = useState(true)
  useEffect(() => {
    const update = () => setPausedByEnvironment(document.hidden)
    update()
    document.addEventListener('visibilitychange', update)
    return () => {
      document.removeEventListener('visibilitychange', update)
    }
  }, [])
  const index = Math.max(0, items.findIndex(({ assessment }) => assessment.id === selectedId))
  const item = items[index]
  const nextId = items.length > 1 ? items[(index + 1) % items.length].assessment.id : null
  const paused = focused || pausedByEnvironment
  useEffect(() => {
    if (paused || nextId === null) return undefined
    const timer = window.setTimeout(() => setSelectedId(nextId), 5000)
    return () => window.clearTimeout(timer)
  }, [nextId, paused])

  return <div className="assessment-overview">
    <header className="assessment-introduction">
      <span className="assessment-eyebrow">My learning</span>
      <h1>My assessments</h1>
      <p>Find your assigned exams, check their status and view your results.</p>
    </header>
    <aside className="assessment-featured" aria-label="Featured assessments" aria-roledescription="carousel"
      onPointerDown={() => setFocused(false)}
      onFocusCapture={(event) => setFocused(event.target.matches(':focus-visible'))}
      onKeyDownCapture={() => setFocused(true)}
      onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false) }}>
      <div className="assessment-featured-top">
        <span className="assessment-featured-label">{error ? 'Assessments unavailable' : item?.isLive ? 'Ready to start' : 'Your next assessment'}</span>
        {items.length > 1 && <div className="assessment-featured-dots" role="group" aria-label="Choose featured assessment">
          {items.map(({ assessment }, position) => <button type="button" key={assessment.id}
            aria-label={`Show assessment ${position + 1}: ${assessment.assessmentName || 'Assigned assessment'}`}
            aria-pressed={position === index} onClick={() => setSelectedId(assessment.id)}><span /></button>)}
        </div>}
      </div>
      <div className="assessment-featured-slide" aria-live={paused ? 'polite' : 'off'} aria-atomic="true">
        <h2>{error ? 'Unable to load assessments' : item ? item.assessment.assessmentName || 'Assigned assessment' : "You’re all caught up"}</h2>
        <p>{error || (item ? `${item.assessment.examCategory || 'Assessment'} · ${item.assessment.assignTo || 'Assigned to you'}` : 'Your next available assessment will appear here. Review existing assessments below.')}</p>
        {item && !error && <div className="assessment-featured-footer">
          <span>{item.scheduleLabel}</span>
          {item.isLive ? <button type="button" onClick={() => onStart(item.assessment)}>Start assessment <span aria-hidden="true">→</span></button> : (
            <span className="assessment-featured-upcoming" role="status">
              <span className="assessment-featured-action-size" aria-hidden="true">Start assessment <span>&rarr;</span></span>
              <span className="assessment-featured-upcoming-text">Upcoming</span>
            </span>
          )}
        </div>}
      </div>
    </aside>
  </div>
}
