const isCorrectToDraftDecision = (value) => {
  if (value === true || value === 'true' || value === 1) return 'right'
  if (value === false || value === 'false' || value === 0) return 'wrong'
  return ''
}

const pickEvalRowBySequence = (rows, sequence, indexFallback) => {
  if (!Array.isArray(rows) || !rows.length) return null
  const seqNum = Number(sequence)
  const bySeq = rows.find((row) => Number(row?.sequence) === seqNum)
  if (bySeq) return bySeq
  return rows[indexFallback] ?? null
}

const IST_TIME_ZONE = 'Asia/Kolkata'

/** Stored schedule values without a zone are UTC instants. Always read them as IST. */
function parseScheduleInstant(iso) {
  const raw = String(iso || '').trim()
  if (!raw) return NaN
  const normalized = raw.includes('T') ? raw : raw.replace(' ', 'T')
  const hasZone = /(?:z|[+-]\d{2}:?\d{2})$/i.test(normalized)
  return Date.parse(hasZone ? normalized : `${normalized}Z`)
}

/** Parse scheduled open time. The clock shown to learners is IST. */
export function parseSkillScheduleTimestamp({ opensIso, schedDateRaw, schedTimeRaw, schedMerRaw }) {
  if (opensIso) {
    const parsed = parseScheduleInstant(opensIso)
    if (Number.isFinite(parsed)) return parsed
  }
  if (!schedDateRaw || !schedTimeRaw) return 0
  const timeParts = String(schedTimeRaw).trim().split(':')
  let hour = Number.parseInt(timeParts[0], 10)
  const minute = Number.parseInt(timeParts[1] || '0', 10)
  const second = Number.parseInt(timeParts[2] || '0', 10)
  const mer = String(schedMerRaw || '').trim().toUpperCase()
  if ((mer === 'AM' || mer === 'PM') && hour <= 12) {
    if (mer === 'PM' && hour !== 12) hour += 12
    if (mer === 'AM' && hour === 12) hour = 0
  }
  const dateParts = String(schedDateRaw).trim().split('-')
  if (dateParts.length !== 3) return 0
  const year = Number.parseInt(dateParts[0], 10)
  const month = Number.parseInt(dateParts[1], 10) - 1
  const day = Number.parseInt(dateParts[2], 10)
  if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) return 0
  if (Number.isNaN(hour) || Number.isNaN(minute)) return 0
  const safeSecond = Number.isNaN(second) ? 0 : second
  return Date.UTC(year, month, day, hour, minute, safeSecond, 0)
}

/** Local instant for the date and time printed on a card (en-GB date, 12-hour time). */
export function parseDisplayedScheduleLocal(dateText, timeText) {
  const dateRaw = String(dateText || '').replace(/\u00a0|\u202f/g, ' ').trim()
  const timeRaw = String(timeText || '').replace(/\u00a0|\u202f/g, ' ').trim()
  if (!dateRaw || !timeRaw) return 0
  if (dateRaw.toLowerCase() === 'not set' || timeRaw.toLowerCase() === 'not set') return 0
  const dateMatch = dateRaw.match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})$/)
  const timeMatch = timeRaw.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?$/i)
  if (!dateMatch || !timeMatch) return 0
  const day = Number(dateMatch[1])
  const month = Number(dateMatch[2])
  const year = Number(dateMatch[3])
  let hour = Number(timeMatch[1])
  const minute = Number(timeMatch[2])
  const second = Number(timeMatch[3] || 0)
  const mer = String(timeMatch[4] || '').toUpperCase()
  if (mer === 'PM' && hour < 12) hour += 12
  if (mer === 'AM' && hour === 12) hour = 0
  const ts = new Date(year, month - 1, day, hour, minute, second, 0).getTime()
  return Number.isFinite(ts) ? ts : 0
}

/** Whether a skill activity card should stay locked until its scheduled open time. */
export function resolveActivityScheduleState(item, nowMs = Date.now()) {
  const attemptNum = Number(item?.attemptNumber) >= 1
    ? Number(item.attemptNumber)
    : (Number.parseInt(String(item?.attemptCount ?? '').split('/')[0]?.trim(), 10) || 1)
  let openTs = typeof item?.scheduledAt === 'number' && item.scheduledAt > 0
    ? item.scheduledAt
    : parseSkillScheduleTimestamp({
      opensIso: item?.scheduledOpensIso
        ?? item?.assignment_schedule_start_at_snapshot
        ?? item?.skill_remedial_opens_at
        ?? null,
      schedDateRaw: item?.scheduledDateRaw ?? item?.assignment_schedule_date_snapshot,
      schedTimeRaw: item?.scheduledTimeRaw ?? item?.assignment_schedule_time_snapshot,
      schedMerRaw: item?.scheduledMeridiemRaw ?? item?.assignment_schedule_meridiem_snapshot,
    })
  if (attemptNum >= 2) {
    const shownTs = parseDisplayedScheduleLocal(item?.scheduledDate, item?.scheduledTime)
    if (shownTs > 0) openTs = openTs > 0 ? Math.max(openTs, shownTs) : shownTs
    // Stay on the countdown only until the clock on the card. After that, Start Activity.
    const isLocked = !openTs || nowMs < openTs
    return { openTs, isLocked, isReady: Boolean(openTs) && !isLocked }
  }
  const timeBasedLocked = openTs > 0 && nowMs < openTs
  const apiLockedNoTime = Boolean(item?.scheduleLocked) && !openTs
  const isLocked = timeBasedLocked || apiLockedNoTime
  return { openTs, isLocked, isReady: !isLocked }
}

export function formatSkillOpenCountdown(openTs, nowMs = Date.now()) {
  if (!openTs) return ''
  const ms = openTs - nowMs
  if (ms <= 0) return ''
  const totalSec = Math.floor(ms / 1000)
  const days = Math.floor(totalSec / 86400)
  const hours = Math.floor((totalSec % 86400) / 3600)
  const minutes = Math.floor((totalSec % 3600) / 60)
  const seconds = totalSec % 60
  if (days > 0) return `${days}d ${hours} hr ${minutes} min ${seconds} sec`
  if (hours > 0) return `${hours} hr ${minutes} min ${seconds} sec`
  if (minutes > 0) return `${minutes} min ${seconds} sec`
  return `${seconds} sec`
}

/** Format ISO or assigned_date for activity cards (IST, en-GB). */
export function formatSkillActivityDate(iso) {
  if (!iso) return 'Not set'
  const parsed = parseScheduleInstant(iso)
  const d = new Date(parsed)
  if (!Number.isNaN(d.getTime())) {
    return d.toLocaleDateString('en-GB', { timeZone: IST_TIME_ZONE })
  }
  const raw = String(iso).split(',')[0].trim()
  const [day, month, year] = raw.split('/').map((p) => Number.parseInt(p, 10))
  if (day && month && year) {
    return new Date(year, month - 1, day).toLocaleDateString('en-GB')
  }
  return 'Not set'
}

/** Format scheduled time for activity cards (12-hour, no seconds). */
export function formatSkillActivityTime(iso, timeStr, meridiem) {
  const formatClock = (date, timeZone) => date.toLocaleTimeString('en-US', {
    ...(timeZone ? { timeZone } : {}),
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })

  if (timeStr) {
    const parts = String(timeStr).trim().split(':')
    let h = Number.parseInt(parts[0], 10)
    const m = Number.parseInt(parts[1] || '0', 10)
    const s = Number.parseInt(parts[2] || '0', 10)
    if (!Number.isNaN(h) && !Number.isNaN(m)) {
      const mer = String(meridiem || '').trim().toUpperCase()
      if ((mer === 'AM' || mer === 'PM') && h <= 12) {
        if (mer === 'PM' && h !== 12) h += 12
        if (mer === 'AM' && h === 12) h = 0
      }
      const d = new Date(2000, 0, 1, h, m, Number.isNaN(s) ? 0 : s)
      return formatClock(d)
    }
  }
  if (iso) {
    const d = new Date(parseScheduleInstant(iso))
    if (!Number.isNaN(d.getTime())) {
      return formatClock(d, IST_TIME_ZONE)
    }
  }
  return ''
}

/**
 * Maps GET /user/skillAssessmentActivities row → MySkillActivityPage card item.
 */
export function mapSkillAssessmentApiRow(row) {
  if (!row || typeof row !== 'object') return null

  const attemptNo = Number(row.attempt_count) >= 1 ? Number(row.attempt_count) : 1
  const schedDateRaw = attemptNo > 1 ? null : (row.assignment_schedule_date_snapshot ?? null)
  const schedTimeRaw = attemptNo > 1 ? null : (row.assignment_schedule_time_snapshot ?? null)
  const schedMerRaw = attemptNo > 1 ? null : (row.assignment_schedule_meridiem_snapshot ?? null)
  // Attempt 1: assignment schedule. Attempt 2+: remedial window only.
  const opensIso =
    attemptNo > 1
      ? (row.skill_remedial_opens_at ?? null)
      : (row.assignment_schedule_start_at_snapshot ?? null)

  const lr = row.learner && typeof row.learner === 'object' ? row.learner : {}

  const scheduledTime = attemptNo > 1 && !row.skill_remedial_opens_at
    ? 'Not set'
    : formatSkillActivityTime(opensIso, schedTimeRaw, schedMerRaw)
  const scheduledDate = schedDateRaw
    ? formatSkillActivityDate(`${schedDateRaw}T12:00:00`)
    : (opensIso ? formatSkillActivityDate(opensIso) : (attemptNo > 1 ? 'Not set' : formatSkillActivityDate(row.assigned_date)))

  return {
    id: row.activity_id,
    activityId: row.activity_id,
    assignmentRowId: row.assignment_row_id,
    title: row.activity_name ?? 'Activity',
    type: row.activity_type ?? 'Activity',
    status: row.dashboard_status ?? 'Assigned',
    completed: Boolean(row.completed),
    resultsPublished: Boolean(row.results_published),
    action: row.results_published && row.completed
      ? 'View Results'
      : (row.action_label ?? (row.completed ? 'Awaiting results' : 'Start Activity')),
    tone:
      row.action_tone === 'primary'
        ? 'primary'
        : row.action_tone === 'secondary'
          ? 'secondary'
          : 'ghost',
    attemptCount: `${row.attempt_count ?? 1} / ${row.attempt_count ?? 1}`,
    /** Numeric attempt for API calls (detail / exam must match card). */
    attemptNumber: attemptNo,
    createdDate: formatSkillActivityDate(row.assigned_date),
    scheduledDate,
    scheduledTime,
    scheduledDateRaw: schedDateRaw,
    scheduledTimeRaw: schedTimeRaw,
    scheduledMeridiemRaw: schedMerRaw,
    scheduledAt: parseSkillScheduleTimestamp({
      opensIso,
      schedDateRaw,
      schedTimeRaw,
      schedMerRaw,
    }),
    scheduledOpensIso: opensIso,
    scheduleLocked: Boolean(row.schedule_locked),
    nextAttemptStatus: row.schedule_locked ? 'scheduled' : '',
    resultsPublished: Boolean(row.results_published),
    checklistOnly: row.checklist_only === true,
    learner: row.learner,
    studentName: lr.name ?? null,
    studentRegisterId: lr.register_id ?? null,
    yearLabel: resolveSkillYearLabel(lr.year, lr.year_name ?? lr.yearName),
    sectionLabel: lr.section ?? null,
  }
}

/**
 * Maps assignment detail answers (ordered list) + exam layout → ProgressTrackingPage answers shape.
 * Order matches StudentExamPage submit: questions → each form response → scaffolding
 * (same as medsy-backend submit_student_answer_for_activity).
 */
export function buildAnswersFromAssignmentDetail(detailAnswers, examMapped) {
  const list = Array.isArray(detailAnswers) ? detailAnswers : []
  const modules = examMapped?.examData?.modules ?? {}
  const assignContent = examMapped?.examData?.assignContent ?? {}
  const useQuestions = assignContent.question !== false && Array.isArray(modules.questions)
  const useForm = Boolean(assignContent.form) && Array.isArray(modules.form) && modules.form.length > 0
  const useScaffolding = Boolean(assignContent.scaffolding) && Array.isArray(modules.scaffolding)

  const questions = useQuestions ? modules.questions : []
  const forms = useForm ? modules.form : []
  const scaffolding = useScaffolding ? modules.scaffolding : []

  let idx = 0
  const take = () => {
    const row = list[idx]
    idx += 1
    return row
  }

  const out = { questions: {}, forms: {}, scaffolding: {} }
  const questionMarks = {}
  const questionStatuses = {}
  const formMarks = {}
  const formStatuses = {}
  const scaffoldingMarks = {}
  const scaffoldingStatuses = {}

  questions.forEach((q, i) => {
    const id = q.id ?? `question-${i + 1}`
    const row = take()
    const rawAnswer = row?.student_answer ?? row?.studentAnswer ?? row?.answer ?? ''
    out.questions[id] = String(rawAnswer).trim() || 'Not answered'
    const rawMark = row?.mark ?? row?.obtained_mark ?? row?.obtainedMark
    if (row != null && rawMark != null && rawMark !== '') {
      questionMarks[id] = Number(rawMark)
    }
    if (row?.status) questionStatuses[id] = String(row.status)
  })

  forms.forEach((form, fi) => {
    const responses = Array.isArray(form.responses) ? form.responses : []
    responses.forEach((response, ri) => {
      const rid = response.id ?? response.key ?? `${form.id ?? `form-${fi}`}-resp-${ri + 1}`
      const row = take()
      const rawAnswer = row?.student_answer ?? row?.studentAnswer ?? row?.answer ?? ''
      out.forms[rid] = String(rawAnswer).trim() || 'Not answered'
      const rawMark = row?.mark ?? row?.obtained_mark ?? row?.obtainedMark
      if (row != null && rawMark != null && rawMark !== '') {
        formMarks[rid] = Number(rawMark)
      }
      if (row?.status) formStatuses[rid] = String(row.status)
    })
  })

  scaffolding.forEach((q, i) => {
    const id = q.id ?? `scaffold-${i + 1}`
    const row = take()
    const rawAnswer = row?.student_answer ?? row?.studentAnswer ?? row?.answer ?? ''
    out.scaffolding[id] = String(rawAnswer).trim() || 'Not answered'
    const rawMark = row?.mark ?? row?.obtained_mark ?? row?.obtainedMark
    if (row != null && rawMark != null && rawMark !== '') {
      scaffoldingMarks[id] = Number(rawMark)
    }
    if (row?.status) scaffoldingStatuses[id] = String(row.status)
  })

  return {
    ...out,
    questionMarks,
    questionStatuses,
    formMarks,
    formStatuses,
    scaffoldingMarks,
    scaffoldingStatuses,
  }
}

/** Map faculty evaluation rows → ProgressTrackingPage evaluationDraft (checklist included). */
export function buildEvaluationDraftFromApiEvaluation(evaluation, examMapped) {
  if (!evaluation || typeof evaluation !== 'object') return {}
  const modules = examMapped?.examData?.modules ?? {}
  const checklistRows = evaluation.checklist_evaluations ?? evaluation.checklistEvaluations ?? []
  const formRows = evaluation.form_evaluations ?? evaluation.formEvaluations ?? []
  const scaffoldRows = evaluation.scaffolded_evaluations ?? evaluation.scaffoldedEvaluations ?? []
  if (!checklistRows.length && !formRows.length && !scaffoldRows.length) return {}

  const checklistDecisions = {}
  const checklistMarks = {}
  const checklistRemarks = {}
  ;(modules.checklist ?? []).forEach((item, index) => {
    const itemId = item.id ?? `checklist-${index + 1}`
    const row = pickEvalRowBySequence(checklistRows, item.sequence ?? index + 1, index)
    if (!row) return
    checklistDecisions[itemId] = isCorrectToDraftDecision(row.is_correct ?? row.isCorrect)
    checklistMarks[itemId] = row.mark != null && row.mark !== '' ? Number(row.mark) : 0
    checklistRemarks[itemId] = row.remarks != null ? String(row.remarks) : ''
  })

  const formDecisions = {}
  const formMarks = {}
  const formRemarks = {}
  ;(modules.form ?? []).forEach((item, index) => {
    const itemId = item.id ?? `form-${index + 1}`
    const row = pickEvalRowBySequence(formRows, item.sequence ?? index + 1, index)
    if (!row) return
    formDecisions[itemId] = isCorrectToDraftDecision(row.is_correct ?? row.isCorrect)
    formMarks[itemId] = row.mark != null && row.mark !== '' ? Number(row.mark) : 0
    formRemarks[itemId] = row.remarks != null ? String(row.remarks) : ''
  })

  const scaffoldingDecisions = {}
  const scaffoldingMarks = {}
  const scaffoldingRemarks = {}
  const manualQuestionDecisions = {}
  const manualQuestionMarks = {}
  const manualQuestionRemarks = {}
  const imageDecisions = {}
  const imageMarks = {}
  const imageRemarks = {}
  let scaffoldIndex = 0
  ;(modules.scaffolding ?? []).forEach((item, index) => {
    const itemId = item.id ?? `scaffold-${index + 1}`
    const row = pickEvalRowBySequence(scaffoldRows, item.sequence ?? scaffoldIndex + 1, scaffoldIndex)
    scaffoldIndex += 1
    if (!row) return
    const markVal = row.mark != null && row.mark !== '' ? Number(row.mark) : 0
    const decision = isCorrectToDraftDecision(row.is_correct ?? row.isCorrect)
    const remarks = row.remarks != null ? String(row.remarks) : ''
    scaffoldingDecisions[itemId] = decision
    scaffoldingMarks[itemId] = markVal
    scaffoldingRemarks[itemId] = remarks
  })

  const activityType = String(examMapped?.type ?? examMapped?.activityType ?? '').toLowerCase()
  const questionKey = activityType === 'image' ? 'image' : 'manualQuestion'
  const questionDecisions = questionKey === 'image' ? imageDecisions : manualQuestionDecisions
  const questionMarksMap = questionKey === 'image' ? imageMarks : manualQuestionMarks
  const questionRemarksMap = questionKey === 'image' ? imageRemarks : manualQuestionRemarks
  ;(modules.questions ?? []).forEach((item, index) => {
    const itemId = item.id ?? `question-${index + 1}`
    const row = pickEvalRowBySequence(activityType === 'image' ? formRows : scaffoldRows, item.sequence ?? index + 1, index)
    if (!row) return
    questionDecisions[itemId] = isCorrectToDraftDecision(row.is_correct ?? row.isCorrect)
    questionMarksMap[itemId] = row.mark != null && row.mark !== '' ? Number(row.mark) : 0
    questionRemarksMap[itemId] = row.remarks != null ? String(row.remarks) : ''
  })

  return {
    checklistDecisions,
    checklistMarks,
    checklistRemarks,
    formDecisions,
    formMarks,
    formRemarks,
    scaffoldingDecisions,
    scaffoldingMarks,
    scaffoldingRemarks,
    manualQuestionDecisions,
    manualQuestionMarks,
    manualQuestionRemarks,
    imageDecisions,
    imageMarks,
    imageRemarks,
  }
}

/** Resolve learner year label (display name, not internal key). */
export function resolveSkillYearLabel(rawYear, yearName) {
  const name = String(yearName ?? '').trim()
  if (name) return name
  const raw = String(rawYear ?? '').trim()
  if (!raw) return ''
  if (/year/i.test(raw) || raw.includes(' ')) return raw
  return raw
}
