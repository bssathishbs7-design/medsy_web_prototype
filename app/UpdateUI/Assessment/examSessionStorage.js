/**
 * Session handoff for online exam pages. Full assessment payloads (base64 logos /
 * question images) often exceed the ~5MB Storage quota — slim before write.
 */

const EXAM_HANDOFF_KEYS = [
  'vx-online-proctored-exam-assessment',
  'vx-online-practice-exam-assessment',
]

const HEAVY_ROOT_KEYS = new Set([
  'logs',
  'students',
  'roster',
  'evaluationRoster',
  'collegeLogo',
  'collegeLogoPreview',
  'logoPreview',
  'logo',
  'logoName',
])

/** @param {object|null} assessment Assessment and its faculty setup.
 * @returns {string} The configured college logo URL or image data URI.
 */
export const getExamCollegeLogo = (assessment) => {
  const setup = assessment?.setup || {}
  return [setup.collegeLogoPreview, setup.collegeLogo, setup.logoPreview, setup.logo,
    assessment?.collegeLogoPreview, assessment?.collegeLogo, assessment?.logoPreview, assessment?.logo]
    .find(value => typeof value === 'string' && value.trim())?.trim() || ''
}

/** Keep the lobby metadata. Question text stays out of browser storage. */
export const slimAssessmentForSession = (assessment) => {
  if (!assessment || typeof assessment !== 'object') return assessment
  const next = { ...assessment }
  HEAVY_ROOT_KEYS.forEach((key) => {
    if (key in next) delete next[key]
  })
  delete next.paperKey
  delete next.encryptedPaper
  next.questions = []
  next.questionRows = []
  if (next.setup && typeof next.setup === 'object') {
    next.setup = { ...next.setup }
    HEAVY_ROOT_KEYS.forEach((key) => {
      if (key in next.setup) delete next.setup[key]
    })
    next.setup.questions = []
    if (Array.isArray(next.setup.students)) delete next.setup.students
  }
  const logo = getExamCollegeLogo(assessment)
  if (logo) next.logoPreview = logo
  return next
}

/** Minimal fallback when even the slim payload exceeds quota. */
export const minimalAssessmentForSession = (assessment) => {
  if (!assessment || typeof assessment !== 'object') return assessment
  const id = assessment.id || assessment.assessmentId || assessment.setup?.assessmentId || ''
  return {
    id,
    assessmentId: assessment.assessmentId || id,
    assessmentName: assessment.assessmentName || assessment.name || assessment.setup?.assessmentName || '',
    name: assessment.name || assessment.assessmentName || '',
    examMode: assessment.examMode || assessment.setup?.examMode || 'online',
    supervisionType: assessment.supervisionType || assessment.setup?.supervisionType || '',
    examType: assessment.examType || assessment.setup?.examType || '',
    totalDuration: assessment.totalDuration || assessment.setup?.totalDuration || '',
    examDate: assessment.examDate || assessment.setup?.examDate || '',
    startTime: assessment.startTime || assessment.setup?.startTime || '',
    endDate: assessment.endDate || assessment.setup?.endDate || '',
    endTime: assessment.endTime || assessment.setup?.endTime || '',
    includeInstructions: assessment.includeInstructions || assessment.setup?.includeInstructions || '',
    instructionsHtml: '',
    studentInstructions: '',
    questions: [],
    setup: {
      assessmentId: id,
      assessmentName: assessment.assessmentName || assessment.setup?.assessmentName || '',
      examMode: assessment.examMode || assessment.setup?.examMode || 'online',
      supervisionType: assessment.supervisionType || assessment.setup?.supervisionType || '',
      totalDuration: assessment.totalDuration || assessment.setup?.totalDuration || '',
      questions: [],
    },
    _sessionHandoffMinimal: true,
  }
}

const clearExamHandoffKeys = (storage) => {
  EXAM_HANDOFF_KEYS.forEach((key) => {
    try {
      storage.removeItem(key)
    } catch {
      // ignore
    }
  })
}

/**
 * Write assessment handoff into sessionStorage without blowing the quota.
 * @returns {{ ok: boolean, mode: 'full'|'slim'|'minimal'|'failed', error?: Error }}
 */
export const writeExamSessionAssessment = (storageKey, assessment) => {
  if (typeof window === 'undefined' || !storageKey) {
    return { ok: false, mode: 'failed', error: new Error('Storage unavailable') }
  }
  const storage = window.sessionStorage
  const slim = slimAssessmentForSession(assessment)
  const withoutLogo = slim && typeof slim === 'object' ? { ...slim } : slim
  if (withoutLogo && typeof withoutLogo === 'object') delete withoutLogo.logoPreview
  const attempts = [
    { mode: 'slim', value: slim },
    // A large embedded logo must not discard questions or prevent exam entry.
    ...(slim?.logoPreview ? [{ mode: 'slim', value: withoutLogo }] : []),
    { mode: 'minimal', value: minimalAssessmentForSession(assessment) },
  ]

  for (const attempt of attempts) {
    try {
      storage.setItem(storageKey, JSON.stringify(attempt.value))
      return { ok: true, mode: attempt.mode }
    } catch (error) {
      const quota = error?.name === 'QuotaExceededError'
        || error?.code === 22
        || /exceeded the quota/i.test(String(error?.message || ''))
      if (!quota) {
        return { ok: false, mode: 'failed', error }
      }
      clearExamHandoffKeys(storage)
    }
  }

  try {
    // Last resort: clear more session clutter then minimal again.
    clearExamHandoffKeys(storage)
    storage.setItem(storageKey, JSON.stringify(minimalAssessmentForSession(assessment)))
    return { ok: true, mode: 'minimal' }
  } catch (error) {
    return { ok: false, mode: 'failed', error }
  }
}
