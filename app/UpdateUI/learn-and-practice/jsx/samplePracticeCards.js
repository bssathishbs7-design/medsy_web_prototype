import { LEARN_PRACTICE_SHARED_CARDS_EVENT, LEARN_PRACTICE_SHARED_CARDS_KEY } from './learnPracticeUtils'

// Demo data so the Learn & Practice screens can be tried before faculty sharing is connected.

const toDateInput = (date) => date.toISOString().slice(0, 10)
const toTimeInput = (date) => date.toTimeString().slice(0, 5)
const hoursFromNow = (hours) => new Date(Date.now() + hours * 3600 * 1000)

const mcq = (id, questionText, options, correctIndex, rationale) => ({
  id,
  type: 'MCQ',
  marks: 1,
  questionText,
  options: options.map((text, index) => ({ id: `${id}-opt-${index}`, text, isCorrect: index === correctIndex })),
  answerKey: `Correct answer: ${options[correctIndex]}. ${rationale}`,
})

const saq = (id, questionText, modelAnswer, marks = 5) => ({ id, type: 'SAQ', marks, questionText, modelAnswer })

const laq = (id, questionText, parts) => ({
  id,
  type: 'LAQ',
  marks: parts.reduce((total, part) => total + part.marks, 0),
  questionText,
  descriptiveSections: parts.map((part, index) => ({ id: `${id}-part-${index}`, ...part })),
})

const countTypes = (questions) => ({
  mcq: questions.filter((question) => question.type === 'MCQ').length,
  saqs: questions.filter((question) => question.type === 'SAQ').length,
  laqs: questions.filter((question) => question.type === 'LAQ').length,
})

const session = (cardId, practiceNo, questions, sharedHoursAgo, assignment = {}) => ({
  id: `${cardId}-practice-${practiceNo}`,
  practiceNo,
  sharedAt: hoursFromNow(-sharedHoursAgo).toISOString(),
  status: 'In Progress',
  assignment,
  questions,
  ...countTypes(questions),
})

const scheduledFor = (hours) => {
  const start = hoursFromNow(-1)
  const end = hoursFromNow(hours)
  return {
    scheduleEnabled: true,
    startDate: toDateInput(start),
    startTime: toTimeInput(start),
    endDate: toDateInput(end),
    endTime: toTimeInput(end),
  }
}

export const buildSamplePracticeCards = () => {
  const anatomyQuestions = [
    mcq('an-q1', 'Which nerve supplies the deltoid muscle?', ['Radial nerve', 'Axillary nerve', 'Musculocutaneous nerve', 'Suprascapular nerve'], 1, 'The axillary nerve (C5, C6) supplies the deltoid and teres minor.'),
    mcq('an-q2', 'The rotator cuff does NOT include which muscle?', ['Supraspinatus', 'Infraspinatus', 'Teres major', 'Subscapularis'], 2, 'Teres major is not part of the rotator cuff; teres minor is.'),
    mcq('an-q3', 'Winging of the scapula follows injury to the:', ['Long thoracic nerve', 'Thoracodorsal nerve', 'Dorsal scapular nerve', 'Accessory nerve'], 0, 'The long thoracic nerve supplies serratus anterior.'),
    saq('an-q4', 'Describe the boundaries and contents of the axilla.', 'Apex cervicoaxillary canal, base skin fascia, anterior wall pectoralis major minor, posterior wall subscapularis teres major latissimus dorsi, medial wall serratus anterior, lateral wall intertubercular groove. Contents axillary artery vein brachial plexus cords lymph nodes.'),
  ]
  const anatomyLaq = [
    laq('an-q5', 'A 25-year-old fell on an outstretched hand and now cannot abduct the arm beyond 15 degrees, with sensory loss over the regimental badge area.', [
      { questionText: 'Identify the nerve injured and the likely site of injury.', modelAnswer: 'Axillary nerve injury at the surgical neck of the humerus, following fracture or shoulder dislocation.', marks: 5 },
      { questionText: 'Explain the muscles affected and the resulting clinical features.', modelAnswer: 'Deltoid and teres minor paralysis, loss of abduction from 15 to 90 degrees, flattened shoulder contour, sensory loss over the regimental badge area.', marks: 5 },
    ]),
  ]

  const physiologyQuestions = [
    mcq('py-q1', 'The normal resting membrane potential of a nerve fibre is about:', ['-90 mV', '-70 mV', '-55 mV', '+30 mV'], 1, 'Neurons rest near -70 mV; skeletal muscle near -90 mV.'),
    mcq('py-q2', 'Which ion is chiefly responsible for depolarisation of a nerve action potential?', ['Potassium', 'Chloride', 'Sodium', 'Calcium'], 2, 'Voltage-gated sodium channels open, causing rapid sodium influx.'),
    saq('py-q3', 'Explain the absolute refractory period and its significance.', 'Absolute refractory period sodium channel inactivation gates closed, no stimulus can trigger another action potential, limits firing frequency, ensures one-way propagation.'),
  ]

  const pharmacologyQuestions = [
    mcq('ph-q1', 'Drug of choice for anaphylactic shock is:', ['Hydrocortisone', 'Adrenaline', 'Chlorpheniramine', 'Atropine'], 1, 'Intramuscular adrenaline is first-line therapy.'),
    mcq('ph-q2', 'Which of these is a loop diuretic?', ['Spironolactone', 'Hydrochlorothiazide', 'Furosemide', 'Acetazolamide'], 2, 'Furosemide blocks the Na-K-2Cl cotransporter in the thick ascending limb.'),
    saq('ph-q3', 'List four adverse effects of long-term corticosteroid therapy.', 'Osteoporosis, hyperglycaemia, Cushingoid features, adrenal suppression, peptic ulcer, infection risk, cataract, hypertension.', 4),
  ]

  return [
    {
      id: 'sample-an-2-1',
      competencyCode: 'AN 2.1',
      competencyName: 'Describe the anatomy of the shoulder region and the effects of nerve injuries around it',
      subject: 'Human Anatomy',
      year: 'Year 1',
      lastSharedAt: hoursFromNow(-2).toISOString(),
      practiceSessions: [
        session('sample-an-2-1', 1, anatomyQuestions, 26),
        session('sample-an-2-1', 2, [...anatomyQuestions.slice(0, 2), ...anatomyLaq], 2, scheduledFor(3)),
      ],
      ...countTypes([...anatomyQuestions, ...anatomyLaq]),
    },
    {
      id: 'sample-py-1-4',
      competencyCode: 'PY 1.4',
      competencyName: 'Describe the generation and propagation of the nerve action potential',
      subject: 'Physiology',
      year: 'Year 1',
      lastSharedAt: hoursFromNow(-5).toISOString(),
      practiceSessions: [session('sample-py-1-4', 1, physiologyQuestions, 5)],
      ...countTypes(physiologyQuestions),
    },
    {
      id: 'sample-ph-1-12',
      competencyCode: 'PH 1.12',
      competencyName: 'Describe the pharmacology of drugs used in emergencies and common adverse effects',
      subject: 'Pharmacology',
      year: 'Year 2',
      lastSharedAt: hoursFromNow(-30).toISOString(),
      practiceSessions: [session('sample-ph-1-12', 1, pharmacologyQuestions, 30, scheduledFor(48))],
      ...countTypes(pharmacologyQuestions),
    },
  ]
}

export const loadSamplePracticeCards = () => {
  if (typeof window === 'undefined') return []
  const cards = buildSamplePracticeCards()
  window.localStorage.setItem(LEARN_PRACTICE_SHARED_CARDS_KEY, JSON.stringify(cards))
  window.dispatchEvent(new Event(LEARN_PRACTICE_SHARED_CARDS_EVENT))
  return cards
}
