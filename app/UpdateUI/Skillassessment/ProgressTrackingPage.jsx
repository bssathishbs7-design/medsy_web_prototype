import { useEffect, useMemo, useState } from 'react'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import DownloadIcon from '@mui/icons-material/Download'
import MenuBookIcon from '@mui/icons-material/MenuBook'
import NotesIcon from '@mui/icons-material/Notes'
import '../../css-styles/css/Skillassessment/my-skills.css'

const muiIcon =
  (Icon) =>
  ({ size = 16, strokeWidth, sx, ...props }) =>
    <Icon sx={{ fontSize: size, ...sx }} {...props} />

const ArrowLeft = muiIcon(ArrowBackIcon)
const BadgeCheck = muiIcon(AssignmentTurnedInIcon)
const BookOpenCheck = muiIcon(MenuBookIcon)
const CalendarDays = muiIcon(CalendarMonthIcon)
const Download = muiIcon(DownloadIcon)
const FileText = muiIcon(NotesIcon)

const formatPercent = (value) => {
  const clamped = Math.min(Math.max(Number(value ?? 0), 0), 100)
  return `${clamped.toFixed(1).replace(/\.0$/, '')}%`
}

const formatMarks = (value) => {
  const numericValue = Number(value ?? 0)

  if (Number.isNaN(numericValue)) return '0'
  if (Number.isInteger(numericValue)) return String(numericValue)

  return numericValue.toFixed(2).replace(/\.?0+$/, '')
}

const formatDisplayDate = (value) => {
  if (!value) return 'Not set'

  const normalized = String(value)
  const parsedDate = /^\d{1,2}\/\d{1,2}\/\d{4}/.test(normalized.trim()) ? new Date(NaN) : new Date(normalized)

  if (!Number.isNaN(parsedDate.getTime())) {
    return new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(parsedDate)
  }

  const rawDate = normalized.split(',')[0].trim()
  const [day, month, year] = rawDate.split('/').map((part) => Number.parseInt(part, 10))

  if (!day || !month || !year) return normalized

  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(year, month - 1, day))
}

const getTypeToneClass = (value = '') => `is-${String(value).toLowerCase().replace(/\s+/g, '-')}`

const normalizeResultToken = (value) => String(value ?? '').trim().toLowerCase()

const formatStudentResultLabel = (decision, obtainedMarks = 0, totalMarks = 0) => {
  const token = normalizeResultToken(decision)
  if (token === 'right' || token === 'correct' || token.includes('correct') || token === 'completed' || token === 'meets' || token === 'pass') {
    return { label: 'Correct', tone: 'is-correct' }
  }
  if (token === 'wrong' || token.includes('incorrect') || token.includes('not') || token === 'remedial' || token === 'repeat') {
    return { label: 'Incorrect', tone: 'is-incorrect' }
  }
  const obtained = Number(obtainedMarks) || 0
  const total = Number(totalMarks) || 0
  if (total > 0 && obtained >= total) return { label: 'Correct', tone: 'is-correct' }
  if (token) return { label: 'Incorrect', tone: 'is-incorrect' }
  if (total > 0) return { label: 'Incorrect', tone: 'is-incorrect' }
  return { label: 'Incorrect', tone: 'is-incorrect' }
}

const normalizePdfText = (value) => String(value ?? '')
  .normalize('NFKD')
  .replace(/[^\x20-\x7E]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim()

const escapePdfText = (value) => normalizePdfText(value)
  .replace(/\\/g, '\\\\')
  .replace(/\(/g, '\\(')
  .replace(/\)/g, '\\)')

const sanitizeFileName = (value) => normalizePdfText(value)
  .replace(/[^a-z0-9]+/gi, '-')
  .replace(/^-+|-+$/g, '')
  .toLowerCase()
  || 'activity-result'

const wrapPdfText = (value, maxLength = 58) => {
  const words = normalizePdfText(value).split(' ').filter(Boolean)
  const lines = []

  words.forEach((word) => {
    const currentLine = lines[lines.length - 1] ?? ''
    const nextLine = currentLine ? `${currentLine} ${word}` : word

    if (nextLine.length <= maxLength) {
      if (lines.length) lines[lines.length - 1] = nextLine
      else lines.push(nextLine)
      return
    }

    lines.push(word.length > maxLength ? `${word.slice(0, maxLength - 1)}-` : word)
  })

  return lines.length ? lines : ['-']
}

const buildSimplePdf = ({ title, rows }) => {
  const pageWidth = 595.28
  const pageHeight = 841.89
  const margin = 48
  const tableWidth = pageWidth - margin * 2
  const labelWidth = 150
  const valueX = margin + labelWidth
  const content = []
  let y = pageHeight - margin

  const addText = ({ text, x, y: textY, size = 10, color = '0.08 0.18 0.14' }) => {
    content.push(`${color} rg BT /F1 ${size} Tf ${x} ${textY} Td (${escapePdfText(text)}) Tj ET`)
  }

  addText({ text: title, x: margin, y: y - 18, size: 18 })
  y -= 48

  rows.forEach(([label, value]) => {
    const valueLines = wrapPdfText(value)
    const rowHeight = Math.max(28, valueLines.length * 13 + 14)
    const bottomY = y - rowHeight

    content.push(`0.965 0.985 0.975 rg ${margin} ${bottomY} ${labelWidth} ${rowHeight} re f`)
    content.push(`0.86 0.91 0.88 RG ${margin} ${bottomY} ${tableWidth} ${rowHeight} re S`)
    content.push(`0.86 0.91 0.88 RG ${valueX} ${bottomY} m ${valueX} ${y} l S`)
    addText({ text: label, x: margin + 12, y: y - 18, size: 10, color: '0.29 0.41 0.36' })
    valueLines.forEach((line, index) => {
      addText({ text: line, x: valueX + 12, y: y - 18 - (index * 13), size: 10, color: '0.08 0.18 0.14' })
    })

    y = bottomY
  })

  const stream = content.join('\n')
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>\nendobj\n`,
    `4 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  ]
  const header = '%PDF-1.4\n'
  const offsets = []
  let body = header

  objects.forEach((object) => {
    offsets.push(body.length)
    body += object
  })

  const xrefOffset = body.length
  const xrefRows = offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n `).join('\n')

  return `${body}xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${xrefRows}\ntrailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`
}

const downloadPdf = ({ fileName, title, rows }) => {
  const pdf = buildSimplePdf({ title, rows })
  const blob = new Blob([pdf], { type: 'application/pdf' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = `${sanitizeFileName(fileName)}.pdf`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

const buildDomainBadges = (item = {}) => {
  const badges = []

  if (item.cognitive || item.domain === 'Cognitive') {
    badges.push({ label: `COG ${item.cognitive ?? 'Yes'}`, tone: 'is-domain-cognitive' })
  }

  if (item.affective) {
    badges.push({ label: `AFF ${item.affective}`, tone: 'is-domain-affective' })
  }

  if (item.psychomotor || item.domain === 'Psychomotor') {
    badges.push({ label: `PSY ${item.psychomotor ?? 'Yes'}`, tone: 'is-domain-psychomotor' })
  }

  return badges
}

/**
 * Expand a selected choice letter using the question's options.
 * @param {string} answer Student response.
 * @param {Object|Array} options Options keyed by letter or ordered in an array.
 * @returns {string} Letter and option text, or the original response.
 */
const formatChoiceAnswer = (answer, options) => {
  if (!options || typeof options !== 'object') return answer
  const selected = String(answer ?? '').trim().replace(/[).:\s]/g, '').toUpperCase()
  const entries = Array.isArray(options)
    ? options.map((value, index) => [String.fromCharCode(65 + index), value])
    : Object.entries(options)
  for (const [key, option] of entries) {
    const choice = option && typeof option === 'object' ? option : null
    const letter = String(choice?.key ?? (choice?.label && /^[a-z]$/i.test(String(choice.value ?? '')) ? choice.value : key)).trim().toUpperCase()
    const text = choice ? choice.label ?? choice.text ?? choice.content ?? choice.value : option
    if (letter === selected && (typeof text === 'string' || typeof text === 'number') && String(text).trim()) {
      const optionText = String(text).trim()
      const prefix = optionText.match(/^([a-z])[.)]\s+/i)
      return `${letter} :- ${prefix?.[1].toUpperCase() === letter ? optionText.slice(prefix[0].length) : optionText}`
    }
  }
  return answer
}

const resolveCorrectAnswer = (item = {}) => (
  item.answer_key
  ?? item.answerKey
  ?? item.correctAnswer
  ?? item.correct_answer
  ?? item.expectedAnswer
  ?? item.expected_answer
  ?? item.modelAnswer
  ?? item.model_answer
  ?? item.correctOption
  ?? item.correct_option
  ?? item.correctResponse
  ?? item.correct_response
  ?? ''
)

const normalizeChoiceValue = (value) => String(value ?? '')
  .trim()
  .replace(/[).:\s]/g, '')
  .toUpperCase()

/**
 * Replaces fill-in-the-blank placeholders with the student's submitted answers.
 * Multiple answers separated by a pipe are inserted in order.
 * @param {string} question Question text containing blank placeholders.
 * @param {string} answer Submitted student answer.
 * @returns {string} Question text with submitted answers in its blanks.
 */
const fillQuestionBlanks = (question, answer) => {
  const answers = String(answer ?? '')
    .split('|')
    .map((value) => value.trim())
    .filter(Boolean)
  let answerIndex = 0

  return String(question ?? '').replace(/_{2,}|-{3,}|—+/g, () => answers[answerIndex++] || '—')
}

const getResultOptions = (options) => (Array.isArray(options) ? options : []).map((option, index) => ({
  value: String(option?.value ?? option?.key ?? String.fromCharCode(65 + index)),
  label: String(option?.label ?? option?.text ?? option?.value ?? ''),
}))

const buildActivityItems = (resultRecord) => {
  const activitySource = resultRecord?.evaluationRecord?.assignment ?? resultRecord?.evaluationRecord ?? resultRecord ?? {}
  const modules = activitySource?.examData?.modules ?? resultRecord?.examData?.modules ?? {}
  const assignContent = activitySource?.examData?.assignContent
    ?? resultRecord?.examData?.assignContent
    ?? {}
  const answers = resultRecord?.answers ?? {}
  const evaluationDraft = resultRecord?.latestCompletedRow?.evaluationDraft ?? {}
  // Published checklist rows include the evaluated text even when the template is empty.
  const checklistResults = resultRecord?.assignmentDetail?.checklist_result
  const publishedChecklistItems = Array.isArray(checklistResults) ? checklistResults.map((item, index) => {
    const state = formatStudentResultLabel(item.is_correct === true ? 'right' : item.is_correct === false ? 'wrong' : '', item.mark, item.max_marks)
    const text = item.question ?? `Checklist Item ${item.sequence ?? index + 1}`
    return {
      id: item.id ?? `checklist-${item.sequence ?? index + 1}`,
      type: 'checklist',
      sectionLabel: 'checklist',
      label: text,
      prompt: text,
      marks: Number(item.max_marks) || 0,
      obtainedMarks: Number(item.mark) || 0,
      decision: state.label,
      decisionTone: state.tone,
      remarks: item.remarks ?? '',
      isCritical: Boolean(item.is_critical),
      tags: [],
      domains: buildDomainBadges(item),
      options: [],
    }
  }) : []

  const getItemState = (type, itemId, item = {}) => {
    if (type === 'checklist') {
      return {
        decision: evaluationDraft.checklistDecisions?.[itemId] ?? '',
        marks: evaluationDraft.checklistMarks?.[itemId] ?? 0,
        remarks: evaluationDraft.checklistRemarks?.[itemId] ?? '',
      }
    }

    if (type === 'form') {
      const responseIds = (item.responses ?? []).map((r) => r.id ?? r.key).filter(Boolean)
      const apiSum = responseIds.reduce((sum, rid) => sum + (Number(answers.formMarks?.[rid]) || 0), 0)
      const draftSum = responseIds.reduce((sum, rid) => sum + (Number(evaluationDraft.formMarks?.[rid]) || 0), 0)
      const marksVal = draftSum || apiSum
        || Number(evaluationDraft.formMarks?.[itemId])
        || Number(answers.formMarks?.[itemId])
        || 0
      const statusPick = responseIds.map((rid) => answers.formStatuses?.[rid]).find(Boolean)
      return {
        decision: evaluationDraft.formDecisions?.[itemId] ?? statusPick ?? '',
        marks: marksVal,
        remarks: evaluationDraft.formRemarks?.[itemId] ?? '',
      }
    }

    if (type === 'scaffolding') {
      const apiM = answers.scaffoldingMarks?.[itemId]
      return {
        decision: evaluationDraft.scaffoldingDecisions?.[itemId] ?? '',
        marks: evaluationDraft.scaffoldingMarks?.[itemId] ?? apiM ?? 0,
        remarks: evaluationDraft.scaffoldingRemarks?.[itemId] ?? '',
      }
    }

    if (type === 'image') {
      const apiM = answers.questionMarks?.[itemId]
      return {
        decision: evaluationDraft.imageDecisions?.[itemId] ?? answers.questionStatuses?.[itemId] ?? '',
        marks: evaluationDraft.imageMarks?.[itemId] ?? apiM ?? 0,
        remarks: evaluationDraft.imageRemarks?.[itemId] ?? '',
      }
    }

    if (type === 'question') {
      const apiM = answers.questionMarks?.[itemId]
      return {
        decision: evaluationDraft.manualQuestionDecisions?.[itemId] ?? answers.questionStatuses?.[itemId] ?? '',
        marks: evaluationDraft.manualQuestionMarks?.[itemId] ?? apiM ?? 0,
        remarks: evaluationDraft.manualQuestionRemarks?.[itemId] ?? '',
      }
    }

    return {
      decision: evaluationDraft.manualQuestionDecisions?.[itemId] ?? '',
      marks: evaluationDraft.manualQuestionMarks?.[itemId] ?? 0,
      remarks: evaluationDraft.manualQuestionRemarks?.[itemId] ?? '',
    }
  }

  const resolveAnswer = (type, item) => {
    if (type === 'form') {
      const responses = (item.responses ?? []).map((response) => ({
        label: response.label ?? response.key ?? 'Response',
        value: answers.forms?.[response.id ?? response.key ?? ''] ?? 'Not answered',
      }))

      return responses.length
        ? responses.map((response) => response.value).join(' | ')
        : 'Not answered'
    }

    if (type === 'scaffolding') return answers.scaffolding?.[item.id] ?? 'Not answered'
    if (type === 'checklist') return answers.questions?.[item.id] ?? answers.scaffolding?.[item.id] ?? 'Checklist review'
    if (type === 'image') return answers.questions?.[item.id] ?? 'Not answered'

    return answers.questions?.[item.id] ?? 'Not answered'
  }

  const defaultItemId = (type, index) => {
    if (type === 'image' || type === 'question') return `question-${index + 1}`
    if (type === 'scaffolding') return `scaffold-${index + 1}`
    if (type === 'form') return `form-${index + 1}`
    if (type === 'checklist') return `checklist-${index + 1}`
    return `${type}-${index + 1}`
  }

  const buildItems = (items = [], type, fallbackLabel) => items.map((item, index) => {
    const itemId = item.id ?? defaultItemId(type, index)
    const state = getItemState(type, itemId, item)
    const rawDecision = String(state.decision ?? '').trim()
    const resultLabel = formatStudentResultLabel(rawDecision, state.marks, item.marks)
    const studentAnswer = resolveAnswer(type, { ...item, id: itemId })
    const correctAnswer = resolveCorrectAnswer(item)

    return {
      id: itemId,
      type,
      label: item.label ?? item.text ?? item.questionText ?? `${fallbackLabel} ${index + 1}`,
      prompt: item.prompt ?? item.questionText ?? item.text ?? `${fallbackLabel} ${index + 1}`,
      answer: formatChoiceAnswer(studentAnswer, item.options),
      correctAnswer: formatChoiceAnswer(correctAnswer, item.options),
      studentAnswerValue: studentAnswer,
      correctAnswerValue: correctAnswer,
      options: getResultOptions(item.options),
      marks: Number(item.marks) || 0,
      obtainedMarks: Number(state.marks) || 0,
      decision: resultLabel.label,
      decisionTone: resultLabel.tone,
      remarks: state.remarks || '',
      isCritical: Boolean(item.isCritical ?? item.is_critical),
      tags: (item.tags ?? []).filter((tag) => type !== 'scaffolding' || !/(?:^|\s)@?image\s*[a-z]+\b/i.test(String(tag))),
      domains: buildDomainBadges(item),
      sectionLabel: type,
    }
  })

  const checklistResult = resultRecord?.assignmentDetail?.checklist_result
    ?? resultRecord?.checklist_result
    ?? []
  const checklistQuestions = checklistResult.map((row, index) => {
    const question = String(row?.question ?? '').trim()
    const maxMarks = Number(row?.max_marks ?? row?.mark ?? 0) || 0
    const awarded = Number(row?.mark ?? 0) || 0
    const decision = row?.is_correct === true ? 'right' : row?.is_correct === false ? 'wrong' : ''
    const resultLabel = formatStudentResultLabel(decision, awarded, maxMarks)
    return {
      id: row?.id ?? `checklist-${row?.sequence ?? index + 1}`,
      type: 'checklist',
      label: question || `Checklist Item ${index + 1}`,
      prompt: question || `Checklist Item ${index + 1}`,
      answer: 'Checklist review',
      correctAnswer: '',
      studentAnswerValue: '',
      correctAnswerValue: '',
      options: [],
      marks: maxMarks,
      obtainedMarks: awarded,
      decision: resultLabel.label,
      decisionTone: resultLabel.tone,
      remarks: row?.remarks != null ? String(row.remarks) : '',
      isCritical: Boolean(row?.is_critical),
      tags: [],
      domains: [],
      sectionLabel: 'checklist',
    }
  })
  const resolvedChecklist = checklistQuestions.length
    ? []
    : (assignContent.checklist === false ? [] : (modules.checklist ?? []))
  const resolvedForm = assignContent.form ? (modules.form ?? []) : []
  const resolvedQuestions = assignContent.question === false ? [] : (modules.questions ?? [])
  const resolvedScaffolding = assignContent.scaffolding ? (modules.scaffolding ?? []) : []

  const resolvedItems = [
    ...(publishedChecklistItems.length ? publishedChecklistItems : buildItems(resolvedChecklist, 'checklist', 'Checklist Item')),
    ...buildItems(resolvedForm, 'form', 'Form'),
    ...buildItems(resolvedQuestions, String(resultRecord?.type ?? resultRecord?.activityType ?? '').toLowerCase() === 'image' ? 'image' : 'question', 'Question'),
    ...buildItems(resolvedScaffolding, 'scaffolding', 'Scaffolding'),
  ]

  return resolvedItems
}

export default function ProgressTrackingPage({
  resultRecord,
  completedEvaluationRows = [],
  onBackToActivities,
}) {
  const hasResultRecord = Boolean(resultRecord)
  const resolvedResultRecord = useMemo(() => {
    if (!resultRecord) return {}

    if (resultRecord.latestCompletedRow) return resultRecord

    const activityId = resultRecord.id ?? resultRecord.activityId
    const matchedRow = completedEvaluationRows
      .filter((row) => String(row.activityId ?? '') === String(activityId ?? ''))
      .sort((left, right) => {
        const attemptDiff = (Number(right.attemptNumber) || 0) - (Number(left.attemptNumber) || 0)

        if (attemptDiff !== 0) return attemptDiff

        return (Date.parse(right.submittedAt ?? '') || 0) - (Date.parse(left.submittedAt ?? '') || 0)
      })[0] ?? null

    return {
      ...resultRecord,
      activityId,
      latestCompletedRow: matchedRow,
    }
  }, [completedEvaluationRows, resultRecord])

  const detailItems = useMemo(() => buildActivityItems(resolvedResultRecord), [resolvedResultRecord])
  const latestCompletedRow = resolvedResultRecord?.latestCompletedRow ?? null
  const detailApi = resolvedResultRecord?.assignmentDetail ?? null
  const groupedItems = useMemo(() => {
    const groups = new Map()

    detailItems.forEach((item) => {
      const key = item.sectionLabel
      const current = groups.get(key) ?? []
      current.push(item)
      groups.set(key, current)
    })

    return [...groups.entries()]
  }, [detailItems])
  const [activeSectionLabel, setActiveSectionLabel] = useState('')

  useEffect(() => {
    if (!groupedItems.length) {
      setActiveSectionLabel('')
      return
    }

    if (!groupedItems.some(([sectionLabel]) => sectionLabel === activeSectionLabel)) {
      setActiveSectionLabel(groupedItems[0][0])
    }
  }, [activeSectionLabel, groupedItems])

  const activeSectionGroup = groupedItems.find(([sectionLabel]) => sectionLabel === activeSectionLabel)

  const activityName = resolvedResultRecord.title ?? resolvedResultRecord.activityName ?? 'Activity Result'
  const activityType = resolvedResultRecord.type ?? resolvedResultRecord.activityType ?? 'Activity'
  const studentName = resolvedResultRecord.studentName ?? latestCompletedRow?.studentName ?? 'Student'
  const studentId = resolvedResultRecord.studentId ?? latestCompletedRow?.registerId ?? latestCompletedRow?.studentId ?? 'Not set'
  const attemptNumber = Number(
    latestCompletedRow?.attemptNumber
      ?? detailApi?.attempt_count
      ?? resolvedResultRecord.attemptNumber
      ?? 1,
  ) || 1
  const sectionMarks = resolvedResultRecord.sectionMarks
    ?? latestCompletedRow?.sections
    ?? detailApi?.sections
    ?? {}
  const apiTotalMarks = Number(
    latestCompletedRow?.totalMarks
      ?? detailApi?.total_marks
      ?? 0,
  )
  const apiObtained = Number(
    latestCompletedRow?.totalObtainedMarks
      ?? detailApi?.obtained_marks_total
      ?? 0,
  )
  const apiPercentage = latestCompletedRow?.totalPercentage ?? detailApi?.total_percentage
  const hasApiScore = Number.isFinite(apiTotalMarks) && apiTotalMarks > 0
  const itemsMaxMarks = detailItems.reduce(
    (sum, item) => sum + (Number(item.marks) || 0),
    0,
  )
  const obtainedFromItems = detailItems.reduce(
    (sum, item) => sum + (Number(item.obtainedMarks) || 0),
    0,
  )
  const totalMarks = hasApiScore ? apiTotalMarks : itemsMaxMarks
  const obtainedMarks = hasApiScore ? apiObtained : obtainedFromItems
  const totalPercentage = hasApiScore && apiPercentage != null && apiPercentage !== ''
    ? Number(apiPercentage)
    : (totalMarks > 0 ? (obtainedMarks / totalMarks) * 100 : 0)
  const resolveSectionScore = (sectionLabel) => {
    const keys = sectionLabel === 'image' || sectionLabel === 'question'
      ? ['questions', 'scaffolding']
      : [sectionLabel]
    for (const key of keys) {
      const section = sectionMarks?.[key]
      if (section && Number(section.totalMarks) > 0) return section
    }
    return null
  }
  const resultStatus = latestCompletedRow?.resultStatus ?? latestCompletedRow?.decisionTitle ?? resolvedResultRecord.status ?? 'Published'
  const thresholdLabel = latestCompletedRow?.thresholdLabel ?? detailApi?.threshold_label ?? 'Not Matched'
  const handleDownloadPdf = () => {
    const questionCount = detailItems.filter((item) => item.type === 'question' || item.type === 'image').length
    const scaffoldCount = detailItems.filter((item) => item.type === 'scaffolding').length
    const criticalCount = detailItems.filter((item) => item.isCritical).length
    const certifiableRaw =
      resolvedResultRecord.certifiable
      ?? resolvedResultRecord.isCertifiable
      ?? detailApi?.is_certified
      ?? detailApi?.certifiable
    const certifiableLabel = certifiableRaw === true || String(certifiableRaw).toLowerCase() === 'true' ? 'Yes' : 'No'

    const rows = [
      ['Activity', activityName],
      ['Type', activityType],
      ['Certifiable', certifiableLabel],
      ['Student', studentName],
      ['ID', studentId],
      ...(questionCount > 0 ? [['Question', String(questionCount)]] : []),
      ...(scaffoldCount > 0 ? [['Scaffold', String(scaffoldCount)]] : []),
      ...(criticalCount > 0 ? [['Critical', String(criticalCount)]] : []),
      ['Threshold', thresholdLabel],
      ['Attempt', String(attemptNumber)],
      ['Score', `${formatMarks(obtainedMarks)} / ${formatMarks(totalMarks)}`],
      ['Total %', formatPercent(totalPercentage)],
      ['Result', resultStatus],
    ]

    downloadPdf({
      fileName: `${studentName}-evaluation-result-${attemptNumber}`,
      title: `${studentName} Evaluation Result`,
      rows,
    })
  }

  if (!hasResultRecord) return (
    <section className="vx-content my-skills-page">
      <button type="button" className="ghost my-skills-progress-back" onClick={onBackToActivities}>
        <ArrowLeft size={15} strokeWidth={2.2} /> Back to Activities
      </button>
      <div className="my-skills-progress-empty">
        <BadgeCheck size={18} strokeWidth={2} />
        <strong>No result available.</strong>
      </div>
    </section>
  )

  return (
    <section className="vx-content my-skills-page">
      <section className="my-skills-progress-shell">
        <div className="my-skills-progress-topbar">
          <div className="my-skills-progress-topbar-actions">
            <button type="button" className="ghost my-skills-progress-back" onClick={onBackToActivities}>
              <ArrowLeft size={15} strokeWidth={2.2} />
              Back to Activities
            </button>
            <button type="button" className="ghost my-skills-progress-download" onClick={handleDownloadPdf}>
              <Download size={15} strokeWidth={2.2} />
              Download Result
            </button>
          </div>
          <span className="my-skills-progress-date">
            <CalendarDays size={12} strokeWidth={2} />
            {formatDisplayDate(resolvedResultRecord.submittedAt ?? resolvedResultRecord.createdDate ?? latestCompletedRow?.submittedAt)}
          </span>
        </div>

        <div className="my-skills-progress-header">
          <div className="my-skills-progress-heading">
            <div className="my-skills-progress-heading-top">
              <span className={`my-skills-progress-type ${getTypeToneClass(activityType)}`}>{activityType}</span>
              <span className="my-skills-progress-state">Published Result</span>
            </div>
            <div>
              <h1>{activityName}</h1>
              <p>{studentName} • {studentId}</p>
            </div>
          </div>

          <div className="my-skills-progress-summary-strip">
            <span><small>Attempt</small><strong>{attemptNumber}</strong></span>
            <span><small>Result</small><strong>{resultStatus}</strong></span>
            <span><small>Score</small><strong>{formatMarks(obtainedMarks)} / {formatMarks(totalMarks)}</strong></span>
            <span><small>Total</small><strong>{formatPercent(totalPercentage)}</strong></span>
            <span><small>Threshold</small><strong>{thresholdLabel}</strong></span>
            <span><small>Items</small><strong>{detailItems.length}</strong></span>
          </div>
        </div>
      </section>

      <section className="my-skills-board-shell my-skills-progress-board">
        <div className="my-skills-board-head">
          <h3>Detailed Result</h3>
          <span className="my-skills-progress-board-meta">{groupedItems.length} Sections</span>
        </div>

        {groupedItems.length ? (
          <>
            <div className="my-skills-progress-section-tabs" role="tablist" aria-label="Result sections">
              {groupedItems.map(([sectionLabel, items]) => (
                <button
                  key={sectionLabel}
                  type="button"
                  role="tab"
                  aria-selected={sectionLabel === activeSectionLabel}
                  className={sectionLabel === activeSectionLabel ? 'is-active' : ''}
                  onClick={() => setActiveSectionLabel(sectionLabel)}
                >
                  {sectionLabel.charAt(0).toUpperCase() + sectionLabel.slice(1)}
                  <span>{items.length}</span>
                </button>
              ))}
            </div>

            <div className="my-skills-progress-section-list">
            {(activeSectionGroup ? [activeSectionGroup] : []).map(([sectionLabel, items]) => {
              const sectionScore = resolveSectionScore(sectionLabel)
              return (
              <section key={sectionLabel} className="my-skills-progress-section">
                <div className="my-skills-section-head">
                  <h3>{sectionLabel.charAt(0).toUpperCase() + sectionLabel.slice(1)}</h3>
                  <span>
                    {items.length} items
                    {sectionScore
                      ? ` · ${formatMarks(sectionScore.obtainedMarks)} / ${formatMarks(sectionScore.totalMarks)}`
                      : ''}
                  </span>
                </div>
                <div className="my-skills-progress-table">
                  <div className="my-skills-progress-table-head">
                    <span>Question</span>
                    <span>{sectionLabel === 'checklist' || sectionLabel === 'form' ? 'Remarks' : 'Answer'}</span>
                    <span>Marks</span>
                    <span>Status</span>
                  </div>
                  {items.map((item) => (
                    <article key={item.id} className={`my-skills-progress-result-row ${item.decisionTone ?? ''} ${item.isCritical ? 'is-critical' : ''}`.trim()}>
                      <div className="my-skills-progress-cell is-question">
                        <div>
                          <strong>{item.type === 'form'
                            ? fillQuestionBlanks(item.label, item.answer)
                            : item.type === 'scaffolding'
                              ? item.prompt || item.label
                              : item.label}
                          </strong>
                          {item.type !== 'scaffolding' && String(item.prompt ?? '').trim().replace(/\s+/g, ' ') !== String(item.label ?? '').trim().replace(/\s+/g, ' ')
                            ? <p>{item.prompt}</p>
                            : null}
                          {item.type === 'scaffolding' && Array.isArray(item.options) && item.options.length > 0 ? (
                            <div className="my-skills-progress-choice-list" aria-label="Scaffolding answer options">
                              {item.options.map((option) => {
                                const optionValue = normalizeChoiceValue(option.value)
                                const isStudentAnswer = optionValue === normalizeChoiceValue(item.studentAnswerValue)
                                const isCorrectAnswer = optionValue === normalizeChoiceValue(item.correctAnswerValue)
                                return (
                                  <div
                                    key={`${item.id}-${option.value}`}
                                    className={`my-skills-progress-choice ${isStudentAnswer ? 'is-student-answer' : ''} ${isCorrectAnswer ? 'is-correct-answer' : ''}`.trim()}
                                  >
                                    <span>{option.value}</span>
                                    <p>{option.label.replace(new RegExp(`^${option.value}[).]\\s*`, 'i'), '')}</p>
                                    {isStudentAnswer ? <small>Your answer</small> : null}
                                    {isCorrectAnswer ? <small>Correct answer</small> : null}
                                  </div>
                                )
                              })}
                            </div>
                          ) : null}
                        </div>
                      </div>

                      <div className="my-skills-progress-cell is-answer">
                        {sectionLabel === 'checklist' ? (
                          <div className="my-skills-progress-remarks">
                            <span><FileText size={12} strokeWidth={2} /> Faculty Remark</span>
                            <p>{item.remarks || '—'}</p>
                          </div>
                        ) : sectionLabel === 'form' ? (
                          <div className="my-skills-progress-answer-comparison">
                            <div className={`my-skills-progress-answer-box ${item.decisionTone === 'is-incorrect' ? 'is-incorrect' : ''}`.trim()}>
                              <span><BookOpenCheck size={12} strokeWidth={2} /> Your answer</span>
                              <p>{item.answer || '—'}</p>
                            </div>
                            <div className="my-skills-progress-remarks">
                              <span><FileText size={12} strokeWidth={2} /> Faculty Remark</span>
                              <p>{item.remarks || '—'}</p>
                            </div>
                          </div>
                        ) : (
                          <>
                        <div className="my-skills-progress-answer-comparison">
                          <div className={`my-skills-progress-answer-box ${item.decisionTone === 'is-incorrect' ? 'is-incorrect' : ''}`.trim()}>
                            <span><BookOpenCheck size={12} strokeWidth={2} /> Your answer</span>
                            <p>{item.answer}</p>
                          </div>
                          <div className={`my-skills-progress-answer-box ${item.correctAnswer ? 'is-correct' : ''}`.trim()}>
                            <span><BookOpenCheck size={12} strokeWidth={2} /> Answer key</span>
                            <p>{item.correctAnswer || '—'}</p>
                          </div>
                        </div>
                        {item.remarks ? (
                          <div className="my-skills-progress-remarks">
                            <span><FileText size={12} strokeWidth={2} /> Faculty Remark</span>
                            <p>{item.remarks}</p>
                          </div>
                        ) : null}
                          </>
                        )}
                      </div>

                      <div className="my-skills-progress-cell is-marks">
                        <span className="my-skills-progress-score-pill">
                          {formatMarks(item.obtainedMarks)} / {formatMarks(item.marks)}
                        </span>
                      </div>
                      <div className="my-skills-progress-cell is-status">
                        <div className="my-skills-progress-meta-row">
                          <span className={`my-skills-progress-pill ${item.decisionTone ?? 'is-decision'}`}>{item.decision}</span>
                          {item.isCritical ? <span className="my-skills-progress-pill is-critical">Critical</span> : null}
                          {item.tags.map((tag) => (
                            <span key={`${item.id}-${tag}`} className="my-skills-progress-pill is-tag">{tag}</span>
                          ))}
                          {item.domains.map((domain) => (
                            <span key={`${item.id}-${domain.label}`} className={`my-skills-progress-pill ${domain.tone}`}>{domain.label}</span>
                          ))}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
              )
            })}
            </div>
          </>
        ) : (
          <div className="my-skills-progress-empty">
            <BadgeCheck size={18} strokeWidth={2} />
            <strong>No detailed published result found.</strong>
          </div>
        )}
      </section>
    </section>
  )
}
