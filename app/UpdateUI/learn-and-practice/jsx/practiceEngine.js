import {
  LEARN_PRACTICE_SHARED_CARDS_EVENT,
  LEARN_PRACTICE_SHARED_CARDS_KEY,
  START_PRACTICE_DEFAULT_FILTER_KEY,
  START_PRACTICE_SELECTED_CARD_KEY,
} from './learnPracticeUtils'

export const PRACTICE_EVALUATION_DURATION_MS = 5000
export const PRACTICE_TIMEOUT_NOTICE_MS = 2500
const DEFAULT_PRACTICE_SESSION_PAGE_SIZE = 5
const QUESTION_BANK_STORAGE_KEYS = [
  'vx-question-bank-published-questions',
  'vx-question-bank-uploaded-questions',
  'vx-question-bank-questions',
]

export const getPracticeSessionPageSize = () => {
  if (typeof window === 'undefined') return DEFAULT_PRACTICE_SESSION_PAGE_SIZE

  const viewportHeight = window.visualViewport?.height ?? window.innerHeight
  const viewportWidth = window.visualViewport?.width ?? window.innerWidth
  const isDesktop = viewportWidth >= 1024
  const reservedHeight = isDesktop ? 275 : 360
  const rowHeight = isDesktop ? 76 : 96
  const minRows = isDesktop ? DEFAULT_PRACTICE_SESSION_PAGE_SIZE : 3
  const maxRows = isDesktop ? 10 : 6
  const calculatedRows = Math.floor(Math.max(0, viewportHeight - reservedHeight) / rowHeight)

  return Math.max(minRows, Math.min(maxRows, calculatedRows || minRows))
}

/* ---------- Question metadata ---------- */

export const getQuestionType = (question = {}) => {
  const type = String(question.type ?? question.questionType ?? '').toLowerCase()
  if (type.includes('mcq') || type.includes('multiple')) return 'MCQ'
  if (type.includes('laq') || type.includes('long')) return 'LAQs'
  if (type.includes('saq') || type.includes('short')) return 'SAQs'
  return question.options?.length ? 'MCQ' : 'Practice'
}

export const parseMarksValue = (value) => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0
  const match = String(value ?? '').match(/\d+(\.\d+)?/)
  return match ? Number(match[0]) : 0
}

export const getQuestionMarks = (question = {}) => {
  const directMarks = [
    question.marks,
    question.mark,
    question.totalMarks,
    question.maximumMarks,
    question.marksText,
  ].map(parseMarksValue).find((marks) => marks > 0)
  if (directMarks) return directMarks

  const sectionMarks = Array.isArray(question.descriptiveSections)
    ? question.descriptiveSections.reduce((total, section) => total + parseMarksValue(section?.marks), 0)
    : 0
  if (sectionMarks > 0) return sectionMarks

  const type = getQuestionType(question)
  if (type === 'MCQ') return 1
  if (type === 'SAQs') return 8
  if (type === 'LAQs') return 10
  return 0
}

/* ---------- Storage ---------- */

const readQuestionBankQuestionMap = () => {
  if (typeof window === 'undefined') return new Map()

  return QUESTION_BANK_STORAGE_KEYS.reduce((questionMap, storageKey) => {
    try {
      const parsed = JSON.parse(window.localStorage.getItem(storageKey) ?? '[]')
      if (!Array.isArray(parsed)) return questionMap
      parsed.forEach((question) => {
        const id = String(question?.id ?? question?.originalQuestionId ?? '').trim()
        if (id && !questionMap.has(id)) questionMap.set(id, question)
      })
    } catch {
      // Ignore malformed question-bank storage and keep the shared-card payload usable.
    }
    return questionMap
  }, new Map())
}

const hydratePracticeQuestion = (question = {}, questionMap = new Map()) => {
  const questionId = String(question?.id ?? question?.originalQuestionId ?? '').trim()
  const sourceQuestion = questionMap.get(questionId) ?? {}
  const sourceSections = Array.isArray(sourceQuestion.descriptiveSections) ? sourceQuestion.descriptiveSections : []
  const sharedSections = Array.isArray(question.descriptiveSections) ? question.descriptiveSections : []
  const sourceSubQuestions = Array.isArray(sourceQuestion.subQuestions) ? sourceQuestion.subQuestions : []
  const sharedSubQuestions = Array.isArray(question.subQuestions) ? question.subQuestions : []

  return {
    ...sourceQuestion,
    ...question,
    questionText: question.questionText || sourceQuestion.questionText || question.title || sourceQuestion.title || sourceQuestion.stem,
    title: question.title || sourceQuestion.title || sourceQuestion.questionText || sourceQuestion.stem,
    type: question.type || sourceQuestion.type,
    marks: question.marks ?? sourceQuestion.marks ?? '',
    options: Array.isArray(question.options) && question.options.length ? question.options : sourceQuestion.options,
    descriptiveSections: sharedSections.length ? sharedSections : sourceSections,
    subQuestions: sharedSubQuestions.length ? sharedSubQuestions : sourceSubQuestions,
  }
}

export const hydratePracticeCard = (card) => {
  if (!card || typeof card !== 'object') return card
  const questionMap = readQuestionBankQuestionMap()
  const hydrateQuestions = (questions = []) => (
    Array.isArray(questions) ? questions.map((question) => hydratePracticeQuestion(question, questionMap)) : []
  )

  return {
    ...card,
    questions: hydrateQuestions(card.questions),
    practiceSessions: Array.isArray(card.practiceSessions)
      ? card.practiceSessions.map((session) => ({ ...session, questions: hydrateQuestions(session.questions) }))
      : card.practiceSessions,
  }
}

export const readSelectedPracticeCard = () => {
  if (typeof window === 'undefined') return null
  try {
    const parsed = JSON.parse(window.sessionStorage.getItem(START_PRACTICE_SELECTED_CARD_KEY) ?? 'null')
    return parsed && typeof parsed === 'object' ? hydratePracticeCard(parsed) : null
  } catch {
    return null
  }
}

export const readDefaultPracticeFilter = () => {
  if (typeof window === 'undefined') return 'all'
  return window.sessionStorage.getItem(START_PRACTICE_DEFAULT_FILTER_KEY) === 'in-progress' ? 'in-progress' : 'all'
}

export const clearSelectedPracticeCard = () => {
  if (typeof window === 'undefined') return
  window.sessionStorage.removeItem(START_PRACTICE_SELECTED_CARD_KEY)
  window.sessionStorage.removeItem(START_PRACTICE_DEFAULT_FILTER_KEY)
}

const isSameCard = (item = {}, card = {}) => (
  String(item?.id ?? '') === String(card?.id ?? '')
  || String(item?.competencyCode ?? '') === String(card?.competencyCode ?? '')
)

/** Apply `updateCard` to the selected card (session storage) and to the shared card list. */
const writeCardEverywhere = (card, updateCard) => {
  try {
    const selected = JSON.parse(window.sessionStorage.getItem(START_PRACTICE_SELECTED_CARD_KEY) ?? 'null')
    if (selected && typeof selected === 'object' && isSameCard(selected, card)) {
      window.sessionStorage.setItem(START_PRACTICE_SELECTED_CARD_KEY, JSON.stringify(updateCard(selected)))
    }
  } catch {
    // Keep the in-page state usable if session storage is unavailable or malformed.
  }

  try {
    const parsed = JSON.parse(window.localStorage.getItem(LEARN_PRACTICE_SHARED_CARDS_KEY) ?? '[]')
    if (!Array.isArray(parsed)) return

    let didUpdate = false
    const nextCards = parsed.map((item) => {
      if (!isSameCard(item, card)) return item
      didUpdate = true
      return updateCard(item)
    })

    if (didUpdate) {
      window.localStorage.setItem(LEARN_PRACTICE_SHARED_CARDS_KEY, JSON.stringify(nextCards))
      window.dispatchEvent(new Event(LEARN_PRACTICE_SHARED_CARDS_EVENT))
    }
  } catch {
    // Ignore malformed shared-card storage; local UI state remains correct.
  }
}

export const persistSelectedPracticeCard = (card = {}) => {
  if (typeof window === 'undefined' || !card || typeof card !== 'object') return
  writeCardEverywhere(card, () => card)
}

export const writePracticeSessionStatus = (card = {}, sessionId = '', status = '') => {
  if (typeof window === 'undefined' || !card || !sessionId || !status) return

  writeCardEverywhere(card, (item = {}) => {
    const sessions = Array.isArray(item.practiceSessions) ? item.practiceSessions : []
    const nextSessions = sessions.map((session) => (
      String(session?.id ?? '') === String(sessionId) ? { ...session, status } : session
    ))
    const didUpdateSession = nextSessions.some((session, index) => session !== sessions[index])
    if (!didUpdateSession && String(`${item.id ?? item.competencyCode}-practice-1`) !== String(sessionId)) return item

    return { ...item, status, practiceSessions: didUpdateSession ? nextSessions : sessions }
  })
}

export const writePracticeSessionAttempt = (card = {}, sessionId = '', attempt = {}) => {
  if (typeof window === 'undefined' || !card || !sessionId) return

  writeCardEverywhere(card, (item = {}) => {
    const sessions = Array.isArray(item.practiceSessions) ? item.practiceSessions : []
    const nextSessions = sessions.map((session) => (
      String(session?.id ?? '') === String(sessionId)
        ? {
            ...session,
            practiceAnswers: attempt.answers ?? {},
            practiceTryLaterKeys: attempt.tryLaterKeys ?? [],
            practiceSubmitted: Boolean(attempt.isSubmitted),
          }
        : session
    ))
    const didUpdateSession = nextSessions.some((session, index) => session !== sessions[index])
    return didUpdateSession ? { ...item, practiceSessions: nextSessions } : item
  })
}

export const updatePracticeSessionInCard = (card = {}, sessionId = '', patch = {}) => {
  if (!card || !sessionId) return card

  const sessions = Array.isArray(card.practiceSessions) ? card.practiceSessions : []
  let didUpdateSession = false
  const nextSessions = sessions.map((session) => {
    if (String(session?.id ?? '') !== String(sessionId)) return session
    didUpdateSession = true
    return { ...session, ...patch }
  })

  if (!didUpdateSession) return card
  return { ...card, practiceSessions: nextSessions, status: patch.status ?? card.status }
}

/** Add newly shared sessions while preserving existing attempts and their in-page state. */
export const mergeNewPracticeSessions = (current, incoming) => {
  if (!current || !incoming || !isSameCard(current, incoming)) return current
  const sessions = Array.isArray(current.practiceSessions) ? current.practiceSessions : []
  const seen = new Set(sessions.map((session) => String(session.id)))
  const additions = (Array.isArray(incoming.practiceSessions) ? incoming.practiceSessions : []).filter((session) => {
    if (!session?.id || seen.has(String(session.id))) return false
    seen.add(String(session.id))
    return true
  })
  if (!additions.length) return current
  return { ...current, ...incoming, practiceSessions: [...sessions, ...additions] }
}

/* ---------- Question text, options and evaluation ---------- */

const stripHtml = (value = '') => String(value ?? '')
  .replace(/<br\s*\/?>/gi, ' ')
  .replace(/<\/(p|div|span|li|h[1-6])>/gi, ' ')
  .replace(/<[^>]*>/g, ' ')
  .replace(/&nbsp;/gi, ' ')
  .replace(/&amp;/gi, '&')
  .replace(/&lt;/gi, '<')
  .replace(/&gt;/gi, '>')
  .replace(/&quot;/gi, '"')
  .replace(/&#39;/gi, "'")
  .replace(/\s+/g, ' ')
  .trim()

export const getQuestionText = (question = {}) => (
  stripHtml(question.questionText || question.title || question.stem || question.prompt || 'Practice question')
)

export const getAnswerText = (question = {}) => (
  stripHtml(question.answerKey || question.modelAnswer || question.rationale || question.explanation || 'Answer guidance will appear here.')
)

export const cleanRevealAnswerText = (value = '') => stripHtml(value).replace(/^correct\s+answer\s*:\s*/i, '').trim()

const isPlaceholderAnswerGuidance = (value = '') => (
  !cleanRevealAnswerText(value) || /^answer guidance will appear here\.?$/i.test(cleanRevealAnswerText(value))
)

export const getQuestionKey = (question = {}, index = 0) => String(question.id ?? question.questionId ?? `practice-question-${index}`)

export const getQuestionOptions = (question = {}) => {
  const arrayOptions = [question.options, question.choices, question.answerOptions, question.mcqOptions, question.answers]
    .find((source) => Array.isArray(source) && source.length)
  if (arrayOptions) return arrayOptions

  return [
    question.optionA, question.optionB, question.optionC, question.optionD, question.optionE,
    question.a, question.b, question.c, question.d, question.e,
  ].filter((option) => option !== undefined && option !== null && String(option).trim())
}

export const getFallbackMcqOptions = () => ['Option A', 'Option B', 'Option C', 'Option D']

export const getOptionText = (option) => {
  if (typeof option === 'string' || typeof option === 'number') return stripHtml(option)
  return stripHtml(option?.text ?? option?.label ?? option?.value ?? 'Option')
}

export const getOptionKey = (option, index) => String(option?.id ?? option?.value ?? getOptionText(option) ?? index)

const normalizeAnswerValue = (value) => stripHtml(value).toLowerCase().replace(/[^a-z0-9]+/g, '')

const isOptionMarkedCorrect = (option = {}) => {
  if (!option || typeof option !== 'object') return false
  return Boolean(option.isCorrect || option.correct || option.isAnswer || option.answer === true || option.is_correct)
}

export const getMcqCorrectOptionKey = (question = {}, options = []) => {
  const flaggedIndex = options.findIndex(isOptionMarkedCorrect)
  if (flaggedIndex >= 0) return getOptionKey(options[flaggedIndex], flaggedIndex)

  const rawAnswer = [
    question.correctOption,
    question.correctAnswer,
    question.correctAnswerId,
    question.answerKey,
    question.answer,
    question.correct,
  ].find((value) => value !== undefined && value !== null && String(value).trim())

  if (!rawAnswer) return options[0] !== undefined ? getOptionKey(options[0], 0) : ''

  const answer = stripHtml(rawAnswer)
  const answerLetter = answer.trim().match(/^[A-E]$/i)?.[0]?.toUpperCase()
  if (answerLetter) {
    const optionIndex = answerLetter.charCodeAt(0) - 65
    return options[optionIndex] !== undefined ? getOptionKey(options[optionIndex], optionIndex) : ''
  }

  const normalizedAnswer = normalizeAnswerValue(answer)
  const matchedIndex = options.findIndex((option, index) => {
    const optionLetter = String.fromCharCode(65 + index)
    const normalizedOptionText = normalizeAnswerValue(getOptionText(option))
    return [getOptionKey(option, index), getOptionText(option), optionLetter, `${optionLetter}. ${getOptionText(option)}`]
      .some((candidate) => normalizeAnswerValue(candidate) === normalizedAnswer)
      || (normalizedOptionText && normalizedAnswer.includes(normalizedOptionText))
  })

  if (matchedIndex < 0) return options[0] !== undefined ? getOptionKey(options[0], 0) : ''
  return getOptionKey(options[matchedIndex], matchedIndex)
}

const getOptionComparableValues = (option, index = 0) => {
  const optionText = getOptionText(option)
  const optionLetter = String.fromCharCode(65 + index)
  return [option?.id, option?.value, optionText, optionLetter, `${optionLetter}. ${optionText}`, index, String(index + 1)]
    .filter((value) => value !== undefined && value !== null && String(value).trim())
}

export const findOptionIndexByAnswer = (answer, options = []) => {
  const normalizedAnswer = normalizeAnswerValue(answer)
  if (!normalizedAnswer) return -1
  return options.findIndex((option, index) => (
    getOptionComparableValues(option, index).some((value) => {
      const normalizedValue = normalizeAnswerValue(value)
      return normalizedValue === normalizedAnswer
        || (normalizedValue.length > 8 && normalizedAnswer.includes(normalizedValue))
        || (normalizedAnswer.length > 8 && normalizedValue.includes(normalizedAnswer))
    })
  ))
}

const REVIEW_STOP_WORDS = new Set([
  'about', 'after', 'answer', 'because', 'between', 'clinical', 'correct', 'describe', 'explain', 'features',
  'include', 'patient', 'question', 'relevant', 'should', 'their', 'there', 'these', 'those', 'undergoing',
  'using', 'with', 'within',
])

const getReviewTerms = (value = '') => {
  const words = stripHtml(value)
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 3 && !REVIEW_STOP_WORDS.has(word))
  return [...new Set(words)].slice(0, 18)
}

/** Keyword-overlap scoring against the model answer (practice feedback, not a final grade). */
export const evaluateDescriptiveAnswer = (answer = '', modelAnswer = '', marks = 0) => {
  const maxMarks = Number(marks) || 0
  const answerText = stripHtml(answer)
  if (!answerText) return { status: 'Wrong', earnedMarks: 0, maxMarks, ratio: 0 }

  const modelText = stripHtml(modelAnswer)
  if (!modelText || /^answer guidance will appear here\.?$/i.test(modelText)) {
    return { status: 'Correct', earnedMarks: maxMarks, maxMarks, ratio: 1 }
  }

  const modelTerms = getReviewTerms(modelText)
  if (!modelTerms.length) {
    return { status: 'Needs review', earnedMarks: Math.max(1, Math.round(maxMarks * 0.5)), maxMarks, ratio: 0.5 }
  }

  const normalizedAnswer = normalizeAnswerValue(answerText)
  const matchedTerms = modelTerms.filter((term) => normalizedAnswer.includes(normalizeAnswerValue(term)))
  const ratio = matchedTerms.length / modelTerms.length
  const earnedMarks = Math.min(maxMarks, Math.max(0, Math.round(maxMarks * ratio)))
  const status = ratio >= 0.72 ? 'Correct' : ratio > 0 ? 'Needs review' : 'Wrong'

  return { status, earnedMarks, maxMarks, ratio }
}

export const getReviewClassName = (status = '') => `is-review-${String(status).toLowerCase().replace(/\s+/g, '-')}`

export const getDescriptiveFeedbackSections = ({ answer = '', evaluation = {}, guidance = '', marks = 0 } = {}) => {
  const status = evaluation?.status || 'Needs review'
  const earnedMarks = Number(evaluation?.earnedMarks ?? 0)
  const maxMarks = Number(evaluation?.maxMarks ?? marks ?? 0)
  const ratio = Number.isFinite(evaluation?.ratio) ? evaluation.ratio : (maxMarks ? earnedMarks / maxMarks : 0)
  const hasAnswer = Boolean(stripHtml(answer))
  const cleanGuidance = cleanRevealAnswerText(guidance)
  const hasGuidance = !isPlaceholderAnswerGuidance(cleanGuidance)

  const assessmentRationale = !hasAnswer
    ? 'No written response was submitted, so marks could not be awarded for this answer.'
    : status === 'Correct'
      ? 'The response covers the expected points closely enough for this practice evaluation.'
      : status === 'Wrong'
        ? 'The response does not yet show enough of the expected answer points for this question.'
        : 'The response shows partial alignment with the expected answer and needs more complete coverage.'

  const strengths = !hasAnswer
    ? 'No strengths could be identified because an answer was not written.'
    : ratio >= 0.72
      ? 'Your answer includes the main expected points and stays relevant to the question.'
      : ratio > 0
        ? 'Your answer includes some relevant ideas that can be developed further.'
        : 'Your answer attempts the question, but the key expected points are still missing.'

  const improvements = !hasAnswer
    ? 'Write a focused answer before submission so it can be evaluated against the expected points.'
    : ratio >= 0.72
      ? 'Add sharper sequencing, supporting details, and any missing keywords to make the answer complete.'
      : ratio > 0
        ? 'Expand the answer with the missing core points, clearer reasoning, and direct links to the question stem.'
        : 'Rebuild the answer around the core concepts asked in the question and avoid unrelated content.'

  return [
    { heading: 'Evaluation Report', body: `${earnedMarks}/${maxMarks || marks || 0}`, status, summary: true },
    { heading: 'Assessment Rationale', body: assessmentRationale },
    { heading: 'Your Strengths', body: strengths },
    { heading: 'Areas for Improvement', body: improvements },
    {
      heading: 'Guidance for a Perfect Answer',
      body: hasGuidance
        ? cleanGuidance
        : 'A perfect answer should directly address every part of the question, include the key expected points, and present them in a clear clinical sequence.',
    },
  ]
}

export const evaluateQuestionReview = (question = {}, answer, options = [], marks = 0) => {
  const maxMarks = Number(marks) || getQuestionMarks(question)
  if (getQuestionType(question) === 'MCQ') {
    const correctKey = getMcqCorrectOptionKey(question, options)
    if (!correctKey) return { status: 'Wrong', earnedMarks: 0, maxMarks, correctKey }
    const selectedIndex = findOptionIndexByAnswer(answer, options)
    const isCorrect = selectedIndex >= 0 && selectedIndex === findOptionIndexByAnswer(correctKey, options)
    return { status: isCorrect ? 'Correct' : 'Wrong', earnedMarks: isCorrect ? maxMarks : 0, maxMarks, correctKey }
  }

  return evaluateDescriptiveAnswer(answer, getAnswerText(question), maxMarks)
}

/** Combine per-part evaluations into one status/score for a descriptive question. */
export const combinePartEvaluations = (partEvaluations = []) => {
  if (!partEvaluations.length) return null
  return {
    status: partEvaluations.every((evaluation) => evaluation.status === 'Correct')
      ? 'Correct'
      : partEvaluations.every((evaluation) => evaluation.status === 'Wrong') ? 'Wrong' : 'Needs review',
    earnedMarks: partEvaluations.reduce((total, evaluation) => total + evaluation.earnedMarks, 0),
    maxMarks: partEvaluations.reduce((total, evaluation) => total + evaluation.maxMarks, 0),
  }
}

const getSectionMeta = (type) => {
  if (type === 'MCQ') return { key: 'mcq', label: 'Multiple Choice Questions (MCQ)', accent: 'mcq' }
  if (type === 'SAQs') return { key: 'saqs', label: 'Short Answer Questions (SAQs)', accent: 'saq' }
  if (type === 'LAQs') return { key: 'laqs', label: 'Long Answer Questions (LAQs)', accent: 'laq' }
  return { key: 'practice', label: 'Practice', accent: 'practice' }
}

export const getDescriptiveParts = (question = {}, questionKey = '') => {
  const sections = Array.isArray(question.descriptiveSections) && question.descriptiveSections.length
    ? question.descriptiveSections
    : Array.isArray(question.subQuestions) ? question.subQuestions : []
  const parentMarks = getQuestionMarks(question)

  if (!sections.length) {
    const fallbackPartCount = parentMarks >= 10 ? 2 : 1
    const fallbackPartMarks = fallbackPartCount > 1 ? parentMarks / fallbackPartCount : parentMarks
    return Array.from({ length: fallbackPartCount }, (_, index) => ({
      key: fallbackPartCount === 1 ? questionKey : `${questionKey}-part-${index}`,
      label: String.fromCharCode(97 + index),
      text: getQuestionText(question),
      marks: fallbackPartMarks,
    }))
  }

  return sections.flatMap((section, sectionIndex) => {
    const children = Array.isArray(section.children) ? section.children : []
    if (children.length) {
      return children.map((child, childIndex) => ({
        key: String(child.id ?? `${questionKey}-part-${sectionIndex}-${childIndex}`),
        label: String.fromCharCode(97 + childIndex),
        text: getQuestionText(child),
        answerKey: child.answerKey,
        modelAnswer: child.modelAnswer,
        marks: getQuestionMarks(child) || (children.length === 1 ? parentMarks : 0),
      }))
    }

    return [{
      key: String(section.id ?? `${questionKey}-part-${sectionIndex}`),
      label: String.fromCharCode(97 + sectionIndex),
      text: getQuestionText(section),
      answerKey: section.answerKey,
      modelAnswer: section.modelAnswer,
      marks: getQuestionMarks(section) || (sections.length === 1 ? parentMarks : 0),
    }]
  })
}

/** LAQs, and SAQs with saved parts, are answered part by part. */
export const getQuestionParts = (question = {}, questionKey = '') => {
  const type = getQuestionType(question)
  const hasDescriptiveParts = Array.isArray(question.descriptiveSections) && question.descriptiveSections.length
  return type === 'LAQs' || (type === 'SAQs' && hasDescriptiveParts) ? getDescriptiveParts(question, questionKey) : []
}

export const getQuestionAnswerKeys = (question = {}, index = 0) => {
  const questionKey = getQuestionKey(question, index)
  const parts = getQuestionParts(question, questionKey)
  return parts.length ? parts.map((part) => part.key) : [questionKey]
}

export const buildQuestionSections = (questions = []) => {
  const grouped = questions.reduce((accumulator, question, index) => {
    const type = getQuestionType(question)
    const meta = getSectionMeta(type)
    const item = { question, index, key: getQuestionKey(question, index), type, marks: getQuestionMarks(question) }
    return { ...accumulator, [meta.key]: [...(accumulator[meta.key] ?? []), item] }
  }, {})

  return ['MCQ', 'SAQs', 'LAQs', 'Practice']
    .map(getSectionMeta)
    .map((meta) => ({
      ...meta,
      items: grouped[meta.key] ?? [],
      marks: (grouped[meta.key] ?? []).reduce((total, item) => total + item.marks, 0),
    }))
    .filter((section) => section.items.length)
}

/* ---------- Sessions, schedule and scoring ---------- */

export const formatCount = (value) => String(Number(value || 0)).padStart(2, '0')

const formatTime12Hour = (date) => date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })

export const formatDateTime = (value) => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return `${date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })} ${formatTime12Hour(date)}`
}

const formatScheduleDate = (value) => {
  if (!value) return '-'
  const date = new Date(`${value}T00:00:00`)
  return Number.isNaN(date.getTime()) ? '-' : date.toLocaleDateString('en-GB')
}

const formatScheduleTime = (value) => {
  if (!value) return '-'
  const [hour = '00', minute = '00'] = String(value).split(':')
  const date = new Date()
  date.setHours(Number(hour) || 0, Number(minute) || 0, 0, 0)
  return formatTime12Hour(date)
}

const parseScheduledDateTime = (dateValue, timeValue) => {
  if (!dateValue || !timeValue) return null
  const date = new Date(`${dateValue}T${timeValue}`)
  return Number.isNaN(date.getTime()) ? null : date
}

const formatCountdown = (targetDate, now = new Date()) => {
  if (!targetDate) return '-'
  const diffMs = targetDate.getTime() - now.getTime()
  if (diffMs <= 0) return '00:00:00'

  const totalSeconds = Math.floor(diffMs / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const pad = (value) => String(value).padStart(2, '0')

  if (days > 0) return `${days}d ${pad(hours)}h ${pad(minutes)}m`
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
}

export const isFinishedPracticeStatus = (status = '') => ['completed', 'expired'].includes(String(status).trim().toLowerCase())

export const getPracticeSessions = (card = {}) => {
  if (!card) return []
  if (Array.isArray(card.practiceSessions) && card.practiceSessions.length) {
    return card.practiceSessions.map((session, index) => ({
      id: session.id ?? `${card.id ?? card.competencyCode}-practice-${index + 1}`,
      practiceNo: Number(session.practiceNo) || index + 1,
      totalMarks: session.totalMarks,
      maxMarks: session.maxMarks,
      marks: session.marks,
      sharedAt: session.sharedAt || card.lastSharedAt || '',
      assignment: session.assignment ?? card.assignment ?? {},
      questions: Array.isArray(session.questions) ? session.questions : [],
      mcq: Number(session.mcq || 0),
      laqs: Number(session.laqs || 0),
      saqs: Number(session.saqs || 0),
      status: session.status || 'In Progress',
      practiceAnswers: session.practiceAnswers ?? {},
      practiceTryLaterKeys: Array.isArray(session.practiceTryLaterKeys) ? session.practiceTryLaterKeys : [],
      practiceSubmitted: Boolean(session.practiceSubmitted),
      practiceAttemptHistory: Array.isArray(session.practiceAttemptHistory) ? session.practiceAttemptHistory : [],
    }))
  }

  const legacyQuestions = Array.isArray(card.questions) ? card.questions : []
  return legacyQuestions.length ? [{
    id: `${card.id ?? card.competencyCode}-practice-1`,
    practiceNo: 1,
    totalMarks: card.totalMarks,
    maxMarks: card.maxMarks,
    marks: card.marks,
    sharedAt: card.lastSharedAt || card.sharedToStudentsAt || '',
    assignment: card.assignment ?? {},
    questions: legacyQuestions,
    mcq: Number(card.mcq || 0),
    laqs: Number(card.laqs || 0),
    saqs: Number(card.saqs || 0),
    status: 'In Progress',
    practiceAnswers: card.practiceAnswers ?? {},
    practiceTryLaterKeys: Array.isArray(card.practiceTryLaterKeys) ? card.practiceTryLaterKeys : [],
    practiceSubmitted: Boolean(card.practiceSubmitted),
    practiceAttemptHistory: Array.isArray(card.practiceAttemptHistory) ? card.practiceAttemptHistory : [],
  }] : []
}

export const getPracticeRows = (card = {}, now = new Date()) => getPracticeSessions(card).map((session) => {
  const assignment = session.assignment ?? {}
  const isScheduled = Boolean(assignment.scheduleEnabled)
  const endDateTime = isScheduled ? parseScheduledDateTime(assignment.endDate, assignment.endTime) : null
  return {
    ...session,
    label: `Practice ${session.practiceNo}`,
    dateTime: formatDateTime(session.sharedAt),
    type: isScheduled ? 'Scheduled' : 'Normal',
    from: isScheduled ? formatScheduleDate(assignment.startDate) : '-',
    to: isScheduled ? formatScheduleDate(assignment.endDate) : '-',
    time: isScheduled && assignment.startTime && assignment.endTime
      ? `${formatScheduleTime(assignment.startTime)} - ${formatScheduleTime(assignment.endTime)}`
      : '-',
    countdown: isScheduled ? formatCountdown(endDateTime, now) : '-',
    mcq: formatCount(session.mcq),
    laqs: formatCount(session.laqs),
    saqs: formatCount(session.saqs),
    status: session.status || 'In Progress',
  }
})

export const getSessionScore = (session = {}) => {
  const answers = session.practiceAnswers ?? {}
  const questions = Array.isArray(session.questions) ? session.questions : []

  return questions.reduce((score, question, index) => {
    const questionKey = getQuestionKey(question, index)
    const type = getQuestionType(question)
    const typeKey = type.toLowerCase()
    const questionMarks = getQuestionMarks(question)
    const parts = getQuestionParts(question, questionKey)

    if (parts.length) {
      const partScore = parts.reduce((partTotal, part) => (
        partTotal + evaluateDescriptiveAnswer(answers[part.key] ?? '', getAnswerText(part) || getAnswerText(question), part.marks).earnedMarks
      ), 0)
      return {
        ...score,
        [typeKey]: (score[typeKey] ?? 0) + partScore,
        obtained: score.obtained + partScore,
        total: score.total + questionMarks,
      }
    }

    const options = type === 'MCQ' ? getQuestionOptions(question) : []
    const evaluation = evaluateQuestionReview(question, answers[questionKey], options, questionMarks)
    return {
      ...score,
      [typeKey]: (score[typeKey] ?? 0) + evaluation.earnedMarks,
      obtained: score.obtained + evaluation.earnedMarks,
      total: score.total + evaluation.maxMarks,
    }
  }, { mcq: 0, saqs: 0, laqs: 0, obtained: 0, total: 0 })
}

export const getPracticeSessionTotalMarks = (session = {}, fallbackTotal = 0) => {
  const attemptHistory = Array.isArray(session.practiceAttemptHistory) ? session.practiceAttemptHistory : []
  const historyTotals = attemptHistory.map((record) => parseMarksValue(record?.total))
  const explicitTotals = [session.totalMarks, session.maxMarks, session.marks, fallbackTotal].map(parseMarksValue)
  return Math.max(0, ...historyTotals, ...explicitTotals)
}

const createPracticeAttemptRecord = (session = {}, attempt = {}, status = 'Completed') => {
  const score = getSessionScore({
    ...session,
    practiceAnswers: attempt.answers ?? {},
    practiceTryLaterKeys: attempt.tryLaterKeys ?? [],
    practiceSubmitted: true,
  })

  return {
    id: `${session.id ?? 'practice'}-attempt-${Date.now()}`,
    attemptedAt: new Date().toISOString(),
    status,
    mcq: score.mcq,
    saqs: score.saqs,
    laqs: score.laqs,
    obtained: score.obtained,
    total: getPracticeSessionTotalMarks(session, score.total),
    answers: attempt.answers ?? {},
    tryLaterKeys: attempt.tryLaterKeys ?? [],
  }
}

export const appendPracticeAttemptRecord = (card = {}, sessionId = '', attempt = {}, status = 'Completed') => {
  const session = getPracticeSessions(card).find((item) => String(item.id) === String(sessionId))
  if (!session) return card

  const attemptRecord = createPracticeAttemptRecord(session, attempt, status)
  const existingHistory = Array.isArray(session.practiceAttemptHistory) ? session.practiceAttemptHistory : []

  return updatePracticeSessionInCard(card, sessionId, {
    status,
    practiceAnswers: attempt.answers ?? {},
    practiceTryLaterKeys: attempt.tryLaterKeys ?? [],
    practiceSubmitted: true,
    practiceAttemptHistory: [...existingHistory, attemptRecord],
  })
}

const formatPracticeMarks = (obtained, total) => {
  const obtainedMarks = Number(obtained)
  const totalMarks = Number(total)
  if (!Number.isFinite(obtainedMarks) || !Number.isFinite(totalMarks) || totalMarks <= 0) return '-'
  return `${obtainedMarks}/${totalMarks}`
}

export const getLatestPracticeMarks = (session = {}) => {
  const attemptHistory = Array.isArray(session.practiceAttemptHistory) ? session.practiceAttemptHistory : []
  const latestAttempt = attemptHistory.reduce((latest, record) => {
    if (!latest) return record
    const latestTime = Date.parse(latest.attemptedAt || '')
    const recordTime = Date.parse(record.attemptedAt || '')
    if (!Number.isFinite(latestTime)) return record
    if (!Number.isFinite(recordTime)) return latest
    return recordTime >= latestTime ? record : latest
  }, null)

  const score = getSessionScore(session)
  const totalMarks = getPracticeSessionTotalMarks(session, score.total)

  if (latestAttempt) return formatPracticeMarks(latestAttempt.obtained, totalMarks)
  if (!session.practiceSubmitted && !isFinishedPracticeStatus(session.status)) return '-'
  return formatPracticeMarks(score.obtained, totalMarks)
}
