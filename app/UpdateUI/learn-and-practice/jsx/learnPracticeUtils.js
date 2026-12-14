export const LEARN_PRACTICE_SHARED_CARDS_KEY = 'vx-learn-practice-shared-cards'
export const LEARN_PRACTICE_SHARED_CARDS_EVENT = 'learn-practice-shared-cards'
export const START_PRACTICE_SELECTED_CARD_KEY = 'vx-start-practice-selected-card'
export const START_PRACTICE_DEFAULT_FILTER_KEY = 'vx-start-practice-default-filter'
export const QUESTION_TYPES = [['mcq', 'MCQ'], ['saqs', 'SAQs'], ['laqs', 'LAQs']]

const QUESTION_BANK_STORAGE_KEYS = [
  'vx-question-bank-published-questions',
  'vx-question-bank-uploaded-questions',
  'vx-question-bank-questions',
]
const FINISHED_PRACTICE_STATUSES = new Set(['complete', 'completed', 'expired'])

export const readSharedPracticeCards = () => {
  if (typeof window === 'undefined') return []

  try {
    const parsed = JSON.parse(window.localStorage.getItem(LEARN_PRACTICE_SHARED_CARDS_KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export const getCardFirstQuestionValue = (card, key) => (
  (Array.isArray(card?.questions) ? card.questions : []).find((question) => question?.[key])?.[key] ?? ''
)

export const getCardSubject = (card) => (
  card?.subject || getCardFirstQuestionValue(card, 'subject') || 'Human Anatomy'
)

export const getCardYear = (card) => (
  card?.assignment?.year || card?.year || getCardFirstQuestionValue(card, 'year') || 'Year not specified'
)

const getCardPracticeSessions = (card = {}) => {
  if (Array.isArray(card.practiceSessions) && card.practiceSessions.length) return card.practiceSessions
  return Array.isArray(card.questions) && card.questions.length
    ? [{
        status: card.status || 'In Progress',
        questions: card.questions,
        mcq: Number(card.mcq || 0),
        saqs: Number(card.saqs || 0),
        laqs: Number(card.laqs || 0),
      }]
    : []
}

const getPracticeQuestionType = (question = {}) => {
  const type = String(question.type ?? question.questionType ?? '').toLowerCase()
  if (type.includes('mcq') || type.includes('multiple')) return 'mcq'
  if (type.includes('laq') || type.includes('long')) return 'laqs'
  if (type.includes('saq') || type.includes('short')) return 'saqs'
  return question.options?.length ? 'mcq' : ''
}

const getSessionTypeCount = (session = {}, typeKey = '') => {
  const directValue = Number(session[typeKey] || 0)
  if (directValue > 0) return directValue

  const questions = Array.isArray(session.questions) ? session.questions : []
  return questions.filter((question) => getPracticeQuestionType(question) === typeKey).length
}

/** Question counts per type that still sit in unfinished practice sessions. */
export const getPendingPracticeTypeCounts = (card = {}) => (
  getCardPracticeSessions(card).reduce((counts, session) => {
    const status = String(session?.status ?? 'In Progress').trim().toLowerCase()
    if (FINISHED_PRACTICE_STATUSES.has(status)) return counts

    return {
      mcq: counts.mcq + getSessionTypeCount(session, 'mcq'),
      saqs: counts.saqs + getSessionTypeCount(session, 'saqs'),
      laqs: counts.laqs + getSessionTypeCount(session, 'laqs'),
    }
  }, { mcq: 0, saqs: 0, laqs: 0 })
)

export const getPracticeCardStatus = (card = {}) => {
  const sessions = getCardPracticeSessions(card)
  const isComplete = sessions.length > 0 && sessions.every((session) => (
    FINISHED_PRACTICE_STATUSES.has(String(session?.status ?? '').trim().toLowerCase())
  ))

  return isComplete ? 'Complete' : 'In Progress'
}

export const getPracticeOverview = (cards = []) => cards.reduce((total, card) => {
  const sessions = card.practiceSessions?.length ? card.practiceSessions : card.questions?.length ? [card] : []
  const status = (session) => String(session.status || '').trim().toLowerCase()
  const completed = (session) => ['complete', 'completed'].includes(status(session)) || Boolean(session.practiceSubmitted)
  const active = sessions.filter((session) => !completed(session) && status(session) !== 'expired')

  total.available += 1
  if (sessions.length && sessions.every(completed)) total.completed += 1
  if (active.some((session) => session.startedAt || Object.hasOwn(session, 'practiceAnswers'))) total.inProgress += 1
  for (const session of active) {
    const count = ['mcq', 'saqs', 'laqs'].reduce((sum, key) => sum + Math.max(0, Number(session[key]) || 0), 0)
    total.remaining += count || session.questions?.length || 0
  }
  return total
}, { available: 0, inProgress: 0, completed: 0, remaining: 0 })

const getCardQuestionIds = (card) => [
  ...(Array.isArray(card?.questions) ? card.questions.map((question) => question?.id) : []),
  ...(Array.isArray(card?.practiceSessions)
    ? card.practiceSessions.flatMap((session) => (
        Array.isArray(session?.questions) ? session.questions.map((question) => question?.id) : []
      ))
    : []),
]

const SHARE_FIELDS = [
  'sharedToStudents', 'shareToStudents', 'isSharedToStudents', 'sharedWithStudents',
  'sharedStudentIds', 'studentShareIds', 'sharedToStudentsAt', 'sharedAssignment',
]

const clearQuestionShareState = (questionIds = []) => {
  const questionIdSet = new Set(questionIds.map((id) => String(id ?? '').trim()).filter(Boolean))
  if (!questionIdSet.size) return

  QUESTION_BANK_STORAGE_KEYS.forEach((storageKey) => {
    try {
      const parsed = JSON.parse(window.localStorage.getItem(storageKey) ?? '[]')
      if (!Array.isArray(parsed)) return

      let didUpdate = false
      const nextQuestions = parsed.map((question) => {
        if (!questionIdSet.has(String(question?.id ?? ''))) return question
        didUpdate = true
        const restQuestion = { ...question }
        SHARE_FIELDS.forEach((field) => delete restQuestion[field])
        return restQuestion
      })

      if (didUpdate) window.localStorage.setItem(storageKey, JSON.stringify(nextQuestions))
    } catch {
      // Ignore malformed storage entries so deleting the practice cards still succeeds.
    }
  })

  window.dispatchEvent(new Event('question-bank-published-questions'))
  window.dispatchEvent(new Event('question-bank-uploaded-questions'))
}

export const deleteAllSharedPracticeCards = (cards = []) => {
  if (typeof window === 'undefined') return

  window.localStorage.setItem(LEARN_PRACTICE_SHARED_CARDS_KEY, JSON.stringify([]))
  clearQuestionShareState(cards.flatMap(getCardQuestionIds))
  window.dispatchEvent(new Event(LEARN_PRACTICE_SHARED_CARDS_EVENT))
}
