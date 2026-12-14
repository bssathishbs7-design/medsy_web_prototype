/**
 * Shared helpers to hydrate student View Results from published /new-ui/result payload.
 */

const isDescriptiveQuestionType = (type) => (
  type === 'Descriptive Question'
  || String(type ?? '').toLowerCase().includes('descriptive')
  || String(type ?? '').includes('SAQs')
  || String(type ?? '').includes('MEQs')
  || String(type ?? '').includes('LAQs')
)

const getQuestionKey = (item, fallback) => String(
  item?.id
  || item?.questionId
  || item?._id
  || fallback
)

const getQuestionMarksTotal = (item) => {
  const nested = Array.isArray(item?.descriptiveSections) ? item.descriptiveSections : []
  if (nested.length) {
    return nested.reduce((total, section) => {
      const children = Array.isArray(section?.children) ? section.children : []
      if (children.length) {
        return total + children.reduce((sum, child) => (
          sum + (Number(child?.marks) || Number(child?.mark) || 0)
        ), 0)
      }
      return total + (Number(section?.marks) || Number(section?.mark) || 0)
    }, 0)
  }
  return Number(item?.marks) || Number(item?.mark) || 0
}

const getCorrectOptionIndexes = (question) => {
  const options = Array.isArray(question?.options) ? question.options : []
  const indexes = new Set()
  options.forEach((option, index) => {
    if (option?.isCorrect === true) indexes.add(index)
  })
  const correctIds = new Set((question?.correctOptionIds || []).map(String))
  options.forEach((option, index) => {
    if (correctIds.has(String(option?.id))) indexes.add(index)
  })
  const letter = String(question?.correctLetter || '').toUpperCase()
  if (letter && letter >= 'A' && letter <= 'Z') {
    indexes.add(letter.charCodeAt(0) - 65)
  }
  return [...indexes]
}

const normalizeFacultyEntry = (value) => {
  if (!value || typeof value !== 'object') return null
  const marks = Number(value.marks)
  const maxMarks = Number(value.max_marks ?? value.maxMarks) || 0
  let status = value.status
  if (!status) {
    if (Number.isFinite(marks) && marks <= 0) status = 'wrong'
    else if (Number.isFinite(marks) && marks > 0) status = 'correct'
    else status = 'evaluated'
  }
  return {
    status,
    marks: Number.isFinite(marks) ? marks : 0,
    max_marks: maxMarks,
    autoEvaluated: Boolean(value.autoEvaluated),
    facultyOverride: Boolean(value.facultyOverride),
    // Short AI feedback for SAQ/LAQ answers (what was good / missing), shown to the student.
    feedback: typeof value.feedback === 'string' ? value.feedback.trim() : '',
    // Evaluation Report parts (AI prompt v4): rationale / strengths / improvements.
    feedbackReport: value.feedbackReport && typeof value.feedbackReport === 'object' ? value.feedbackReport : null,
  }
}

/**
 * Build per-question evaluation map expected by AssessmentEvaluationPage.
 */
export function buildPublishedQuestionEvaluationState({
  questions = [],
  result = {},
  attempt = {},
  analytics = null,
} = {}) {
  if (Number(analytics?.schemaVersion) >= 2) {
    return Object.fromEntries((analytics.units || []).map((unit) => [String(unit.unitId), {
      status: unit.attempted ? 'evaluated' : 'not-attempted', marks: unit.obtained,
      max_marks: unit.max, thresholdAchieved: unit.achieved, autoEvaluated: false,
    }]))
  }
  const state = {}
  const faculty = result?.faculty_evaluation && typeof result.faculty_evaluation === 'object'
    ? result.faculty_evaluation
    : {}
  const scoredRows = Array.isArray(result?.questions) ? result.questions : []
  const scoredById = {}
  scoredRows.forEach((row) => {
    if (row?.question_id != null) scoredById[String(row.question_id)] = row
  })

  const answerPayload = attempt?.answers && typeof attempt.answers === 'object' ? attempt.answers : {}
  const mcqAnswers = answerPayload.mcq && typeof answerPayload.mcq === 'object'
    ? answerPayload.mcq
    : (answerPayload && !answerPayload.mcq && !answerPayload.descriptive ? answerPayload : {})
  const descriptiveAnswers = answerPayload.descriptive && typeof answerPayload.descriptive === 'object'
    ? answerPayload.descriptive
    : {}

  Object.entries(faculty).forEach(([key, value]) => {
    const normalized = normalizeFacultyEntry(value)
    if (normalized) state[key] = normalized
  })

  const findFacultyForQuestion = (questionKey, questionId) => {
    if (state[questionKey]) return state[questionKey]
    if (state[questionId]) return state[questionId]
    const matchKey = Object.keys(faculty).find((key) => (
      key === questionKey
      || key === questionId

    ))
    return matchKey ? normalizeFacultyEntry(faculty[matchKey]) : null
  }

  const mcqQuestions = questions.filter((item) => !isDescriptiveQuestionType(item?.type))
  const descriptiveQuestions = questions.filter((item) => isDescriptiveQuestionType(item?.type))

  mcqQuestions.forEach((question, index) => {
    const questionKey = getQuestionKey(question, `mcq-${index + 1}`)
    const questionId = String(question?.id ?? question?.questionId ?? `mcq-${index}`)
    const facultyMatch = findFacultyForQuestion(questionKey, questionId)
    if (facultyMatch) {
      state[questionKey] = facultyMatch
      return
    }
    if (state[questionKey]) return

    const scored = scoredById[questionId] || scoredById[questionKey]
    const maxMarks = getQuestionMarksTotal(question) || Number(scored?.max_marks) || 1
    const rawAnswer = mcqAnswers[questionId] ?? mcqAnswers[questionKey] ?? mcqAnswers[`mcq-${index}`]
    const selectedIndex = Number(rawAnswer)

    if (scored) {
      const obtained = Number(scored.obtained_marks) || 0
      const answered = rawAnswer !== undefined && rawAnswer !== null && rawAnswer !== ''
      state[questionKey] = {
        status: !answered
          ? 'not-attempted'
          : (scored.is_correct || obtained >= maxMarks ? 'correct' : 'wrong'),
        marks: obtained,
        max_marks: maxMarks,
        autoEvaluated: true,
      }
      return
    }

    // Older published payloads may have no stored row. Do not re-mark answers here.
    state[questionKey] = { status: 'pending', marks: null, max_marks: maxMarks }

  })

  descriptiveQuestions.forEach((question, index) => {
    const baseKey = getQuestionKey(question, `descriptive-${index + 1}`)
    const sections = Array.isArray(question?.descriptiveSections) ? question.descriptiveSections : []
    const questionId = String(question?.id ?? question?.questionId ?? baseKey)
    const scored = scoredById[questionId] || scoredById[baseKey]
    const studentText = descriptiveAnswers[questionId]
      ?? descriptiveAnswers[baseKey]
      ?? scored?.answer
      ?? ''

    const applyDescriptiveKey = (key, maxMarks) => {
      if (state[key]) return
      const facultyMatch = findFacultyForQuestion(key, questionId) || (
        faculty[key] ? normalizeFacultyEntry(faculty[key]) : null
      )
      if (facultyMatch) {
        state[key] = facultyMatch
        return
      }
      const hasText = String(studentText || '').trim().length > 0
      if (!hasText) {
        state[key] = {
          status: 'not-attempted',
          marks: 0,
          max_marks: maxMarks,
          autoEvaluated: true,
        }
        return
      }
      // Text present but faculty has not graded this key — still mark evaluated with 0 so UI is complete.
      const obtained = Number(scored?.obtained_marks)
      state[key] = {
        status: 'evaluated',
        marks: Number.isFinite(obtained) ? obtained : 0,
        max_marks: maxMarks,
        autoEvaluated: false,
      }
    }

    if (!sections.length) {
      applyDescriptiveKey(baseKey, getQuestionMarksTotal(question) || Number(scored?.max_marks) || 1)
      return
    }

    sections.forEach((section, sectionIndex) => {
      const children = Array.isArray(section?.children) ? section.children : []
      if (!children.length) {
        const sectionKey = getQuestionKey(section, `${baseKey}-section-${sectionIndex + 1}`)
        applyDescriptiveKey(sectionKey, Number(section?.marks) || 1)
        return
      }
      children.forEach((child, childIndex) => {
        const childKey = getQuestionKey(child, `${baseKey}-section-${sectionIndex + 1}-child-${childIndex + 1}`)
        applyDescriptiveKey(childKey, Number(child?.marks) || 1)
      })
    })
  })

  return state
}

export function summarizeEvaluationState(evaluationState = {}) {
  let obtained = 0
  let maximum = 0
  let attempted = 0
  let total = 0
  Object.values(evaluationState).forEach((item) => {
    if (!item || typeof item !== 'object') return
    total += 1
    const maxMarks = Number(item.max_marks ?? item.maxMarks) || 0
    const marks = Number(item.marks)
    maximum += maxMarks
    if (item.status === 'correct' || item.status === 'wrong' || item.status === 'evaluated'
      || (Number.isFinite(marks) && item.status !== 'not-attempted')) {
      attempted += 1
    }
    if (Number.isFinite(marks) && item.status !== 'invalid') {
      obtained += marks
    }
  })
  const percentage = maximum ? Math.round((obtained / maximum) * 100) : 0
  return { obtained, maximum, attempted, total, percentage }
}

const escapePdfText = (value) => String(value ?? '')
  .replace(/\\/g, '\\\\')
  .replace(/\(/g, '\\(')
  .replace(/\)/g, '\\)')

const wrapPdfText = (value, maxChars = 52) => {
  const text = String(value ?? '').trim() || '-'
  const words = text.split(/\s+/)
  const lines = []
  let current = ''
  words.forEach((word) => {
    const next = current ? `${current} ${word}` : word
    if (next.length > maxChars && current) {
      lines.push(current)
      current = word
    } else {
      current = next
    }
  })
  if (current) lines.push(current)
  return lines.length ? lines : ['-']
}

/** @param {{title:string,rows:Array<Array<string>>}} report Stored result rows.
 * @returns {string} A paginated PDF containing every supplied row.
 */
export function buildStudentResultPdf({ title, rows }) {
  const pageWidth = 595.28, pageHeight = 841.89, margin = 48, labelWidth = 150
  const tableWidth = pageWidth - margin * 2, valueX = margin + labelWidth
  const pages = []
  let content = [], y = 0
  const addText = (text, x, textY, size = 10) => {
    content.push(`0.08 0.18 0.14 rg BT /F1 ${size} Tf ${x} ${textY} Td (${escapePdfText(text)}) Tj ET`)
  }
  const startPage = () => {
    if (content.length) pages.push(content.join('\n'))
    content = []
    y = pageHeight - margin
    addText(title, margin, y - 18, 16)
    y -= 48
  }
  startPage()
  rows.forEach(([label, value]) => {
    const labelLines = wrapPdfText(label, 22), valueLines = wrapPdfText(value)
    const lines = Math.max(labelLines.length, valueLines.length)
    for (let offset = 0; offset < lines;) {
      if (y - margin < 40) startPage()
      const count = Math.min(lines - offset, Math.floor((y - margin - 14) / 13))
      const height = Math.max(28, count * 13 + 14), bottom = y - height
      content.push(`0.965 0.985 0.975 rg ${margin} ${bottom} ${labelWidth} ${height} re f`)
      content.push(`0.86 0.91 0.88 RG ${margin} ${bottom} ${tableWidth} ${height} re S`)
      content.push(`0.86 0.91 0.88 RG ${valueX} ${bottom} m ${valueX} ${y} l S`)
      for (let index = 0; index < count; index += 1) {
        addText(labelLines[offset + index] || '', margin + 12, y - 18 - index * 13)
        addText(valueLines[offset + index] || '', valueX + 12, y - 18 - index * 13)
      }
      offset += count
      y = bottom
    }
  })
  pages.push(content.join('\n'))
  const length = (text) => new TextEncoder().encode(text).length
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    `<< /Type /Pages /Kids [${pages.map((_, index) => `${4 + index * 2} 0 R`).join(' ')}] /Count ${pages.length} >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ]
  pages.forEach((stream, index) => {
    objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + index * 2} 0 R >>`)
    objects.push(`<< /Length ${length(stream)} >>\nstream\n${stream}\nendstream`)
  })
  let body = '%PDF-1.4\n'
  const offsets = []
  objects.forEach((object, index) => {
    offsets.push(length(body))
    body += `${index + 1} 0 obj\n${object}\nendobj\n`
  })
  const xrefOffset = length(body)
  const xrefRows = offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n `).join('\n')
  return `${body}xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${xrefRows}\ntrailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`
}

export function downloadStudentResultPdfFile({ fileName, title, rows }) {
  const pdf = buildStudentResultPdf({ title, rows })
  const blob = new Blob([pdf], { type: 'application/pdf' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${String(fileName || 'assessment-result').replace(/[^\w.-]+/g, '_')}.pdf`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
