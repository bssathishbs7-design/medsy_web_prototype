"use client";
import { buildStudentReport, downloadStudentReport } from './assessmentReportExport.jsx'
import { AssessmentAnalyticsGraphGrid } from './AssessmentAnalyticsGraphs'

import { AlertCircle, ArrowLeft, Award, ChartColumnBig, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, ClipboardList, Clock3, Download, FileText, Filter, Image as ImageIcon, Info, Lock, LogOut, Moon, Pencil, Percent, Plus, RotateCcw, Search, Settings, SlidersHorizontal, Sun, Trash2, UserX, Users, X } from '../components/icons'
import { useEffect, useMemo, useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { APP_PAGES } from '../config/appPages'
import '../../css-styles/css/Assessment/assessment-pages.css'
import { getStudentAuthToken } from '../../commonFunction/commonFunction'
import { getNewUiAssessmentResult } from '../../helper/apicalls/components/assessment'
import { EvaluationReport, EvaluationGuidance, getGuidanceText, hasEvaluationMarks } from './EvaluationReport'
import {
  buildPublishedQuestionEvaluationState,
} from './publishedResultHydrate'
import { assessmentYearLabel, storedPercentage, sectionTitle, isStoredAnalytics, studentChartsFromAnalytics } from './analyticsAdapter.js'

const ASSESSMENT_EVALUATION_SELECTED_KEY = 'vx-assessment-evaluation-selected'
const ASSESSMENT_PUBLISHED_STORAGE_KEY = 'vx-assessment-published'
const ASSESSMENT_PUBLISHED_CHANGED_EVENT = 'vx-assessment-published-changed'
const ASSESSMENT_OVERALL_ANALYTICS_SOURCE_KEY = 'vx-assessment-overall-analytics-source'
const ASSESSMENT_EVALUATION_STUDENT_KEY = 'vx-assessment-evaluation-student'
const ASSESSMENT_STUDENT_RESULT_SOURCE_KEY = 'vx-assessment-student-result-source'
const CREATE_ASSESSMENT_QUESTIONS_KEY = 'vx-create-assessment-questions'
const CREATE_ASSESSMENT_SECTION_TITLES_KEY = 'vx-create-assessment-section-titles'
const CREATE_ASSESSMENT_SECTION_ORDER_KEY = 'vx-create-assessment-section-order'
const CREATE_ASSESSMENT_CUSTOM_SECTIONS_KEY = 'vx-create-assessment-custom-sections'
const ASSESSMENT_CREATE_INITIAL_TAB_KEY = 'vx-assessment-create-initial-tab'
const STUDENT_EXAM_SESSION_KEY = 'vx-student-exam-session'
const STUDENT_EXAM_SESSION_EVENT = 'vx-student-exam-session-changed'
const STUDENT_EXAM_SUBMISSION_STATUS_KEY = 'vx-student-exam-submission-status'
const STUDENT_EXAM_SUBMISSION_STATUS_EVENT = 'vx-student-exam-submission-status-changed'
const ASSESSMENT_EVALUATION_ATTENDANCE_KEY = 'vx-assessment-evaluation-attendance'
const ASSESSMENT_STUDENT_QUESTION_EVALUATION_KEY = 'vx-assessment-student-question-evaluation'
const ASSESSMENT_STUDENT_EVALUATION_STATUS_KEY = 'vx-assessment-student-evaluation-status'
const ONLINE_PROCTORED_ATTEMPT_STORAGE_KEY = 'vx-online-proctored-exam-attempts'
const PREVIEW_SECTION_CONFIG = [
  { key: 'MCQ', defaultTitle: 'Multiple Choice Question' },
  { key: 'SAQs', defaultTitle: 'Short Answer Questions' },
  { key: 'MEQs', defaultTitle: 'Modified Essay Questions' },
  { key: 'LAQs', defaultTitle: 'Long Answer Questions' },
]
const PREVIEW_SECTION_KEY_SET = new Set(PREVIEW_SECTION_CONFIG.map((section) => section.key))

/** Render a submitted plain-text or rich-text answer using allowed HTML elements.
 * @param {{answer: string | {format: string, html: string}, submitted: boolean}} props
 */
function SubmittedDescriptiveAnswer({ answer, submitted }) {
  const rich = answer?.format === 'html' && typeof answer.html === 'string'
  const value = rich ? answer.html : typeof answer === 'string' ? answer : ''
  const hasContent = rich
    ? /<img\b/i.test(value) || Boolean(value.replace(/<[^>]*>/g, '').trim())
    : Boolean(String(value || '').trim())
  const renderRichAnswer = () => {
    if (typeof DOMParser === 'undefined') return value.replace(/<[^>]*>/g, '')
    const document = new DOMParser().parseFromString(value, 'text/html')
    const allowed = new Set(['p', 'div', 'span', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'ul', 'ol', 'li', 'blockquote', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'h2', 'h3', 'h4', 'img'])
    const convert = (node, key) => {
      if (node.nodeType === 3) return node.textContent
      if (node.nodeType !== 1) return null
      const Tag = node.tagName.toLowerCase()
      if (['script', 'style', 'iframe', 'object', 'embed'].includes(Tag)) return null
      const children = Array.from(node.childNodes).map(convert)
      if (!allowed.has(Tag)) return children
      if (Tag === 'img') {
        const src = node.getAttribute('src') || ''
        return /^(https?:\/\/|data:image\/(png|jpeg|webp);base64,)/i.test(src)
          ? <img key={key} src={src} alt={node.getAttribute('alt') || 'Student answer attachment'} />
          : null
      }
      if (Tag === 'br') return <br key={key} />
      return <Tag key={key}>{children}</Tag>
    }
    return Array.from(document.body.childNodes).map(convert)
  }
  return (
    <section className="assessment-student-written-answer" aria-label="Your answer">
      <strong>Your answer</strong>
      {submitted && hasContent
        ? <div className="assessment-student-rich-answer">{rich ? renderRichAnswer() : value}</div>
        : <p>{submitted ? 'No answer submitted.' : 'Response not submitted yet.'}</p>}
    </section>
  )
}

const readSelectedAssessment = () => {
  try {
    const storedAssessment = window.sessionStorage.getItem(ASSESSMENT_EVALUATION_SELECTED_KEY)
    return storedAssessment ? JSON.parse(storedAssessment) : null
  } catch {
    return null
  }
}

const readSelectedStudent = () => {
  try {
    const storedStudent = window.sessionStorage.getItem(ASSESSMENT_EVALUATION_STUDENT_KEY)
    return storedStudent ? JSON.parse(storedStudent) : null
  } catch {
    return null
  }
}

const readStorageObject = (key) => {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(key) || 'null')
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

const writeStorageObject = (key, value) => {
  window.localStorage.setItem(key, JSON.stringify(value))
}

const getAssessmentYear = (assessment) => assessment?.academicYear
  || assessment?.setup?.academicYear
  || '2025 - 2026'

const getAssessmentValue = (assessment, key, fallback = '-') => assessment?.[key]
  || assessment?.setup?.[key]
  || fallback

const getAssessmentLogo = (assessment) => assessment?.logoPreview
  || assessment?.setup?.logoPreview
  || ''

const getAssessmentControlId = (assessment) => (
  assessment?.id || assessment?.assessmentId || assessment?.setup?.assessmentId || 'selected-assessment'
)

const getManualAttendanceStorageKey = (assessment) => (
  `${ASSESSMENT_EVALUATION_ATTENDANCE_KEY}:${getAssessmentControlId(assessment)}`
)

const getStudentQuestionEvaluationStorageKey = (assessment, student) => (
  `${ASSESSMENT_STUDENT_QUESTION_EVALUATION_KEY}:${getAssessmentControlId(assessment)}:${student?.id || 'student'}`
)

const getStudentEvaluationStatusStorageKey = (assessment) => (
  `${ASSESSMENT_STUDENT_EVALUATION_STATUS_KEY}:${getAssessmentControlId(assessment)}`
)

const isOfflineAssessment = (assessment) => String(
  assessment?.examMode
  || assessment?.mode
  || assessment?.setup?.examMode
  || assessment?.setup?.mode
  || '',
).toLowerCase().includes('offline')

const stripHtml = (value) => String(value ?? '')
  .replace(/_x000d_/gi, ' ')
  .replace(/<\/?[A-Za-z][^>]*>/g, '')
  .replace(/&nbsp;/g, ' ')
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .replace(/&amp;/g, '&')
  .trim()

const parseMarksValue = (value) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

const isDescriptiveQuestionType = (type) => (
  type === 'Descriptive Question'
  || String(type ?? '').toLowerCase().includes('descriptive')
  || String(type ?? '').includes('SAQs')
  || String(type ?? '').includes('MEQs')
  || String(type ?? '').includes('LAQs')
)

const asDescriptivePlainText = (value) => stripHtml(value).trim()

const pickDescriptivePartText = (item = {}) => (
  item?.sub_question
  ?? item?.inside_question
  ?? item?.subQuestion
  ?? item?.questionText
  ?? item?.prompt
  ?? item?.text
  ?? item?.title
  ?? (typeof item?.question === 'string' ? item.question : item?.question?.question)
  ?? item?.question_data?.question
  ?? ''
)

const resolveGeneratedSubRows = (question = {}) => {
  const generation = (
    question.generationOutput && typeof question.generationOutput === 'object'
      ? question.generationOutput
      : (question.generation_output && typeof question.generation_output === 'object'
        ? question.generation_output
        : null)
  )
  if (Array.isArray(generation?.sub_questions) && generation.sub_questions.length) {
    return generation.sub_questions
  }

  const apiSubs = Array.isArray(question.sub_questions) ? question.sub_questions : []
  if (apiSubs.length) {
    return apiSubs.map((sub) => {
      const nested = sub?.question_data
        || (sub?.question && typeof sub.question === 'object' ? sub.question : null)
      if (nested) {
        return {
          ...sub,
          sub_question: nested.question ?? nested.questionText ?? sub.sub_question,
          sub_marks: nested.mark ?? nested.marks ?? sub.sub_marks ?? sub.marks,
          questionText: nested.question ?? nested.questionText ?? sub.questionText,
          inside_questions: sub.inside_questions || nested.inside_questions || nested.sub_questions || [],
        }
      }
      if (typeof sub?.question === 'string') {
        return { ...sub, sub_question: sub.question, questionText: sub.question }
      }
      return sub
    })
  }

  return Array.isArray(question.subQuestions) ? question.subQuestions : []
}

const pickBestDescriptivePartText = (part = {}, generatedText = '', parentText = '') => {
  const candidates = [
    asDescriptivePlainText(part?.sub_question),
    asDescriptivePlainText(part?.inside_question),
    asDescriptivePlainText(part?.subQuestion),
    asDescriptivePlainText(generatedText),
    asDescriptivePlainText(part?.questionText),
    asDescriptivePlainText(part?.prompt),
    asDescriptivePlainText(part?.text),
    asDescriptivePlainText(part?.title),
    asDescriptivePlainText(typeof part?.question === 'string' ? part.question : part?.question?.question),
    asDescriptivePlainText(part?.question_data?.question),
  ].filter(Boolean)
  if (!candidates.length) return ''
  if (!parentText) return candidates[0]
  return candidates.find((text) => text.toLowerCase() !== parentText) || candidates[0]
}

const getDescriptiveSubQuestions = (question = {}) => {
  const existing = Array.isArray(question.descriptiveSections)
    ? question.descriptiveSections.filter(Boolean)
    : []
  const sourceGenerated = resolveGeneratedSubRows(question)
  const parentText = asDescriptivePlainText(
    question?.questionText
    ?? question?.generationOutput?.main_question
    ?? question?.generation_output?.main_question
    ?? question?.title
    ?? question?.question
  ).toLowerCase()

  const mapGenerated = (sub, sectionIndex) => ({
    ...sub,
    id: sub?.id || `generated-sub-${sectionIndex}`,
    questionText: pickBestDescriptivePartText(sub, sub?.sub_question ?? sub?.questionText ?? '', parentText),
    marks: sub?.sub_marks ?? sub?.marks ?? sub?.mark ?? '',
    modelExplanation: sub?.sub_explanation ?? sub?.modelExplanation ?? '',
    answerKey: sub?.sub_explanation ?? sub?.answerKey ?? '',
    children: (Array.isArray(sub?.inside_questions) ? sub.inside_questions : (Array.isArray(sub?.children) ? sub.children : [])).map((inside, childIndex) => ({
      ...inside,
      id: inside?.id || `generated-inside-${sectionIndex}-${childIndex}`,
      questionText: pickBestDescriptivePartText(inside, inside?.inside_question ?? inside?.questionText ?? '', parentText),
      marks: inside?.inside_marks ?? inside?.marks ?? inside?.mark ?? '',
      modelExplanation: inside?.inside_explanation ?? inside?.modelExplanation ?? '',
      answerKey: inside?.inside_explanation ?? inside?.answerKey ?? '',
    })),
  })

  if (!existing.length) {
    return sourceGenerated.map(mapGenerated)
  }

  return existing.map((section, sectionIndex) => {
    const generatedSub = sourceGenerated[sectionIndex] || {}
    const generatedSectionText = String(
      generatedSub.sub_question ?? generatedSub.questionText ?? '',
    ).trim()
    const resolvedSectionText = pickBestDescriptivePartText(section, generatedSectionText, parentText)
    const existingChildren = Array.isArray(section.children) ? section.children : []
    const generatedChildren = Array.isArray(generatedSub.inside_questions)
      ? generatedSub.inside_questions
      : (Array.isArray(generatedSub.children) ? generatedSub.children : [])
    const childSource = existingChildren.length ? existingChildren : generatedChildren

    return {
      ...section,
      questionText: resolvedSectionText,
      marks: section.marks ?? generatedSub.sub_marks ?? generatedSub.marks ?? section.mark,
      answerKey: getAnswerKeyText(section) || getAnswerKeyText(generatedSub),
      children: childSource.map((child, childIndex) => {
        const generatedChild = generatedChildren[childIndex] || {}
        const generatedChildText = String(
          generatedChild.inside_question ?? generatedChild.questionText ?? '',
        ).trim()
        return {
          ...child,
          questionText: pickBestDescriptivePartText(child, generatedChildText, parentText),
          marks: child.marks ?? generatedChild.inside_marks ?? generatedChild.marks ?? child.mark,
          answerKey: getAnswerKeyText(child) || getAnswerKeyText(generatedChild),
        }
      }),
    }
  })
}

const getQuestionMarksTotal = (item) => {
  if (isDescriptiveQuestionType(item?.type)) {
    const sections = getDescriptiveSubQuestions(item)
    const sectionMarks = sections.reduce((total, section) => {
      const children = Array.isArray(section.children) ? section.children : []
      const childMarks = children.reduce((sum, child) => sum + parseMarksValue(child.marks), 0)
      const ownMarks = children.length ? 0 : parseMarksValue(section.marks)
      return total + ownMarks + childMarks
    }, 0)
    const totalMarks = (sections.length ? 0 : parseMarksValue(item?.marks)) + sectionMarks
    return totalMarks || (stripHtml(pickDescriptivePartText(item)) ? 2 : 0)
  }

  if (item?.type === 'MCQ' && !parseMarksValue(item?.marks)) return 1
  return parseMarksValue(item?.marks)
}

const getDescriptiveSectionMarks = (section) => {
  const children = Array.isArray(section?.children) ? section.children : []
  if (children.length) {
    return children.reduce((total, child) => total + (getQuestionMarksTotal(child) || parseMarksValue(child?.marks)), 0)
  }
  return getQuestionMarksTotal(section) || parseMarksValue(section?.marks)
}

const getDescriptiveScoringItems = (question, index) => {
  const baseKey = getQuestionKey(question, `descriptive-${index + 1}`)
  const sections = getDescriptiveSubQuestions(question)

  if (!sections.length) {
    return [{ key: baseKey, maxMarks: getQuestionMarksTotal(question), tagSources: [question] }]
  }

  return sections.flatMap((section, sectionIndex) => {
    const sectionKey = getQuestionKey(section, `${baseKey}-section-${sectionIndex + 1}`)
    const children = Array.isArray(section.children) ? section.children : []

    if (!children.length) {
      return [{ key: sectionKey, maxMarks: getDescriptiveSectionMarks(section), tagSources: [section, question] }]
    }

    return children.map((child, childIndex) => ({
      key: getQuestionKey(child, `${sectionKey}-child-${childIndex + 1}`),
      maxMarks: getQuestionMarksTotal(child) || parseMarksValue(child?.marks),
      tagSources: [child, section, question],
    }))
  })
}

const getQuestionText = (item, fallback = 'Question not available') => (
  stripHtml(pickDescriptivePartText(item) || fallback)
)

const getQuestionKey = (item, fallback) => String(
  item?.id
  || item?.questionId
  || item?._id
  || fallback
)

const getQuestionImages = (item) => {
  const candidates = [
    item?.images,
    item?.questionImages,
    item?.image_urls,
    item?.image_url,
    item?.attachments,
    item?.media,
    item?.imagePreview,
    item?.questionImagePreview,
    item?.imageUrl,
    item?.questionImageUrl,
    item?.image,
    item?.questionImage,
  ].filter(Boolean)

  return candidates.flatMap((candidate) => {
    const values = Array.isArray(candidate) ? candidate : [candidate]
    return values.map((image, index) => {
      if (typeof image === 'string') return { id: `${image}-${index}`, url: image, name: `Question image ${index + 1}` }
      const url = image?.url || image?.src || image?.previewUrl || image?.preview || image?.dataUrl || image?.imageUrl || image?.image_url || image?.fileUrl || image?.base64 || image?.path
      return url ? { id: image?.id || `${url}-${index}`, url, name: image?.name || image?.fileName || `Question image ${index + 1}` } : null
    }).filter(Boolean)
  })
}

const getOptionText = (option, fallback) => (
  stripHtml(option?.label ?? option?.text ?? option?.value ?? option?.title ?? fallback)
)

const getQuestionOptions = (question) => (
  Array.isArray(question?.options) ? question.options.filter((option) => getOptionText(option, '')) : []
)

const getCorrectOptionIndexes = (question) => {
  const options = getQuestionOptions(question)
  const correctIds = Array.isArray(question?.correctOptionIds) ? question.correctOptionIds.map(String) : []

  return options
    .map((option, index) => ((option?.isCorrect === true || correctIds.includes(String(option?.id))) ? index : -1))
    .filter((index) => index >= 0)
}

const getCorrectOptionLabel = (question) => {
  const labels = getCorrectOptionIndexes(question).map((index) => String.fromCharCode(65 + index))
  return labels.length ? labels.join(', ') : '-'
}

const getCorrectOptionAnswerText = (question) => {
  const options = getQuestionOptions(question)
  const answers = getCorrectOptionIndexes(question).map((index) => {
    const label = String.fromCharCode(65 + index)
    const text = getOptionText(options[index], '')
    return text ? `${label} - ${text}` : label
  })
  return answers.length ? answers.join(', ') : '-'
}

const getAnswerKeyText = (item) => [item?.answerKey, item?.expectedAnswer, item?.modelExplanation, item?.sub_explanation, item?.inside_explanation, item?.answer]
  .map((value) => stripHtml(value ?? '')).find(Boolean) || ''

/** Expand run-together list markers before bold answer-key labels into Markdown bullets.
 * @param {string} text Stored answer key, including Markdown formatting.
 * @returns {string} Answer key with each labeled point on its own line.
 */
const formatAnswerKeyLists = (text) => text
  .replace(/(^|[^\d\n])\d+[.)][ \t]*(?=\*\*[^*\n]+\*\*)/g, '$1\n\n- ')
  .replace(/([^\n])[ \t]+[*•][ \t]+(?=\*\*[^*\n]+\*\*)/g, '$1\n\n- ')
  .trim()

const getOnlineMcqQuestionKey = (question, index) => String(question?.id ?? `mcq-${index}`)

const getTagValues = (value) => {
  const values = Array.isArray(value) ? value : [value]
  return values
    .map((item) => stripHtml(item?.label ?? item?.value ?? item))
    .filter(Boolean)
}

const getQuestionTagItems = (item, fallback = {}) => [
  { label: 'Year', values: getTagValues(item?.year || fallback?.year) },
  { label: 'Subject', values: getTagValues(item?.subject || fallback?.subject) },
  { label: 'Topics', values: getTagValues(item?.topics?.length ? item.topics : fallback?.topics) },
  { label: 'Competency', values: getTagValues(item?.competencies?.length ? item.competencies : fallback?.competencies) },
  { label: 'Category', values: getTagValues(item?.questionCategory || fallback?.questionCategory) },
  { label: 'Thinking Level', values: getTagValues(item?.thinkingLevel || fallback?.thinkingLevel) },
  { label: 'Difficulty Level', values: getTagValues(item?.difficultyLevel || fallback?.difficultyLevel) },
  { label: 'Cognitive Level', values: getTagValues(item?.cognitiveLevel || fallback?.cognitiveLevel) },
  { label: 'Cognitive Function', values: getTagValues(item?.cognitiveFunction || fallback?.cognitiveFunction) },
  { label: 'Skill Focus', values: getTagValues(item?.skillFocus || fallback?.skillFocus) },
  { label: 'Organ System', values: getTagValues(item?.organSystem || fallback?.organSystem) },
  { label: 'Organ Sub-System', values: getTagValues((item?.organSubSystems?.length ? item.organSubSystems : fallback?.organSubSystems)) },
  { label: 'Key Concept', values: getTagValues((item?.keyConcepts?.length ? item.keyConcepts : fallback?.keyConcepts)) },
].filter((tag) => tag.values.length)

const RESULT_TAG_ANALYTICS = {
  questionCategory: {
    title: 'Question Category',
    heading: 'Progress Based Mastery',
    field: 'questionCategory',
    labels: [
      { label: 'Direct Comprehension', aliases: ['direct'] },
      { label: 'Reasoning Skills', aliases: ['reasoning'] },
      { label: 'Critical Thinking', aliases: ['critical'] },
      { label: 'Application', aliases: ['application', 'apply'] },
    ],
  },
  thinkingLevel: {
    title: 'Thinking Level',
    field: 'thinkingLevel',
    labels: [
      { label: 'HoT - Higher Order Thinking', aliases: ['hot', 'higher order'] },
      { label: 'LoT - Lower Order Thinking', aliases: ['lot', 'lower order'] },
    ],
  },
  cognitiveLevel: {
    title: 'Cognitive Level',
    heading: 'Cognitive Levels - Blooms Taxonomy',
    field: 'cognitiveLevel',
    labels: [
      { label: 'Remember', aliases: ['remember'] },
      { label: 'Evaluate', aliases: ['evaluate'] },
      { label: 'Apply', aliases: ['apply', 'application'] },
      { label: 'Analyse', aliases: ['analyse', 'analyze'] },
      { label: 'Understand', aliases: ['understand'] },
    ],
  },
  cognitiveFunction: {
    title: 'Cognitive Function',
    field: 'cognitiveFunction',
    labels: [
      { label: 'Attention & Cue Detection', aliases: ['attention', 'cue detection'] },
      { label: 'Working Memory', aliases: ['working memory'] },
      { label: 'Pattern Recognition', aliases: ['pattern recognition'] },
      { label: 'Prioritization/Executive Function', aliases: ['prioritization', 'prioritisation', 'executive function'] },
      { label: 'Judgement & Decision Making', aliases: ['judgement', 'judgment', 'decision making'] },
      { label: 'Metacognition (Reflection)', aliases: ['metacognition', 'reflection'] },
    ],
  },
  skillFocus: {
    title: 'Skill Focus',
    heading: 'Skill Focus Categories',
    field: 'skillFocus',
    labels: [
      { label: 'Diagnosis', aliases: ['diagnosis'] },
      { label: 'Investigation', aliases: ['investigation'] },
      { label: 'Treatment', aliases: ['treatment'] },
      { label: 'Management', aliases: ['management'] },
      { label: 'Prognosis', aliases: ['prognosis'] },
      { label: 'Prevention', aliases: ['prevention'] },
      { label: 'Knowledge', aliases: ['knowledge'] },
      { label: 'Data Interpretation', aliases: ['data interpretation'] },
      { label: 'Risk Assessment', aliases: ['risk assessment'] },
      { label: 'Ethics', aliases: ['ethics'] },
      { label: 'Communication', aliases: ['communication'] },
      { label: 'Patient Safety', aliases: ['patient safety'] },
      { label: 'Regulations or Protocols', aliases: ['regulations', 'protocols'] },
    ],
  },
}

const RESULT_CHART_COLORS = ['#2ecda3', '#f0d436', '#6bb6e8', '#b9caf2', '#c18beb', '#6e8ee8', '#8fd8b8', '#f5cf7d', '#9479c8', '#62b783']

const normalizeTagLabel = (value = '') => String(value).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

const isMatchingTagValue = (value, tag) => {
  const normalizedValue = normalizeTagLabel(value)
  if (!normalizedValue) return false
  const candidates = [tag.label, ...(tag.aliases || [])].map(normalizeTagLabel)
  return candidates.some((candidate) => normalizedValue === candidate || normalizedValue.includes(candidate) || candidate.includes(normalizedValue))
}

const readStoredAttempt = (assessment, student) => {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(ONLINE_PROCTORED_ATTEMPT_STORAGE_KEY) || 'null')
    const attempt = parsed?.[getAssessmentControlId(assessment)]?.[student?.id]
    return attempt && typeof attempt === 'object' ? attempt : {}
  } catch {
    return {}
  }
}

const getAssessmentStorageSuffix = (setup) => {
  setup = setup || {}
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

const getAssessmentQuestionsStorageKey = (setup = {}) => (
  `${CREATE_ASSESSMENT_QUESTIONS_KEY}:${getAssessmentStorageSuffix(setup)}`
)

const isCustomPreviewSectionKey = (key) => String(key ?? '').startsWith('custom-section-')

const getSummaryTypeLabel = (type) => {
  if (type === 'MCQ') return 'MCQ'
  if (String(type).includes('MEQs')) return 'MEQs'
  if (String(type).includes('LAQs')) return 'LAQs'
  if (String(type).includes('SAQs') || type === 'Descriptive Question') return 'SAQs'
  return type || 'Question'
}

const getPreviewSectionKey = (item) => (
  PREVIEW_SECTION_KEY_SET.has(item?.previewSectionKey) || isCustomPreviewSectionKey(item?.previewSectionKey)
    ? item.previewSectionKey
    : getSummaryTypeLabel(item?.type)
)

const getPreviewSectionTitles = (setup = {}) => {
  const suffix = getAssessmentStorageSuffix(setup)
  const defaults = PREVIEW_SECTION_CONFIG.reduce((titles, section) => ({
    ...titles,
    [section.key]: section.defaultTitle,
  }), {})
  const customSections = readStorageObject(`${CREATE_ASSESSMENT_CUSTOM_SECTIONS_KEY}:${suffix}`)
  const customTitles = Array.isArray(customSections)
    ? Object.fromEntries(customSections.map((section) => [
      section.key,
      section.title || section.defaultTitle || 'New Section',
    ]))
    : {}
  const savedTitles = readStorageObject(`${CREATE_ASSESSMENT_SECTION_TITLES_KEY}:${suffix}`)

  return {
    ...defaults,
    ...customTitles,
    ...(savedTitles && typeof savedTitles === 'object' ? savedTitles : {}),
  }
}

const getPreviewSectionOrder = (setup = {}, questions = []) => {
  const suffix = getAssessmentStorageSuffix(setup)
  const defaultOrder = PREVIEW_SECTION_CONFIG.map((section) => section.key)
  const savedOrder = readStorageObject(`${CREATE_ASSESSMENT_SECTION_ORDER_KEY}:${suffix}`)
  const orderedKeys = Array.isArray(savedOrder) ? savedOrder : []
  const questionKeys = questions.map(getPreviewSectionKey).filter(Boolean)

  return [
    ...orderedKeys,
    ...defaultOrder,
    ...questionKeys,
  ].filter((key, index, rows) => rows.indexOf(key) === index)
}

const readAssessmentQuestions = (assessment) => {
  const attachedQuestions = [
    assessment?.questionRows,
    assessment?.questions,
    assessment?.selectedQuestions,
    assessment?.setup?.questions,
    assessment?.setup?.selectedQuestions,
  ].find((items) => Array.isArray(items) && items.length)

  if (attachedQuestions) return attachedQuestions

  try {
    const parsed = JSON.parse(window.localStorage.getItem(getAssessmentQuestionsStorageKey(assessment?.setup ?? assessment)) || '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

const formatTwoDigit = (value) => String(Number(value) || 0).padStart(2, '0')

const DEFAULT_ATTAINMENT_LEVELS = [
  { level: '0', minPercentage: '0', maxPercentage: '30' },
  { level: '1', minPercentage: '31', maxPercentage: '49' },
  { level: '2', minPercentage: '50', maxPercentage: '70' },
  { level: '3', minPercentage: '71', maxPercentage: '100' },
]

/** Resolve the result outcome from the highest configured attainment level.
 * @param {Object} assessment API assessment and setup.
 * @param {number|null} percentage Student result percentage.
 * @returns {{achieved:boolean,resultLabel:string,thresholdLabel:string}|null} Display outcome.
 */
const getStudentAttainmentOutcome = (assessment, percentage) => {
  if (percentage == null || percentage === '' || !Number.isFinite(Number(percentage))) return null
  const levels = assessment?.attainmentLevels || assessment?.setup?.attainmentLevels
  const validLevels = (Array.isArray(levels) ? levels : [])
    .filter((row) => row?.minPercentage != null && String(row.minPercentage).trim() !== '')
    .map((row) => ({ level: Number(row.level), min: Number(row.minPercentage), max: Number(row.maxPercentage) }))
    .filter((row) => Number.isFinite(row.min) && row.min >= 0 && row.min <= 100)
    .sort((left, right) => Number.isFinite(left.level) && Number.isFinite(right.level) && left.level !== right.level
      ? right.level - left.level : (right.max || 0) - (left.max || 0))
  if (!validLevels.length) return null
  const achieved = Number(percentage) >= validLevels[0].min
  return { achieved, resultLabel: achieved ? 'Achieved' : 'Not Achieved', thresholdLabel: achieved ? 'Threshold Achieved' : 'Threshold Not Achieved' }
}

const DEFAULT_BLOOMS_THRESHOLDS = {
  remember: '50',
  understand: '50',
  apply: '50',
  analyze: '60',
  evaluate: '60',
  create: '60',
}

const BLOOMS_THRESHOLD_FIELDS = [
  ['remember', 'Remember'],
  ['understand', 'Understand'],
  ['apply', 'Apply'],
  ['analyze', 'Analyze'],
  ['evaluate', 'Evaluate'],
  ['create', 'Create'],
]

const cloneThresholdLevels = (levels) => (
  Array.isArray(levels) && levels.length
    ? levels.map((row, index) => ({
      level: String(row?.level ?? index),
      minPercentage: String(row?.minPercentage ?? ''),
      maxPercentage: String(row?.maxPercentage ?? ''),
    }))
    : DEFAULT_ATTAINMENT_LEVELS.map((row) => ({ ...row }))
)

const buildAssessmentThresholdConfig = (assessment) => {
  const setup = assessment?.setup || {}
  const bloomsThresholds = setup.bloomsThresholds || assessment?.bloomsThresholds || {}

  return {
    attainmentLevels: cloneThresholdLevels(assessment?.attainmentLevels || setup.attainmentLevels),
    lotThreshold: String(setup.lotThreshold ?? assessment?.lotThreshold ?? '70'),
    hotThreshold: String(setup.hotThreshold ?? assessment?.hotThreshold ?? '60'),
    bloomsThresholds: BLOOMS_THRESHOLD_FIELDS.reduce((values, [key]) => ({
      ...values,
      [key]: String(bloomsThresholds[key] ?? DEFAULT_BLOOMS_THRESHOLDS[key]),
    }), {}),
  }
}

const normalizeThresholdConfig = (config) => ({
  attainmentLevels: cloneThresholdLevels(config?.attainmentLevels)
    .filter((row) => row.level !== '' || row.minPercentage !== '' || row.maxPercentage !== '')
    .map((row, index) => ({
      level: row.level === '' ? index : Number(row.level),
      minPercentage: row.minPercentage === '' ? 0 : Number(row.minPercentage),
      maxPercentage: row.maxPercentage === '' ? 0 : Number(row.maxPercentage),
    })),
  lotThreshold: config?.lotThreshold === '' ? '' : Number(config?.lotThreshold),
  hotThreshold: config?.hotThreshold === '' ? '' : Number(config?.hotThreshold),
  bloomsThresholds: BLOOMS_THRESHOLD_FIELDS.reduce((values, [key]) => ({
    ...values,
    [key]: config?.bloomsThresholds?.[key] === '' ? '' : Number(config?.bloomsThresholds?.[key]),
  }), {}),
})

const mergeAssessmentThresholdConfig = (assessment, config) => {
  const normalized = normalizeThresholdConfig(config)
  return {
    ...assessment,
    attainmentLevels: normalized.attainmentLevels,
    lotThreshold: normalized.lotThreshold,
    hotThreshold: normalized.hotThreshold,
    bloomsThresholds: normalized.bloomsThresholds,
    setup: {
      ...(assessment?.setup || {}),
      attainmentLevels: normalized.attainmentLevels,
      lotThreshold: normalized.lotThreshold,
      hotThreshold: normalized.hotThreshold,
      bloomsThresholds: normalized.bloomsThresholds,
    },
  }
}

const ROMAN_LABELS = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x']
const ALPHA_LABELS = 'abcdefghijklmnopqrstuvwxyz'.split('')
const getRomanLabel = (index) => `${ROMAN_LABELS[index] || index + 1}.`
const getAlphaLabel = (index) => `${ALPHA_LABELS[index] || index + 1}.`

const getQuestionSummary = (assessment) => {
  const questions = readAssessmentQuestions(assessment)
  const mcqQuestions = questions.filter((item) => !isDescriptiveQuestionType(item?.type))
  const descriptiveQuestions = questions.filter((item) => isDescriptiveQuestionType(item?.type))
  const mcqMarks = mcqQuestions.reduce((total, item) => total + getQuestionMarksTotal(item), 0)
  const descriptiveMarks = descriptiveQuestions.reduce((total, item) => total + getQuestionMarksTotal(item), 0)

  return {
    mcqCount: mcqQuestions.length,
    descriptiveCount: descriptiveQuestions.length,
    totalCount: questions.length,
    mcqMarks,
    descriptiveMarks,
    totalMarks: mcqMarks + descriptiveMarks,
  }
}

const hasValidDateValue = (value) => {
  if (!value) return false
  const parsed = new Date(value)
  return !Number.isNaN(parsed.getTime())
}

const readEvaluationStudents = (assessment, studentSessions = {}, submissionStatuses = {}, manualAttendance = {}) => {
  const attachedStudents = [
    assessment?.students,
    assessment?.assignedStudents,
    assessment?.studentRows,
    assessment?.setup?.students,
    assessment?.setup?.assignedStudents,
  ].find((items) => Array.isArray(items) && items.length)

  const assessmentId = getAssessmentControlId(assessment)
  const baseStudents = attachedStudents || []
  const hasAttachedStudents = Boolean(attachedStudents)
  const isOffline = isOfflineAssessment(assessment)

  return baseStudents.map((student, index) => {
    const id = student.id || student.studentId || student.registerId || `ST${String(index + 1).padStart(4, '0')}`
    const session = studentSessions?.[assessmentId]?.[id] || null
    const submission = submissionStatuses?.[assessmentId]?.[id] || null
    const explicitPresent = (
      String(student.attendance || '').toUpperCase() === 'P'
      || String(student.attendanceStatus || '').toLowerCase() === 'present'
      || ['submitted', 'evaluated', 'completed'].includes(String(student.evalStatus || student.evaluationStatus || '').toLowerCase())
    )
    const isPresent = explicitPresent || hasValidDateValue(session?.loginTime) || Boolean(submission?.status)
    const savedAttendance = manualAttendance[id]

    return {
      id,
      name: student.name || student.studentName || `Student ${index + 1}`,
      attendance: isOffline
        ? (savedAttendance || (hasAttachedStudents ? (student.attendance || student.attendanceStatus) : '') || 'P')
        : (isPresent ? 'P' : 'A'),
    }
  })
}

export default function AssessmentEvaluationPage({ onNavigate, onAlert, theme = 'light', onToggleTheme, view = 'list' }) {
  const isStudentResultView = view === 'result'
  const isOverallAnalyticsView = view === 'overall'
  const isReadOnlyQuestionView = isStudentResultView || isOverallAnalyticsView
  const isStudentEvaluationView = view === 'student' || isStudentResultView
  const shouldHideOverallAnalyticsBack = isOverallAnalyticsView && window.sessionStorage.getItem(ASSESSMENT_OVERALL_ANALYTICS_SOURCE_KEY) === 'results'
  const studentResultSource = typeof window !== 'undefined'
    ? window.sessionStorage.getItem(ASSESSMENT_STUDENT_RESULT_SOURCE_KEY)
    : null
  const isMyAssessmentStudentResult = isStudentResultView && studentResultSource === 'my-assessment'
  const [assessment, setAssessment] = useState(() => readSelectedAssessment())
  const [selectedStudent, setSelectedStudent] = useState(() => readSelectedStudent())
  const [liveResultHydrated, setLiveResultHydrated] = useState(false)
  const isSystemClosedPractice = isMyAssessmentStudentResult
    && String(assessment?.supervisionType || assessment?.setup?.supervisionType || '').toLowerCase().includes('practice')
    && (assessment?.attempt?.autoClosed === true || assessment?.auto_closed === true || assessment?.attempt?.auto_closed === true
      || assessment?.result?.auto_closed === true || assessment?.attempt?.result?.auto_closed === true
      || selectedStudent?.serverResult?.auto_closed === true)
  const systemClosedTimestamp = assessment?.attempt?.autoClosedAt || assessment?.auto_closed_at
    || assessment?.attempt?.auto_closed_at || assessment?.result?.auto_closed_at
    || assessment?.attempt?.result?.auto_closed_at || selectedStudent?.serverResult?.auto_closed_at
  const systemClosedAt = isSystemClosedPractice && systemClosedTimestamp ? new Date(systemClosedTimestamp) : null
  const systemClosedLabel = systemClosedAt && Number.isFinite(systemClosedAt.getTime())
    ? systemClosedAt.toLocaleString('en-GB', {
      timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true,
    }) : ''

  const hasPreparedResult = isMyAssessmentStudentResult
    && assessment?.resultPreparedAt
    && Date.now() - assessment.resultPreparedAt < 30000
  const [resultLoadStatus, setResultLoadStatus] = useState(() => hasPreparedResult ? '' : 'Loading published results...')
  const [storedResultAnalytics, setStoredResultAnalytics] = useState(() => (
    hasPreparedResult && isStoredAnalytics(assessment?.analytics) ? assessment.analytics : null
  ))
  const [studentSessions, setStudentSessions] = useState(() => readStorageObject(STUDENT_EXAM_SESSION_KEY))
  const [submissionStatuses, setSubmissionStatuses] = useState(() => readStorageObject(STUDENT_EXAM_SUBMISSION_STATUS_KEY))
  const [manualAttendance, setManualAttendance] = useState(() => readStorageObject(getManualAttendanceStorageKey(readSelectedAssessment())))
  const [studentEvaluationStatuses, setStudentEvaluationStatuses] = useState(() => readStorageObject(getStudentEvaluationStatusStorageKey(readSelectedAssessment())))
  const [studentSearch, setStudentSearch] = useState('')
  const [overallStudentSearch, setOverallStudentSearch] = useState('')
  const [attendanceFilter, setAttendanceFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [isEvaluationFilterOpen, setIsEvaluationFilterOpen] = useState(false)
  const [sortConfig, setSortConfig] = useState({ key: 'studentId', direction: 'asc' })
  const [currentPage, setCurrentPage] = useState(1)
  const [studentDetailSearch, setStudentDetailSearch] = useState('')
  const [isStudentDrawerOpen, setIsStudentDrawerOpen] = useState(false)
  const [studentDrawerSearch, setStudentDrawerSearch] = useState('')
  const [expandedMcqQuestions, setExpandedMcqQuestions] = useState({ 'static-mcq-1': true })
  const [expandedDescriptiveAnswerKeys, setExpandedDescriptiveAnswerKeys] = useState({
    'static-saq-1': true,
    'static-saq-2': true,
    'static-saq-3': true,
  })
  const [collapsedQuestionSections, setCollapsedQuestionSections] = useState({})
  const [expandedTagPanels, setExpandedTagPanels] = useState({})
  const [resultImages, setResultImages] = useState(null)
  const resultImageDialog = useRef(null)
  useEffect(() => {
    const dialog = resultImageDialog.current
    if (resultImages && dialog && !dialog.open) dialog.showModal()
  }, [resultImages])

  const [overallAnalyticsTab, setOverallAnalyticsTab] = useState('subject')
  const [confirmAction, setConfirmAction] = useState(null)
  const [isThresholdConfirmOpen, setIsThresholdConfirmOpen] = useState(false)
  const [isThresholdConfigOpen, setIsThresholdConfigOpen] = useState(false)
  const [isDirectPublishConfirmOpen, setIsDirectPublishConfirmOpen] = useState(false)
  const [thresholdConfig, setThresholdConfig] = useState(() => buildAssessmentThresholdConfig(readSelectedAssessment()))
  const [thresholdDraft, setThresholdDraft] = useState(() => buildAssessmentThresholdConfig(readSelectedAssessment()))
  const [thinkingThresholdTab, setThinkingThresholdTab] = useState('hotLot')
  const [questionEvaluationState, setQuestionEvaluationState] = useState(() => (
    isMyAssessmentStudentResult && !hasPreparedResult ? {} : readStorageObject(getStudentQuestionEvaluationStorageKey(readSelectedAssessment(), readSelectedStudent()))
  ))

  const assessmentName = getAssessmentValue(assessment, 'assessmentName', 'Start Student Evaluation')
  const academicYear = getAssessmentYear(assessment)
  const examMode = getAssessmentValue(assessment, 'examMode', 'Online')
  const examCategory = getAssessmentValue(assessment, 'examCategory', 'Assessment')
  const examYear = assessmentYearLabel(assessment)
  const examType = getAssessmentValue(assessment, 'examType')
  const logoPreview = getAssessmentLogo(assessment)
  const logoName = getAssessmentValue(assessment, 'logoName', 'Assessment logo')
  const headerSubtitle = [examCategory, examYear, examType, academicYear]
    .map((value) => value || '-')
    .join(' / ')
  const questionSummary = getQuestionSummary(assessment)
  const assessmentQuestions = useMemo(() => readAssessmentQuestions(assessment), [assessment])
  const mcqQuestions = assessmentQuestions.filter((item) => !isDescriptiveQuestionType(item?.type))
  const descriptiveQuestions = assessmentQuestions.filter((item) => isDescriptiveQuestionType(item?.type))
  const resultTagAnalytics = useMemo(() => studentChartsFromAnalytics(storedResultAnalytics, RESULT_CHART_COLORS) || {
    questionCategory: [], thinkingLevel: [], cognitiveLevel: [], cognitiveFunction: [], skillFocus: [],
  }, [storedResultAnalytics])
  const previewSectionTitles = getPreviewSectionTitles(assessment?.setup ?? assessment)
  const previewSectionGroups = getPreviewSectionOrder(assessment?.setup ?? assessment, assessmentQuestions)
    .map((sectionKey) => {
      const questions = assessmentQuestions.filter((item) => getPreviewSectionKey(item) === sectionKey)
      return {
        key: sectionKey,
        title: previewSectionTitles[sectionKey] || sectionKey,
        marks: questions.reduce((total, item) => total + getQuestionMarksTotal(item), 0),
        questions,
      }
    })
    .filter((section) => section.questions.length)
  const questionDisplayNumbers = previewSectionGroups.reduce((numbers, section) => {
    section.questions.forEach((question) => {
      const key = getQuestionKey(question, `${section.key}-${section.questions.indexOf(question)}`)
      numbers[key] = Object.keys(numbers).length + 1
    })
    return numbers
  }, {})
  const displayedQuestionSections = previewSectionGroups.length
    ? previewSectionGroups
    : []
  const isOffline = isOfflineAssessment(assessment)
  const examTypeText = String(examType || '').toLowerCase()
  const descriptiveAllowsAnswerInput = !isOffline && String(
    assessment?.setup?.descriptiveAnswerMode || assessment?.descriptiveAnswerMode
    || assessment?.setup?.descriptiveDisplayType || assessment?.descriptiveDisplayType || 'Read-Only',
  ).toLowerCase().includes('answer')
  const shouldShowMcqObtained = examTypeText.includes('mcq') || examTypeText.includes('hybrid')
  const shouldShowDescriptiveObtained = examTypeText.includes('descriptive') || examTypeText.includes('hybrid')
  const evaluationRows = readEvaluationStudents(assessment, studentSessions, submissionStatuses, manualAttendance)
  const maxMark = questionSummary.totalMarks || Number(assessment?.totalMarks ?? assessment?.setup?.totalMarks ?? 0) || 0
  const configuredAssessment = useMemo(() => mergeAssessmentThresholdConfig(assessment, thresholdConfig), [assessment, thresholdConfig])
  const mcqScoringItems = mcqQuestions.map((question, index) => ({
    key: getQuestionKey(question, `mcq-${index + 1}`),
    maxMarks: getQuestionMarksTotal(question) || 1,
  }))
  const descriptiveScoringItems = descriptiveQuestions.flatMap(getDescriptiveScoringItems)
  const getScoringSummary = (items, evaluationState = {}) => items.reduce((summary, item) => {
    const result = evaluationState[item.key] || {}
    const hasMarks = result.marks !== undefined && result.marks !== null && result.marks !== ''
    const isValidResult = !result.error && result.status !== 'invalid'
    const isAttempted = isValidResult && (result.status === 'correct'
      || result.status === 'wrong'
      || result.status === 'evaluated'
      || (hasMarks && result.status !== 'not-attempted'))

    return {
      total: summary.total + 1,
      attempted: summary.attempted + (isAttempted ? 1 : 0),
      maxMarks: summary.maxMarks + parseMarksValue(item.maxMarks),
      obtainedMarks: summary.obtainedMarks + (hasMarks && isValidResult ? parseMarksValue(result.marks) : 0),
    }
  }, {
    total: 0,
    attempted: 0,
    maxMarks: 0,
    obtainedMarks: 0,
  })
  const normalizedRows = useMemo(() => evaluationRows.map((row) => {
    const isAbsent = String(row.attendance).toUpperCase() === 'A'
    const savedEvaluation = studentEvaluationStatuses[row.id] || {}
    const savedStatus = savedEvaluation.status
    const evalStatus = isAbsent ? 'Absent' : (savedStatus === 'Completed' ? 'Completed' : 'Yet to Start')
    const savedQuestionState = isMyAssessmentStudentResult ? {} : readStorageObject(getStudentQuestionEvaluationStorageKey(assessment, row))
    const rowMcqSummary = getScoringSummary(mcqScoringItems, savedQuestionState)
    const rowDescriptiveSummary = getScoringSummary(descriptiveScoringItems, savedQuestionState)
    const rowSummary = {
      attempted: rowMcqSummary.attempted + rowDescriptiveSummary.attempted,
      total: rowMcqSummary.total + rowDescriptiveSummary.total,
      maxMarks: rowMcqSummary.maxMarks + rowDescriptiveSummary.maxMarks,
      obtainedMarks: rowMcqSummary.obtainedMarks + rowDescriptiveSummary.obtainedMarks,
    }
    const rowPercentage = rowSummary.maxMarks
      ? Math.round((rowSummary.obtainedMarks / rowSummary.maxMarks) * 100)
      : 0
    const shouldFillScores = !isAbsent && evalStatus === 'Completed'

    return {
      ...row,
      isAbsent,
      evalStatus,
      markedEvaluated: Boolean(savedEvaluation.markedEvaluated),
      mcq: shouldFillScores && shouldShowMcqObtained ? formatTwoDigit(rowMcqSummary.obtainedMarks) : '-',
      descriptive: shouldFillScores && shouldShowDescriptiveObtained ? formatTwoDigit(rowDescriptiveSummary.obtainedMarks) : '-',
      attemptedQuestions: shouldFillScores ? `${formatTwoDigit(rowSummary.attempted)} / ${formatTwoDigit(rowSummary.total)}` : '-',
      maxMark: formatTwoDigit(maxMark),
      obtainedMarks: shouldFillScores ? formatTwoDigit(rowSummary.obtainedMarks) : '-',
      percentage: shouldFillScores ? `${formatTwoDigit(rowPercentage)}%` : '-',
      resultOutcome: null,
      scoringSummary: rowSummary,
    }
  }), [assessment, descriptiveScoringItems, evaluationRows, getScoringSummary, maxMark, mcqScoringItems, shouldShowDescriptiveObtained, shouldShowMcqObtained, studentEvaluationStatuses])
  const absentCount = normalizedRows.filter((row) => row.isAbsent).length
  const pendingCount = normalizedRows.filter((row) => !row.isAbsent && row.evalStatus !== 'Completed').length
  const completedScoreRows = normalizedRows.filter((row) => !row.isAbsent && row.evalStatus === 'Completed')
  const completedObtainedMarks = completedScoreRows.reduce((total, row) => total + (row.scoringSummary?.obtainedMarks || 0), 0)
  const completedMaxMarks = completedScoreRows.reduce((total, row) => total + (row.scoringSummary?.maxMarks || 0), 0)
  const overallPercentage = completedMaxMarks
    ? Math.round((completedObtainedMarks / completedMaxMarks) * 100)
    : 0
  const presentRows = normalizedRows.filter((row) => !row.isAbsent)
  const metricItems = [
    {
      label: 'Total marks:',
      value: `${formatTwoDigit(questionSummary.totalMarks)} (${formatTwoDigit(questionSummary.mcqMarks)} MCQ + ${formatTwoDigit(questionSummary.descriptiveMarks)} Desc.)`,
      icon: Award,
      tone: 'marks',
    },
    {
      label: 'Total Questions :',
      value: `${formatTwoDigit(questionSummary.totalCount)} (${formatTwoDigit(questionSummary.mcqCount)} MCQ + ${formatTwoDigit(questionSummary.descriptiveCount)} Desc.)`,
      icon: ClipboardList,
      tone: 'questions',
    },
    {
      label: 'No. of Students',
      value: formatTwoDigit(normalizedRows.length),
      icon: Users,
      tone: 'students',
    },
    {
      label: 'Absent',
      value: formatTwoDigit(absentCount),
      icon: UserX,
      tone: 'absent',
    },
    {
      label: 'Evaluation Pending',
      value: formatTwoDigit(pendingCount),
      icon: Clock3,
      tone: 'pending',
    },
    {
      label: 'Overall Percentage',
      value: `${formatTwoDigit(overallPercentage)}%`,
      icon: Percent,
      tone: 'percentage',
    },
  ]
  const evaluationFilterCount = (attendanceFilter !== 'all' ? 1 : 0) + (statusFilter !== 'all' ? 1 : 0)
  const filteredRows = useMemo(() => {
    const query = studentSearch.trim().toLowerCase()
    return normalizedRows.filter((row) => {
      const matchesSearch = !query || [
        row.id,
        row.name,
        row.attendance,
        row.evalStatus,
      ].join(' ').toLowerCase().includes(query)
      const matchesAttendance = attendanceFilter === 'all' || row.attendance === attendanceFilter
      const matchesStatus = statusFilter === 'all' || row.evalStatus === statusFilter
      return matchesSearch && matchesAttendance && matchesStatus
    })
  }, [attendanceFilter, normalizedRows, statusFilter, studentSearch])
  const overallStudentSuggestions = useMemo(() => {
    const query = overallStudentSearch.trim().toLowerCase()
    if (!query) return []
    return normalizedRows
      .filter((row) => (
        String(row.id).toLowerCase().includes(query)
        || String(row.name).toLowerCase().includes(query)
      ))
      .slice(0, 6)
  }, [normalizedRows, overallStudentSearch])
  const sortedRows = useMemo(() => {
    const sortValue = (row) => {
      if (sortConfig.key === 'studentId') return row.id
      if (sortConfig.key === 'studentName') return row.name
      if (sortConfig.key === 'attendance') return row.attendance
      if (sortConfig.key === 'status') return row.evalStatus
      if (sortConfig.key === 'maxMark') return Number(row.maxMark) || 0
      return row.id
    }

    return [...filteredRows].sort((left, right) => {
      const leftValue = sortValue(left)
      const rightValue = sortValue(right)
      const result = typeof leftValue === 'number'
        ? leftValue - rightValue
        : String(leftValue).localeCompare(String(rightValue), undefined, { numeric: true, sensitivity: 'base' })
      return sortConfig.direction === 'asc' ? result : -result
    })
  }, [filteredRows, sortConfig])
  const rowsPerPage = 5
  const totalPages = Math.max(1, Math.ceil(sortedRows.length / rowsPerPage))
  const pageStartIndex = (currentPage - 1) * rowsPerPage
  const pagedRows = sortedRows.slice(pageStartIndex, pageStartIndex + rowsPerPage)
  const pageFrom = sortedRows.length ? pageStartIndex + 1 : 0
  const pageTo = Math.min(pageStartIndex + rowsPerPage, sortedRows.length)
  const toggleSort = (key) => {
    setSortConfig((current) => (
      current.key === key
        ? { key, direction: current.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' }
    ))
  }
  const sortLabel = (key, label) => (
    <button type="button" className="assessment-evaluation-sort-btn" onClick={() => toggleSort(key)}>
      {label}
      {sortConfig.key === key ? <span>{sortConfig.direction === 'asc' ? '↑' : '↓'}</span> : null}
    </button>
  )
  const showTableAction = (action, row) => {
    onAlert?.({
      tone: 'primary',
      message: `${action} selected for ${row.name}.`,
    })
  }

  const viewOverallAnalytics = () => {
    window.sessionStorage.removeItem(ASSESSMENT_OVERALL_ANALYTICS_SOURCE_KEY)
    onNavigate?.(APP_PAGES.ASSESSMENT_OVERALL_ANALYTICS)
  }

  const sendEvaluationToApproval = () => {
    onAlert?.({ tone: 'primary', message: 'Evaluation result sent to approval.' })
  }

  const directPublishEvaluationResult = () => {
    setIsDirectPublishConfirmOpen(true)
  }

  const confirmDirectPublishEvaluationResult = () => {
    const publishedAt = new Date().toISOString()
    const nextAssessment = {
      ...assessment,
      resultStatus: 'Published',
      evaluationStatus: 'Published',
      publishedResultAt: publishedAt,
      resultsPublishedAt: publishedAt,
    }

    try {
      const publishedAssessments = JSON.parse(window.localStorage.getItem(ASSESSMENT_PUBLISHED_STORAGE_KEY) || '[]')
      if (Array.isArray(publishedAssessments)) {
        const nextPublished = publishedAssessments.map((item) => (
          item.id === assessment?.id
            ? {
              ...item,
              resultStatus: 'Published',
              evaluationStatus: 'Published',
              publishedResultAt: publishedAt,
              resultsPublishedAt: publishedAt,
            }
            : item
        ))
        window.localStorage.setItem(ASSESSMENT_PUBLISHED_STORAGE_KEY, JSON.stringify(nextPublished))
        window.dispatchEvent(new CustomEvent(ASSESSMENT_PUBLISHED_CHANGED_EVENT))
      }
    } catch {
      // Session storage still carries the published result status for navigation.
    }

    window.sessionStorage.setItem(ASSESSMENT_EVALUATION_SELECTED_KEY, JSON.stringify(nextAssessment))
    window.localStorage.setItem(ASSESSMENT_CREATE_INITIAL_TAB_KEY, 'results')
    setIsDirectPublishConfirmOpen(false)
    onAlert?.({
      tone: 'success',
      message: 'The assessment results have been successfully published to the student portal.',
    })
    onNavigate?.(APP_PAGES.ASSESSMENT_CREATE)
  }

  const downloadEvaluationExcel = () => {
    const headers = [
      'Student ID',
      'Attendance',
      'Student Name',
      'Evaluation Status',
      'MCQ',
      'Descriptive',
      'Attempted questions',
      'Max Mark',
      'Obtained Marks',
      'Percentage',
      'Threshold',
    ]
    const escapeCell = (value) => `"${String(value ?? '-').replace(/"/g, '""')}"`
    const rows = sortedRows.map((row) => [
      row.id,
      row.attendance,
      row.name,
      row.evalStatus,
      row.mcq,
      row.descriptive,
      // Keep numeric ratios as text when Excel opens the CSV; leave absent values unchanged.
      /^\d+\s*\/\s*\d+$/.test(String(row.attemptedQuestions ?? ''))
        ? `="${row.attemptedQuestions}"`
        : row.attemptedQuestions,
      row.maxMark,
      row.obtainedMarks,
      row.percentage,
      row.resultOutcome?.resultLabel || '-',
    ])
    const csvContent = [headers, ...rows].map((row) => row.map(escapeCell).join(',')).join('\n')
    const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    const assessmentName = String(assessment?.name || assessment?.title || 'assessment-evaluation')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'assessment-evaluation'
    link.href = url
    link.download = `${assessmentName}-evaluation.csv`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  const openThresholdConfirm = () => {
    setIsThresholdConfirmOpen(true)
  }

  const closeThresholdConfig = () => {
    setIsThresholdConfigOpen(false)
    setThresholdDraft(thresholdConfig)
    setThinkingThresholdTab('hotLot')
  }

  const confirmThresholdConfigurationEdit = () => {
    setThresholdDraft(thresholdConfig)
    setThinkingThresholdTab('hotLot')
    setIsThresholdConfirmOpen(false)
    setIsThresholdConfigOpen(true)
  }

  const updateThresholdLevel = (index, key, value) => {
    setThresholdDraft((current) => ({
      ...current,
      attainmentLevels: current.attainmentLevels.map((row, rowIndex) => (
        rowIndex === index ? { ...row, [key]: value } : row
      )),
    }))
  }

  const addThresholdLevel = () => {
    setThresholdDraft((current) => ({
      ...current,
      attainmentLevels: [
        ...current.attainmentLevels,
        { level: String(current.attainmentLevels.length), minPercentage: '', maxPercentage: '' },
      ],
    }))
  }

  const removeThresholdLevel = (index) => {
    setThresholdDraft((current) => ({
      ...current,
      attainmentLevels: current.attainmentLevels.length > 1
        ? current.attainmentLevels.filter((_, rowIndex) => rowIndex !== index)
        : current.attainmentLevels,
    }))
  }

  const setThresholdDefaults = () => {
    setThresholdDraft(buildAssessmentThresholdConfig({}))
  }

  const clearThresholdDraft = () => {
    setThresholdDraft({
      attainmentLevels: [{ level: '', minPercentage: '', maxPercentage: '' }],
      lotThreshold: '',
      hotThreshold: '',
      bloomsThresholds: BLOOMS_THRESHOLD_FIELDS.reduce((values, [key]) => ({ ...values, [key]: '' }), {}),
    })
  }

  const updateThinkingThreshold = (key, value) => {
    setThresholdDraft((current) => ({
      ...current,
      [key]: value,
    }))
  }

  const updateBloomsThreshold = (key, value) => {
    setThresholdDraft((current) => ({
      ...current,
      bloomsThresholds: {
        ...current.bloomsThresholds,
        [key]: value,
      },
    }))
  }

  const updateThresholdConfiguration = () => {
    const nextConfig = buildAssessmentThresholdConfig(mergeAssessmentThresholdConfig(assessment, thresholdDraft))
    const nextAssessment = mergeAssessmentThresholdConfig(assessment, nextConfig)
    setThresholdConfig(nextConfig)
    setThresholdDraft(nextConfig)
    window.sessionStorage.setItem(ASSESSMENT_EVALUATION_SELECTED_KEY, JSON.stringify(nextAssessment))

    try {
      const publishedAssessments = JSON.parse(window.localStorage.getItem(ASSESSMENT_PUBLISHED_STORAGE_KEY) || '[]')
      if (Array.isArray(publishedAssessments)) {
        const nextPublished = publishedAssessments.map((item) => (item.id === assessment?.id ? mergeAssessmentThresholdConfig(item, nextConfig) : item))
        window.localStorage.setItem(ASSESSMENT_PUBLISHED_STORAGE_KEY, JSON.stringify(nextPublished))
        window.dispatchEvent(new CustomEvent(ASSESSMENT_PUBLISHED_CHANGED_EVENT))
      }
    } catch {
      // Session storage still keeps this page updated if published storage is unavailable.
    }

    setIsThresholdConfigOpen(false)
    onAlert?.({ tone: 'success', message: 'Threshold configuration updated successfully.' })
  }

  const openEvaluationActionConfirm = (type, row) => {
    if (row.isAbsent) return
    setConfirmAction({ type, row })
  }

  const closeEvaluationActionConfirm = () => {
    setConfirmAction(null)
  }

  const resetStudentEvaluation = (row) => {
    window.localStorage.removeItem(getStudentQuestionEvaluationStorageKey(assessment, row))
    setStudentEvaluationStatuses((current) => {
      const nextStatuses = {
        ...current,
        [row.id]: {
          ...(current[row.id] || {}),
          status: 'Yet to Start',
          markedEvaluated: false,
          updatedAt: new Date().toISOString(),
        },
      }
      writeStorageObject(getStudentEvaluationStatusStorageKey(assessment), nextStatuses)
      return nextStatuses
    })

    if (selectedStudent?.id === row.id) {
      setQuestionEvaluationState({})
      const nextStudent = { ...selectedStudent, evaluationStatus: 'Yet to Start' }
      window.sessionStorage.setItem(ASSESSMENT_EVALUATION_STUDENT_KEY, JSON.stringify(nextStudent))
      setSelectedStudent(nextStudent)
    }

    onAlert?.({ tone: 'success', message: 'Evaluation reset successfully.' })
  }

  const confirmEvaluationAction = () => {
    if (!confirmAction?.row) return
    const { type, row } = confirmAction
    closeEvaluationActionConfirm()

    if (type === 'reset') {
      resetStudentEvaluation(row)
      return
    }

    if (type === 'edit') {
      openStudentEvaluation(row)
    }
  }

  const openStudentEvaluation = (row) => {
    if (row.isAbsent) {
      onAlert?.({ tone: 'warning', message: 'Absent student cannot be evaluated.' })
      return
    }
    const nextStudent = {
      ...row,
      evaluationStatus: row.evalStatus === 'Completed' ? 'Completed' : 'Not Completed',
      attendanceStatus: row.attendance === 'P' ? 'Present' : 'Absent',
    }
    window.sessionStorage.setItem(ASSESSMENT_EVALUATION_STUDENT_KEY, JSON.stringify(nextStudent))
    setSelectedStudent(nextStudent)
    onNavigate?.(APP_PAGES.ASSESSMENT_STUDENT_EVALUATION)
  }

  const openStudentResult = (row) => {
    if (row.isAbsent) {
      onAlert?.({ tone: 'warning', message: 'Absent student result is not available.' })
      return
    }
    if (row.evalStatus !== 'Completed') {
      onAlert?.({ tone: 'warning', message: 'Result is available after evaluation is completed.' })
      return
    }
    const nextStudent = {
      ...row,
      evaluationStatus: 'Completed',
      attendanceStatus: row.attendance === 'P' ? 'Present' : 'Absent',
    }
    window.sessionStorage.setItem(ASSESSMENT_EVALUATION_STUDENT_KEY, JSON.stringify(nextStudent))
    setSelectedStudent(nextStudent)
    onNavigate?.(APP_PAGES.ASSESSMENT_STUDENT_RESULT)
  }

  const backToStudentList = () => {
    const resultSource = window.sessionStorage.getItem(ASSESSMENT_STUDENT_RESULT_SOURCE_KEY)
    window.sessionStorage.removeItem(ASSESSMENT_EVALUATION_STUDENT_KEY)
    window.sessionStorage.removeItem(ASSESSMENT_STUDENT_RESULT_SOURCE_KEY)
    setSelectedStudent(null)
    setStudentDetailSearch('')
    if (isStudentResultView && resultSource === 'my-assessment') {
      onNavigate?.(APP_PAGES.MY_ASSESSMENT)
      return
    }
    onNavigate?.(APP_PAGES.ASSESSMENT_EVALUATION)
  }

  const handleStudentDetailSearch = (value) => {
    setStudentDetailSearch(value)
    const query = value.trim().toLowerCase()
    if (!query) return
    const matchedStudent = normalizedRows.find((row) => (
      String(row.id).toLowerCase().includes(query)
      || String(row.name).toLowerCase().includes(query)
    ))
    if (matchedStudent?.isAbsent) {
      onAlert?.({ tone: 'warning', message: 'Absent student cannot be evaluated.' })
      return
    }
    if (matchedStudent) openStudentEvaluation(matchedStudent)
  }

  const handleOverallStudentSearchSubmit = (event) => {
    event.preventDefault()
    const query = overallStudentSearch.trim().toLowerCase()
    if (!query) return
    const matchedStudent = normalizedRows.find((row) => (
      String(row.id).toLowerCase().includes(query)
      || String(row.name).toLowerCase().includes(query)
    ))
    if (!matchedStudent) {
      onAlert?.({ tone: 'warning', message: 'No student found for this search.' })
      return
    }
    openStudentResult(matchedStudent)
  }

  const [studentReportBusy, setStudentReportBusy] = useState(false)
  const downloadStudentResultPdf = async () => {
    if (!selectedStudent || studentReportBusy) return
    setStudentReportBusy(true)
    try {
      const attempt = readStoredAttempt(assessment, selectedStudent)
      const answers = selectedStudent.descriptiveAnswers ?? attempt.descriptiveAnswers ?? attempt.answers?.descriptive ?? {}
      const report = buildStudentReport({
        name: assessmentName, student: selectedStudent, analytics: storedResultAnalytics, groups: previewSectionGroups,
        readKey: (question, index) => getQuestionKey(question, `${isDescriptiveQuestionType(question.type) ? 'descriptive' : 'mcq'}-${index + 1}`),
        readParts: question => {
          if (!isDescriptiveQuestionType(question.type)) return [{ key: getQuestionKey(question, `mcq-${mcqQuestions.indexOf(question) + 1}`), maxMarks: getQuestionMarksTotal(question) || 1, item: question }]
          const sections = getDescriptiveSubQuestions(question)
          const leaves = sections.length ? sections.flatMap(part => part.children?.length ? part.children : [part]) : [question]
          return getDescriptiveScoringItems(question, descriptiveQuestions.indexOf(question)).map((part, i) => ({ ...part, item: leaves[i] || question }))
        },
        readUnit: key => questionEvaluationState[key], readText: getQuestionText, readAnswerKey: getAnswerKeyText,
        readOptions: question => getQuestionOptions(question).map(option => getOptionText(option, '')),
        readSelection: question => getStudentMcqSelection(question, mcqQuestions.indexOf(question)),
        readAnswer: key => {
          const matches = Object.entries(answers).filter(([answerKey]) => answerKey.endsWith(`:${key}`))
          return answers[key] ?? (matches.length === 1 ? matches[0][1] : undefined)
            ?? selectedStudent.serverResult?.questions?.find(row => String(row.question_id) === String(key))?.answer
        },
        fallbackTotal: { obtained: studentScoringSummary.obtainedMarks, max: studentScoringSummary.maxMarks, percentage: studentPercentage },
        outcome: studentResultOutcome?.resultLabel || (selectedStudent.resultPublished ? 'Published' : 'Pending'),
        coverage: Object.entries(resultTagAnalytics || {}).flatMap(([category, values]) => Array.isArray(values) ? values.map(value => [category, value.label, value.value ?? value.display ?? 0]) : []),
      })
      await downloadStudentReport(report)
    } catch { onAlert?.({ tone: 'warning', message: 'The result PDF could not be downloaded. Please retry.' }) }
    finally { setStudentReportBusy(false) }
  }

  const markSelectedStudentEvaluated = () => {
    if (!selectedStudent) return
    if (!canMarkSelectedStudentEvaluated) {
      onAlert?.({
        tone: 'warning',
        message: 'Complete the student evaluation before marking it as evaluated.',
      })
      return
    }
    if (isSelectedStudentMarkedEvaluated) {
      onAlert?.({
        tone: 'success',
        message: `Marks already evaluated for ${selectedStudent.name} / ${selectedStudent.id}.`,
      })
      return
    }
    const nextStatuses = {
      ...studentEvaluationStatuses,
      [selectedStudent.id]: {
        ...(studentEvaluationStatuses[selectedStudent.id] || {}),
        status: 'Completed',
        markedEvaluated: true,
        markedEvaluatedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    }
    writeStorageObject(getStudentEvaluationStatusStorageKey(assessment), nextStatuses)
    setStudentEvaluationStatuses(nextStatuses)

    const nextStudent = { ...selectedStudent, evaluationStatus: 'Completed' }
    window.sessionStorage.setItem(ASSESSMENT_EVALUATION_STUDENT_KEY, JSON.stringify(nextStudent))
    setSelectedStudent(nextStudent)
    onAlert?.({
      tone: 'success',
      message: `Marks evaluated for ${selectedStudent.name} / ${selectedStudent.id}.`,
    })
  }

  const moveToEvaluationStudent = (row) => {
    if (!row) return
    openStudentEvaluation(row)
  }

  const openStudentFromDrawer = (row) => {
    if (!row) return
    openStudentEvaluation(row)
    setIsStudentDrawerOpen(false)
    setStudentDrawerSearch('')
  }

  const openDrawerEvaluationActionConfirm = (type, row) => {
    setIsStudentDrawerOpen(false)
    setStudentDrawerSearch('')
    openEvaluationActionConfirm(type, row)
  }

  const openStudentResultFromDrawer = (row) => {
    setIsStudentDrawerOpen(false)
    setStudentDrawerSearch('')
    openStudentResult(row)
  }

  const continueToNextEvaluationStudent = () => {
    if (!isSelectedStudentMarkedEvaluated) {
      onAlert?.({
        tone: 'warning',
        message: 'Please mark this student as evaluated before moving to the next student.',
      })
      return
    }
    if (!nextEvaluationStudent) {
      onAlert?.({ tone: 'success', message: 'All student evaluations completed.' })
      backToStudentList()
      return
    }
    moveToEvaluationStudent(nextEvaluationStudent)
  }

  const handleEvaluationFooterAction = () => {
    if (isSelectedStudentMarkedEvaluated) {
      continueToNextEvaluationStudent()
      return
    }
    markSelectedStudentEvaluated()
  }

  const exitToEvaluationTab = () => {
    window.localStorage.setItem(ASSESSMENT_CREATE_INITIAL_TAB_KEY, assessment?.returnTab === 'results' || assessment?.resultEditMode ? 'results' : 'evaluation')
    onNavigate?.(APP_PAGES.ASSESSMENT_CREATE)
  }

  const updateManualAttendance = (studentId, attendance) => {
    setManualAttendance((current) => {
      const nextAttendance = { ...current, [studentId]: attendance }
      writeStorageObject(getManualAttendanceStorageKey(assessment), nextAttendance)
      return nextAttendance
    })
  }

  const mcqScoringSummary = getScoringSummary(mcqScoringItems, questionEvaluationState)
  const descriptiveScoringSummary = getScoringSummary(descriptiveScoringItems, questionEvaluationState)
  const stateScoringSummary = {
    total: mcqScoringSummary.total + descriptiveScoringSummary.total,
    attempted: mcqScoringSummary.attempted + descriptiveScoringSummary.attempted,
    maxMarks: mcqScoringSummary.maxMarks + descriptiveScoringSummary.maxMarks,
    obtainedMarks: mcqScoringSummary.obtainedMarks + descriptiveScoringSummary.obtainedMarks,
  }
  const liveFallbackMarks = Number(
    selectedStudent?.obtainedMarks
    ?? selectedStudent?.marks
    ?? assessment?.liveResult?.obtainedMarks
  )
  const liveFallbackMax = Number(
    selectedStudent?.maxMarks
    ?? assessment?.liveResult?.maxMarks
  )
  const studentScoringSummary = isMyAssessmentStudentResult && storedResultAnalytics?.total ? {
    total: storedResultAnalytics.totalUnits, attempted: storedResultAnalytics.attemptedUnits,
    obtainedMarks: storedResultAnalytics.total.obtained, maxMarks: storedResultAnalytics.total.max,
  } : isMyAssessmentStudentResult ? {
    total: selectedStudent?.totalQuestions, attempted: selectedStudent?.attemptedQuestions,
    maxMarks: selectedStudent?.maxMarks, obtainedMarks: selectedStudent?.obtainedMarks,
  } : stateScoringSummary
  const studentPercentage = isMyAssessmentStudentResult && storedResultAnalytics?.total
    ? (storedPercentage(storedResultAnalytics.total))
    : isMyAssessmentStudentResult ? selectedStudent?.percentage ?? null
    : (studentScoringSummary.maxMarks
      ? Math.round((studentScoringSummary.obtainedMarks / studentScoringSummary.maxMarks) * 100)
      : 0)


  const exactStudentPercentage = studentScoringSummary.obtainedMarks != null
    && Number.isFinite(Number(studentScoringSummary.obtainedMarks)) && Number(studentScoringSummary.maxMarks) > 0
    ? Number(studentScoringSummary.obtainedMarks) / Number(studentScoringSummary.maxMarks) * 100 : null
  const studentResultOutcome = isStudentResultView && exactStudentPercentage != null
    ? getStudentAttainmentOutcome(assessment, exactStudentPercentage)
    : selectedStudent?.resultOutcome || null

  const saveQuestionEvaluationState = (updater) => {
    if (!selectedStudent) return
    setQuestionEvaluationState((current) => {
      const nextState = typeof updater === 'function' ? updater(current) : updater
      writeStorageObject(getStudentQuestionEvaluationStorageKey(assessment, selectedStudent), nextState)
      return nextState
    })
  }

  const setQuestionResult = (questionKey, result) => {
    saveQuestionEvaluationState((current) => ({
      ...current,
      [questionKey]: result,
    }))
  }

  const setDescriptiveMarksResult = (questionKey, value, maxMarks) => {
    const trimmedValue = String(value).trim()

    if (trimmedValue === '') {
      setQuestionResult(questionKey, { status: 'pending', marks: '' })
      return
    }

    const numericValue = Number(trimmedValue)
    const maxValue = Number(maxMarks) || 0

    if (!Number.isFinite(numericValue) || numericValue < 0) {
      setQuestionResult(questionKey, {
        status: 'invalid',
        marks: value,
        error: 'Enter a valid mark.',
      })
      return
    }

    if (numericValue === 0) {
      setQuestionResult(questionKey, {
        status: 'invalid',
        marks: value,
        error: 'Marks must be greater than 0.',
      })
      return
    }

    if (maxValue && numericValue > maxValue) {
      setQuestionResult(questionKey, {
        status: 'invalid',
        marks: value,
        error: `Marks cannot exceed maximum marks: ${maxValue}`,
      })
      return
    }

    setQuestionResult(questionKey, {
      status: 'evaluated',
      marks: value,
    })
  }

  const resetQuestionResult = (questionKey) => {
    saveQuestionEvaluationState((current) => {
      const nextState = { ...current }
      delete nextState[questionKey]
      return nextState
    })
  }

  const toggleMcqDetails = (questionKey) => {
    setExpandedMcqQuestions((current) => ({
      ...current,
      [questionKey]: !current[questionKey],
    }))
  }

  const toggleQuestionSection = (sectionKey) => {
    setCollapsedQuestionSections((current) => ({
      ...current,
      [sectionKey]: !(current[sectionKey] ?? true),
    }))
  }

  const toggleQuestionTags = (tagKey) => {
    setExpandedTagPanels((current) => ({
      ...current,
      [tagKey]: !current[tagKey],
    }))
  }

  const renderQuestionImageBadge = (question) => {
    const images = getQuestionImages(question)
    if (!images.length) return null

    return (
      <span className="assessment-question-image-popover">
        <button type="button" className="assessment-question-image-link" aria-haspopup="dialog" onClick={() => setResultImages({ images, index: 0 })}>
          <ImageIcon size={13} strokeWidth={2.3} />
          View Images {images.length}
        </button>
        <span className="assessment-question-image-tooltip" role="tooltip">
          {images.map((image, index) => (
            <figure key={image.id || `${image.url}-${index}`}>
              <img src={image.url} alt={image.name || `Question image ${index + 1}`} />
              <figcaption>
                <ImageIcon size={12} strokeWidth={2.3} />
                Image {String.fromCharCode(65 + index)}
              </figcaption>
            </figure>
          ))}
        </span>
      </span>
    )
  }

  const renderQuestionTagInfo = (question, fallbackQuestion = {}, tagKey = getQuestionKey(question, 'question-tags')) => {
    const tags = getQuestionTagItems(question, fallbackQuestion)
    if (!tags.length) return null

    return (
      <button
        type="button"
        className={`assessment-question-tag-btn ${expandedTagPanels[tagKey] ? 'is-active' : ''}`}
        onClick={() => toggleQuestionTags(tagKey)}
        aria-expanded={Boolean(expandedTagPanels[tagKey])}
        aria-label="View question tags"
      >
        <Info size={14} strokeWidth={2.3} />
      </button>
    )
  }

  const renderQuestionTagsPanel = (question, fallbackQuestion = {}, tagKey = getQuestionKey(question, 'question-tags')) => {
    const tags = getQuestionTagItems(question, fallbackQuestion)
    if (!tags.length || !expandedTagPanels[tagKey]) return null

    return (
      <div className="assessment-question-tag-panel">
        <div className="assessment-question-tag-panel-head">
          <Info size={14} strokeWidth={2.3} />
          <strong>Question Tags</strong>
        </div>
        <div className="assessment-question-tag-grid">
          {tags.map((tag) => (
            <span key={tag.label} className="assessment-question-tag-item">
              <strong>{tag.label}</strong>
              <span>{tag.values.join(', ')}</span>
            </span>
          ))}
        </div>
      </div>
    )
  }

  const renderQuestionBadges = (maxMarks, question, fallbackQuestion = {}, tagKey = getQuestionKey(question, 'question-tags'), showTags = true, showMark = true) => {
    const tagNode = showTags ? renderQuestionTagInfo(question, fallbackQuestion, tagKey) : null
    const markNode = showMark ? <span className="assessment-question-badge is-mark">Maximum marks: {maxMarks || 0}</span> : null
    if (!tagNode && !markNode) return null

    return (
      <div className="assessment-question-badges">
        {tagNode}
        {markNode}
      </div>
    )
  }

  const renderQuestionEndBadges = (maxMarks, question, fallbackQuestion, tagKey, resultMeta, showTags = true, showMark = true) => {
    const resultNode = isReadOnlyQuestionView ? renderQuestionResultBadges(resultMeta) : null
    const tagNode = showTags ? renderQuestionTagInfo(question, fallbackQuestion, tagKey) : null
    const obtainedMarkNode = isStudentResultView && showMark
      ? <span className="assessment-question-badge is-mark">Obtained Marks : {resultMeta?.obtainedMarks ?? '—'}</span>
      : null
    const markNode = showMark ? <span className="assessment-question-badge is-mark">Maximum marks: {maxMarks || 0}</span> : null
    if (!resultNode && !tagNode && !obtainedMarkNode && !markNode) return null

    return (
      <div className="assessment-question-badges">
        {resultNode}
        {tagNode}
        {obtainedMarkNode}
        {markNode}
      </div>
    )
  }

  const renderAnswerKey = (item, label = 'Answer key') => {
    const answerText = getAnswerKeyText(item)
    if (!answerText) return null

    return (
      <div className="assessment-answer-key">
        <strong>{label}</strong>
        <span>{answerText}</span>
      </div>
    )
  }

  const toggleDescriptiveAnswerKey = (questionKey) => {
    setExpandedDescriptiveAnswerKeys((current) => ({
      ...current,
      [questionKey]: !current[questionKey],
    }))
  }

  const renderDescriptiveAnswerKeyContent = (item) => {
    const answerText = getAnswerKeyText(item)
    if (!answerText) return null

    return (
      <div className="assessment-answer-key-content">
        <strong>Answer key:</strong>
        <div className="assessment-answer-key-markdown">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{formatAnswerKeyLists(answerText)}</ReactMarkdown>
        </div>
      </div>
    )
  }

  const renderDescriptiveAnswerKeyToggle = (item, questionKey) => {
    const answerText = getAnswerKeyText(item)
    if (!answerText) return null

    const isExpanded = Boolean(expandedDescriptiveAnswerKeys[questionKey])

    return (
      <div className={`assessment-answer-key is-collapsible ${isExpanded ? 'is-open' : ''}`}>
        <button
          type="button"
          className="assessment-answer-key-toggle"
          onClick={() => toggleDescriptiveAnswerKey(questionKey)}
          aria-expanded={isExpanded}
          aria-label={`${isExpanded ? 'Hide' : 'Show'} answer key`}
          title={isExpanded ? 'Hide answer key' : 'Show answer key'}
        >
          {isExpanded ? <ChevronUp size={13} strokeWidth={2.4} /> : <ChevronDown size={13} strokeWidth={2.4} />}
        </button>
      </div>
    )
  }

  /** Resolve the zero-based selection from the web result API; retain local fallback for older views. */
  const getStudentMcqSelection = (question, index) => {
    const questionKey = getQuestionKey(question, `mcq-${index + 1}`)
    const questionId = String(question?.id ?? question?.questionId ?? `mcq-${index}`)
    const attempt = readStoredAttempt(assessment, selectedStudent)
    const answers = selectedStudent?.attemptAnswers ?? attempt?.answers?.mcq ?? attempt?.answers ?? {}
    const raw = answers[questionId] ?? answers[questionKey] ?? answers[`mcq-${index}`]
    if (raw === null || raw === undefined || raw === '' || typeof raw === 'boolean') return null
    const selected = Number(raw)
    return Number.isInteger(selected) && selected >= 0 && selected < getQuestionOptions(question).length ? selected : null
  }

  const renderMcqOptions = (question, studentAnswerIndex) => {
    const options = getQuestionOptions(question)
    if (!options.length) return null
    const correctIndexes = getCorrectOptionIndexes(question)

    return (
      <div className={`assessment-mcq-options ${isStudentResultView ? 'is-personal-result' : ''}`} aria-label="MCQ options">
        {options.map((option, optionIndex) => {
          const optionLabel = String.fromCharCode(65 + optionIndex)
          const isSelected = isStudentResultView && studentAnswerIndex === optionIndex
          const isCorrect = isStudentResultView && correctIndexes.includes(optionIndex)
          return (
            <span key={option?.id || `${optionLabel}-${optionIndex}`} className={isCorrect ? 'is-correct-option' : isSelected ? 'is-wrong-option' : undefined}>
              <b>{optionLabel}</b>
              <span className="assessment-result-option-copy">
                {isSelected && <span className="assessment-result-your-answer">{isCorrect ? <Check size={12} /> : <X size={12} />}Your answer</span>}
                <span>{getOptionText(option, `Option ${optionLabel}`)}</span>
              </span>
            </span>
          )
        })}
      </div>
    )
  }

  const renderMcqAnswerMeta = (question, studentAnswerIndex) => (
    <div className="assessment-question-meta is-mcq-answer">
      <span>
        <strong>Answer key</strong>
        {getCorrectOptionAnswerText(question)}
      </span>
      {Number.isInteger(studentAnswerIndex) ? (
        <span>
          <strong>Student Answer</strong>
          {String.fromCharCode(65 + studentAnswerIndex)}
        </span>
      ) : null}
      {renderAnswerKey(question, 'Explanation')}
    </div>
  )

  const renderMcqAnswerKeyOnly = (question) => (
    <div className="assessment-question-meta is-mcq-answer">
      <span>
        <strong>Answer key</strong>
        {getCorrectOptionAnswerText(question)}
      </span>
    </div>
  )

  const renderMcqDetailsToggle = (questionKey, isExpanded) => (
    <button
      type="button"
      className={`assessment-mcq-toggle ${isExpanded ? 'is-open' : ''}`}
      onClick={() => toggleMcqDetails(questionKey)}
      aria-expanded={isExpanded}
      aria-label={isExpanded ? 'Hide options' : 'View options'}
      title={isExpanded ? 'Hide answer key and options' : 'View answer key and options'}
    >
      {isExpanded ? <ChevronUp size={13} strokeWidth={2.4} /> : <ChevronDown size={13} strokeWidth={2.4} />}
    </button>
  )

  const getQuestionThresholdPercent = (question = {}) => {
    const setup = configuredAssessment?.setup || configuredAssessment || {}
    const thinkingLevel = getTagValues(question?.thinkingLevel).join(' ').toLowerCase()
    const thresholdValue = thinkingLevel.includes('hot')
      ? setup.hotThreshold
      : thinkingLevel.includes('lot')
        ? setup.lotThreshold
        : setup.questionThreshold ?? setup.passThreshold ?? setup.threshold
    const numericThreshold = Number(thresholdValue)
    return Number.isFinite(numericThreshold) && numericThreshold >= 0 ? numericThreshold : 50
  }

  const storedUnitStats = {}

  const getQuestionStatKeys = (question, questionIndex) => {
    if (!isDescriptiveQuestionType(question?.type)) {
      return [getQuestionKey(question, `mcq-${questionIndex + 1}`)]
    }

    const sections = getDescriptiveSubQuestions(question)
    const baseKey = getQuestionKey(question, `descriptive-${questionIndex + 1}`)
    if (!sections.length) return [baseKey]

    return sections.flatMap((sectionItem, sectionIndex) => {
      const sectionKey = getQuestionKey(sectionItem, `${baseKey}-section-${sectionIndex + 1}`)
      const children = Array.isArray(sectionItem.children) ? sectionItem.children : []
      return children.length
        ? children.map((child, childIndex) => getQuestionKey(child, `${sectionKey}-child-${childIndex + 1}`))
        : [sectionKey]
    })
  }

  const overallAttainmentTabs = [
    { key: 'subject', label: 'Subject', column: 'Subject Name' },
    { key: 'topics', label: 'Topics', column: 'Topics Name' },
    { key: 'competency', label: 'Competency', column: 'Competency No & Name' },
  ]

  const getOverallQuestionGroupValues = (question, tabKey, fallbackIndex) => {
    if (tabKey === 'subject') {
      return getTagValues(question?.subject).length
        ? getTagValues(question?.subject)
        : [getAssessmentValue(assessment, 'subject', `Subject ${fallbackIndex + 1}`)]
    }

    if (tabKey === 'topics') {
      return getTagValues(question?.topics).length
        ? getTagValues(question?.topics)
        : [question?.topic || `Topic ${fallbackIndex + 1}`]
    }

    return getTagValues(question?.competencies).length
      ? getTagValues(question?.competencies)
      : [question?.competency || `Competency ${fallbackIndex + 1}`]
  }

  const storedAttainmentRows = []

  const getOverallSectionAverage = () => null

  const getStoredUnitResult = (questionKey) => {
    if (!isMyAssessmentStudentResult || !isStoredAnalytics(storedResultAnalytics)) return null
    const unit = (storedResultAnalytics.units || []).find((row) => String(row.unitId) === String(questionKey))
    if (!unit) return { isUnavailable: true }
    return { obtainedMarks: unit.obtained, maxMarks: unit.max, isNotAttempted: !unit.attempted,
      isCorrect: unit.attempted && unit.obtained === unit.max, thresholdAchieved: unit.achieved,
      threshold: unit.threshold, isPending: false }
  }

  const getMcqResultMeta = (question, questionKey, index, maxMarks) => {
    const stored = getStoredUnitResult(questionKey)
    if (stored) return stored
    const result = questionEvaluationState[questionKey] || {}
    if (isMyAssessmentStudentResult) return { obtainedMarks: result.marks, maxMarks: result.max_marks, isUnavailable: result.marks == null, isCorrect: result.status === 'correct', thresholdAchieved: result.thresholdAchieved }
    const selectedOptionIndex = getStudentMcqSelection(question, index)
    const correctIndexes = getCorrectOptionIndexes(question)
    const isCorrect = result.status === 'correct'
      || (result.status !== 'wrong' && result.status !== 'not-attempted' && Number.isInteger(selectedOptionIndex) && correctIndexes.includes(selectedOptionIndex))
    const obtainedMarks = isCorrect ? maxMarks : 0

    return {
      isCorrect,
      isNotAttempted: result.status === 'not-attempted' || (selectedOptionIndex === null && !['correct', 'wrong'].includes(result.status)),
      thresholdAchieved: isCorrect,
      obtainedMarks,
    }
  }

  const getDescriptiveResultMeta = (question, questionKey, maxMarks) => {
    const stored = getStoredUnitResult(questionKey)
    if (stored && !stored.isUnavailable) return { ...stored, isDescriptive: true }
    if (isMyAssessmentStudentResult && storedResultAnalytics?.units && question?.descriptiveSections?.length) return { isHeading: true, isDescriptive: true }
    if (stored) return { ...stored, isDescriptive: true }
    const result = questionEvaluationState[questionKey] || {}
    if (isMyAssessmentStudentResult) return { obtainedMarks: result.marks, maxMarks: result.max_marks, isUnavailable: result.marks == null, isDescriptive: true, thresholdAchieved: result.thresholdAchieved }
    const isNotAttempted = result.status === 'not-attempted'
    const obtainedMarks = isNotAttempted ? 0 : parseMarksValue(result.marks)
    const thresholdPercent = getQuestionThresholdPercent(question)
    const thresholdMarks = (parseMarksValue(maxMarks) * thresholdPercent) / 100
    const thresholdAchieved = !isNotAttempted && parseMarksValue(maxMarks) > 0 && obtainedMarks >= thresholdMarks

    return {
      isNotAttempted,
      isCorrect: thresholdAchieved,
      thresholdAchieved,
      obtainedMarks,
      maxMarks: parseMarksValue(maxMarks),
      isDescriptive: true,
    }
  }

  const renderQuestionResultBadges = (meta, showScore = true) => {
    if (meta?.isHeading) return null
    if (meta?.isUnavailable) return <span className="assessment-question-badge">Result unavailable</span>
    if (isOverallAnalyticsView) {
      return (
        <>
          <span className="assessment-question-badge is-average">
            Class Avg : {formatTwoDigit(meta?.averagePercentage || 0)}%
          </span>
          <span className="assessment-question-badge is-loa">
            LoA : {formatTwoDigit(meta?.loaCount || 0)}
          </span>
        </>
      )
    }

    if (!isStudentResultView) return null

    const descriptive = Boolean(meta?.isDescriptive)
    const statusLabel = meta.isNotAttempted
      ? 'Not attempted'
      : descriptive
        ? (meta.obtainedMarks === meta.maxMarks ? 'Correct' : meta.obtainedMarks > 0 ? 'Partially correct' : 'Incorrect')
        : (meta.isCorrect ? 'Correct' : 'Incorrect')
    const statusClass = meta.isNotAttempted
      ? 'is-result-not-attempted'
      : (meta.isCorrect || meta.thresholdAchieved ? 'is-result-correct' : 'is-result-incorrect')

    return (
      <>
        <span className={`assessment-question-badge ${statusClass}`}>
          {statusLabel}
        </span>
        {showScore && descriptive && !meta.isNotAttempted ? (
          <span className="assessment-question-badge is-marks">
            {formatTwoDigit(meta.obtainedMarks || 0)} / {formatTwoDigit(meta.maxMarks || 0)}
          </span>
        ) : null}
        {meta.thresholdAchieved != null && <span className={`assessment-question-badge ${meta.thresholdAchieved ? 'is-threshold-achieved' : 'is-threshold-not-achieved'}`}>
          {meta.thresholdAchieved ? 'Threshold Achieved' : 'Threshold Not Achieved'}
        </span>}
      </>
    )
  }

  const renderMcqQuestion = (question, index, displayNumber = index + 1) => {
    const questionKey = getQuestionKey(question, `mcq-${index + 1}`)
    const result = questionEvaluationState[questionKey]?.status || 'pending'
    const maxMarks = getQuestionMarksTotal(question) || 1
    const studentAnswerIndex = getStudentMcqSelection(question, index)
    const shouldShowOnlineMcqDetails = !isOffline
    const isExpanded = Boolean(expandedMcqQuestions[questionKey])
    const resultMeta = isOverallAnalyticsView
      ? storedUnitStats[questionKey]
      : getMcqResultMeta(question, questionKey, index, maxMarks)
    const mcqActionControls = isReadOnlyQuestionView ? null : (
      <div className="assessment-question-actions is-mcq-header-actions">
        <button
          type="button"
          className={result === 'correct' ? 'is-active is-correct' : 'is-correct'}
          onClick={() => setQuestionResult(questionKey, { status: 'correct', marks: maxMarks })}
          aria-label={`Mark question ${displayNumber} correct`}
        >
          <Check size={16} strokeWidth={2.6} />
        </button>
        <button
          type="button"
          className={result === 'wrong' ? 'is-active is-wrong' : 'is-wrong'}
          onClick={() => setQuestionResult(questionKey, { status: 'wrong', marks: 0 })}
          aria-label={`Mark question ${displayNumber} wrong`}
        >
          <X size={16} strokeWidth={2.6} />
        </button>
        <button
          type="button"
          className={result === 'not-attempted' ? 'is-active is-not-attempted' : 'is-not-attempted'}
          onClick={() => setQuestionResult(questionKey, { status: 'not-attempted', marks: 0 })}
        >
          Not Attempted
        </button>
        <button type="button" className="is-reset is-icon-only" onClick={() => resetQuestionResult(questionKey)} title="Reset" aria-label={`Reset question ${displayNumber}`}>
          <RotateCcw size={15} strokeWidth={2.4} />
        </button>
      </div>
    )

    return (
      <article key={questionKey} className={`assessment-question-row is-mcq is-${result}`}>
        <div className="assessment-question-main">
          <span className="assessment-question-number">{displayNumber}.</span>
          <div>
            <div className="assessment-question-content-head">
              <p>
                {getQuestionText(question, `MCQ question ${displayNumber}`)}
                {renderQuestionImageBadge(question)}
                {renderMcqDetailsToggle(questionKey, isExpanded)}
              </p>
              <div className="assessment-question-end-actions">
                {renderQuestionEndBadges(maxMarks, question, {}, questionKey, resultMeta)}
                {mcqActionControls}
              </div>
            </div>
            {renderQuestionTagsPanel(question, {}, questionKey)}
            {isExpanded ? (
              <div className="assessment-mcq-details-panel">
                {!isStudentResultView && renderMcqAnswerKeyOnly(question)}
                {renderMcqOptions(question, studentAnswerIndex)}
              </div>
            ) : null}
          </div>
        </div>
      </article>
    )
  }

  const renderDescriptiveScoringRow = (question, indexLabel, questionKey, isNestedSubQuestion = false, guidance = '') => {
    const result = questionEvaluationState[questionKey] || {}
    const showWrittenAnswer = isStudentResultView && !isOverallAnalyticsView
    const attempt = showWrittenAnswer ? readStoredAttempt(assessment, selectedStudent) : {}
    const answers = selectedStudent?.descriptiveAnswers ?? attempt?.descriptiveAnswers ?? attempt?.answers?.descriptive ?? {}
    const questionId = String(question?.id ?? question?.questionId ?? questionKey)
    const matchingAnswers = Object.entries(answers).filter(([key]) => key.endsWith(`:${questionId}`))
    const scoredAnswer = selectedStudent?.serverResult?.questions?.find((row) => String(row.question_id) === questionId)?.answer
    const writtenAnswer = answers[questionKey] ?? answers[questionId]
      ?? (matchingAnswers.length === 1 ? matchingAnswers[0][1] : undefined) ?? scoredAnswer ?? ''
    const submitted = Boolean(selectedStudent?.submittedAt || selectedStudent?.resultPublished
      || ['submitted', 'evaluated', 'completed'].includes(String(selectedStudent?.attemptStatus || selectedStudent?.evaluationStatus || '').toLowerCase()))
    const maxMarks = getQuestionMarksTotal(question) || parseMarksValue(question?.marks)
    const resultMeta = isOverallAnalyticsView
      ? storedUnitStats[questionKey]
      : getDescriptiveResultMeta(question, questionKey, maxMarks)
    const hasValidMarks = result.status === 'evaluated' && !result.error && String(result.marks ?? '').trim() !== ''
    const hasInvalidMarks = Boolean(result.error)
    const shouldPromptMarks = !hasValidMarks && !hasInvalidMarks && result.status !== 'not-attempted'
    const descriptiveActionControls = isReadOnlyQuestionView ? null : (
      <div className="assessment-question-actions is-descriptive-header-actions">
        <label className="assessment-mark-field assessment-compact-mark-control">
          <input
            type="number"
            min="0"
            max={maxMarks || undefined}
            step="any"
            value={result.marks ?? ''}
            onKeyDown={(event) => {
              if (['e', 'E', '+', '-'].includes(event.key)) event.preventDefault()
            }}
            onChange={(event) => setDescriptiveMarksResult(questionKey, event.target.value, maxMarks)}
            placeholder="Obtained Marks"
            aria-label={`Enter obtained mark for question ${indexLabel}`}
            aria-invalid={Boolean(result.error)}
            className={`${result.error ? 'is-invalid' : ''} ${shouldPromptMarks ? 'is-mark-prompt' : ''}`.trim()}
          />
        </label>
        <span className="assessment-max-mark-box">Maximum marks: {maxMarks || 0}</span>
        <button
          type="button"
          className={result.status === 'not-attempted' ? 'is-active is-not-attempted' : 'is-not-attempted'}
          onClick={() => setQuestionResult(questionKey, { status: 'not-attempted', marks: 0 })}
        >
          Not Attempted
        </button>
        <button type="button" className="is-reset is-icon-only" onClick={() => resetQuestionResult(questionKey)} title="Reset" aria-label={`Reset question ${indexLabel}`}>
          <RotateCcw size={15} strokeWidth={2.4} />
        </button>
      </div>
    )

    return (
      <article key={questionKey} className={`assessment-question-row is-descriptive ${isNestedSubQuestion ? 'is-nested-subquestion' : ''} ${result.status === 'not-attempted' ? 'is-not-attempted' : ''} ${hasValidMarks ? 'is-marked' : ''} ${hasInvalidMarks ? 'is-invalid-mark' : ''}`}>
        {showWrittenAnswer ? <div className="student-review-part-head assessment-question-main">
          <strong>{indexLabel} {getQuestionText(question, `Descriptive question ${indexLabel}`)}{renderQuestionImageBadge(question)}</strong>
          <span className="student-review-part-score">{resultMeta?.obtainedMarks ?? '?'} / {maxMarks}</span>
          {renderQuestionResultBadges(resultMeta, false)}
        </div> : <div className="assessment-question-main">
          {isNestedSubQuestion ? <span className="assessment-question-nested-arrow" aria-hidden="true">-&gt;</span> : null}
          <span className="assessment-question-number">{indexLabel}</span>
          <div>
            <div className="assessment-question-content-head">
              <p>
                {getQuestionText(question, `Descriptive question ${indexLabel}`)}
                {renderQuestionImageBadge(question)}
                {!showWrittenAnswer && renderDescriptiveAnswerKeyToggle(question, questionKey)}
              </p>
              <div className="assessment-question-end-actions">
                {renderQuestionEndBadges(maxMarks, question, {}, questionKey, resultMeta, false, true)}
                {descriptiveActionControls}
              </div>
            </div>
          </div>
        </div>
        }
        {showWrittenAnswer && descriptiveAllowsAnswerInput ? (
          <SubmittedDescriptiveAnswer answer={writtenAnswer} submitted={submitted} />
        ) : null}
        {showWrittenAnswer ? (
          // Evaluation Report: marks + status, AI rationale / strengths / improvements,
          // and guidance (only here when the question has no sub-parts).
          <EvaluationReport result={result} maxMarks={maxMarks} guidance={guidance} />
        ) : null}
        {showWrittenAnswer || expandedDescriptiveAnswerKeys[questionKey] ? (
          <div className="assessment-question-answer-row">
            {getAnswerKeyText(question) ? renderDescriptiveAnswerKeyContent(question) : (
              <span className="assessment-answer-key-content"><strong>Answer key:</strong><span>Answer key is not available in this result.</span></span>
            )}
          </div>
        ) : null}
        {result.error ? (
          <div className="assessment-question-control-row is-descriptive-controls">
            <span className="assessment-mark-inline-error">{result.error}</span>
          </div>
        ) : null}
      </article>
    )
  }

  const renderDescriptiveQuestion = (question, index, displayNumber = index + 1) => {
    const baseKey = getQuestionKey(question, `descriptive-${index + 1}`)
    const sections = getDescriptiveSubQuestions(question)

    const showGuidance = isStudentResultView && !isOverallAnalyticsView

    if (!sections.length) {
      return renderDescriptiveScoringRow(
        question,
        `${displayNumber}.`,
        baseKey,
        false,
        showGuidance ? getGuidanceText(question) : '',
      )
    }

    // Guidance is stored once for the whole question, so show it once after its parts.
    const partKeys = getDescriptiveScoringItems({ ...question, id: baseKey }, index).map((item) => item.key)
    const questionGuidance = showGuidance && partKeys.some((key) => hasEvaluationMarks(questionEvaluationState[key]))
      ? getGuidanceText(question)
      : ''

    return (
      <article key={baseKey} className="assessment-descriptive-group">
        <div className="assessment-descriptive-parent">
          <span className="assessment-question-number">{displayNumber}.</span>
          <div>
            <div className="assessment-question-content-head">
              <p>
                {getQuestionText(question, `Descriptive question ${displayNumber}`)}
                {renderQuestionImageBadge(question)}
              </p>
              {renderQuestionBadges(getQuestionMarksTotal(question) || parseMarksValue(question?.marks), question, {}, baseKey, true, false)}
            </div>
          </div>
          {renderQuestionTagsPanel(question, {}, baseKey)}
        </div>
        <div className="assessment-descriptive-children">
          {sections.map((section, sectionIndex) => {
            const children = Array.isArray(section.children) ? section.children : []
            const sectionKey = getQuestionKey(section, `${baseKey}-section-${sectionIndex + 1}`)
            const sectionLabel = getRomanLabel(sectionIndex)
            const sectionTitle = getQuestionText(section, `Sub question ${displayNumber} ${sectionLabel}`)

            if (!children.length) {
              return renderDescriptiveScoringRow(section, sectionLabel, sectionKey)
            }

            return (
              <section key={sectionKey} className="assessment-descriptive-section">
                <header>
                  <strong>
                    <span className="assessment-descriptive-section-label">{sectionLabel}</span>
                    {sectionTitle}
                  </strong>
                </header>
                {children.map((child, childIndex) => renderDescriptiveScoringRow(
                  child,
                  getAlphaLabel(childIndex),
                  getQuestionKey(child, `${sectionKey}-child-${childIndex + 1}`),
                  true,
                ))}
              </section>
            )
          })}
        </div>
        <EvaluationGuidance text={questionGuidance} />
      </article>
    )
  }

  /** Render a read-only review row using the existing result and answer resolvers. */
  const renderStudentReviewQuestion = (question, index, displayNumber) => {
    const descriptive = isDescriptiveQuestionType(question?.type)
    const key = getQuestionKey(question, `${descriptive ? 'descriptive' : 'mcq'}-${index + 1}`)
    const maximum = getQuestionMarksTotal(question)
    const parts = descriptive ? getDescriptiveScoringItems(question, index) : []
    const results = descriptive
      ? parts.map((part) => getDescriptiveResultMeta(part.tagSources[0], part.key, part.maxMarks))
      : [getMcqResultMeta(question, key, index, maximum)]
    const unavailable = results.some((result) => result.isUnavailable || result.obtainedMarks == null)
    const obtained = results.reduce((total, result) => total + Number(result.obtainedMarks || 0), 0)
    const notAttempted = results.every((result) => result.isNotAttempted)
    const status = unavailable ? 'Unavailable' : notAttempted ? 'Not attempted'
      : obtained === maximum ? 'Correct' : obtained > 0 ? 'Partially correct' : 'Incorrect'
    const threshold = results.length === 1 ? results[0].thresholdAchieved : null
    return (
      <details key={key} className="student-review-question" open>
        <summary className="student-review-grid">
          <span>{String(displayNumber).padStart(2, '0')}</span>
          <span className="student-review-title">
            <strong>{getQuestionText(question)}</strong>
            <small>{descriptive ? question.type : 'MCQ'} / Max mark {formatTwoDigit(maximum)}</small>
          </span>
          <strong>{unavailable ? '?' : Number(obtained.toFixed(2))} / {formatTwoDigit(maximum)}</strong>
          <span className={`student-review-pill ${status === 'Correct' ? 'is-success' : status === 'Incorrect' ? 'is-failure' : ''}`}>{status}</span>
          <span className={`student-review-pill ${threshold == null ? '' : threshold ? 'is-success' : 'is-failure'}`}>
            {threshold == null ? (parts.length > 1 ? 'See parts' : 'Unavailable') : threshold ? 'Threshold met' : 'Below threshold'}
          </span>
          <ChevronDown size={14} />
        </summary>
        <div className={`student-review-detail ${descriptive ? 'is-descriptive' : ''}`}>
          {renderQuestionImageBadge(question)}
          {descriptive ? renderDescriptiveQuestion(question, index, displayNumber) : <>
            {renderMcqOptions(question, getStudentMcqSelection(question, index))}
            {renderMcqAnswerKeyOnly(question)}
          </>}
        </div>
      </details>
    )
  }

  const isMcqResultComplete = (result = {}) => (
    result.status === 'correct'
    || result.status === 'wrong'
    || result.status === 'not-attempted'
  )

  const isDescriptiveResultComplete = (result = {}) => {
    const hasMarks = result.marks !== undefined && result.marks !== null && result.marks !== ''
    return !result.error && (result.status === 'not-attempted' || result.status === 'evaluated' || hasMarks)
  }

  const getSectionEvaluationStatus = (section) => {
    const scoringItems = section.questions.flatMap((question, questionIndex) => {
      if (!isDescriptiveQuestionType(question?.type)) {
        return [{
          key: getQuestionKey(question, `mcq-${questionIndex + 1}`),
          type: 'mcq',
        }]
      }

      return getDescriptiveScoringItems(question, questionIndex).map((item) => ({
        key: item.key,
        type: 'descriptive',
      }))
    })

    if (!scoringItems.length) return 'in-progress'

    const isCompleted = scoringItems.every((item) => {
      const result = questionEvaluationState[item.key] || {}
      return item.type === 'mcq'
        ? isMcqResultComplete(result)
        : isDescriptiveResultComplete(result)
    })

    return isCompleted ? 'completed' : 'in-progress'
  }

  const renderSectionStatusBadge = (status) => (
    <span className={`assessment-section-status is-${status}`}>
      Section status: {status === 'completed' ? 'Completed' : 'In Progress'}
    </span>
  )

  const selectedStudentStatusRecord = selectedStudent
    ? studentEvaluationStatuses[selectedStudent.id] || {}
    : {}
  const selectedStudentAutoStatus = isMyAssessmentStudentResult
    ? 'Completed'
    : (selectedStudent && previewSectionGroups.length
      ? previewSectionGroups.every((section) => getSectionEvaluationStatus(section) === 'completed')
        ? 'Completed'
        : 'Not Completed'
      : selectedStudent?.evaluationStatus || 'Not Completed')
  const selectedStudentEvaluationStatus = selectedStudentAutoStatus
  const canMarkSelectedStudentEvaluated = selectedStudentEvaluationStatus === 'Completed'
  const isSelectedStudentMarkedEvaluated = canMarkSelectedStudentEvaluated && Boolean(selectedStudentStatusRecord.markedEvaluated)
  const presentEvaluationRows = useMemo(() => normalizedRows.filter((row) => !row.isAbsent), [normalizedRows])
  const selectedStudentIndex = selectedStudent
    ? presentEvaluationRows.findIndex((row) => row.id === selectedStudent.id)
    : -1
  const nextEvaluationStudent = selectedStudentIndex >= 0 && selectedStudentIndex < presentEvaluationRows.length - 1
    ? presentEvaluationRows[selectedStudentIndex + 1]
    : null
  const completedPresentEvaluations = presentEvaluationRows.filter((row) => row.markedEvaluated).length
  const totalPresentEvaluations = presentEvaluationRows.length
  const studentDrawerRows = useMemo(() => {
    const query = studentDrawerSearch.trim().toLowerCase()
    if (!query) return presentEvaluationRows

    return presentEvaluationRows.filter((row) => (
      String(row.name ?? '').toLowerCase().includes(query)
      || String(row.id ?? '').toLowerCase().includes(query)
      || String(row.evalStatus ?? '').toLowerCase().includes(query)
    ))
  }, [presentEvaluationRows, studentDrawerSearch])

  const selectedStudentDetails = selectedStudent ? [
    { label: 'Questions', value: `Attempted: ${formatTwoDigit(studentScoringSummary.attempted)} of ${formatTwoDigit(studentScoringSummary.total)}`, icon: ClipboardList, tone: 'questions' },
    { label: 'Marks', value: `Obtained: ${formatTwoDigit(studentScoringSummary.obtainedMarks)} of ${formatTwoDigit(studentScoringSummary.maxMarks)}`, icon: Award, tone: 'marks' },
    ...(!isMyAssessmentStudentResult && shouldShowMcqObtained && !storedResultAnalytics?.total ? [{
      label: 'MCQ',
      badge: `${formatTwoDigit(mcqScoringSummary.attempted)} Out of ${formatTwoDigit(mcqScoringSummary.total)}`,
      tone: 'mcq',
      icon: ClipboardList,
      value: `${formatTwoDigit(mcqScoringSummary.obtainedMarks)} Marks`,
    }] : []),
    ...(!isMyAssessmentStudentResult && shouldShowDescriptiveObtained && !storedResultAnalytics?.total ? [{
      label: 'Descriptive',
      badge: `${formatTwoDigit(descriptiveScoringSummary.attempted)} Out of ${formatTwoDigit(descriptiveScoringSummary.total)}`,
      tone: 'descriptive',
      icon: FileText,
      value: `${formatTwoDigit(descriptiveScoringSummary.obtainedMarks)} Marks`,
    }] : []),
    {
      label: 'Percentage',
      value: `${formatTwoDigit(studentPercentage)}%`,
      icon: Percent,
      tone: 'percentage',
    },
    ...(storedResultAnalytics?.sections || []).map((section) => ({
      label: sectionTitle(section), value: `${section.obtained} / ${section.max}`,
      badge: `${storedPercentage(section)}%`, icon: FileText, tone: 'marks',
    })),
  ] : []
  const overallAnalyticsDetails = [
    { label: 'Students', badge: `${formatTwoDigit(presentRows.length)} Present / ${formatTwoDigit(absentCount)} Absent`, value: `${formatTwoDigit(completedScoreRows.length)} Evaluated`, icon: Users, tone: 'students' },
    { label: 'Questions', badge: `${formatTwoDigit(questionSummary.mcqCount)} MCQ / ${formatTwoDigit(questionSummary.descriptiveCount)} Desc.`, value: `${formatTwoDigit(questionSummary.totalCount)} Total`, icon: ClipboardList, tone: 'questions' },
    { label: 'Average Marks', value: `${formatTwoDigit(completedObtainedMarks)} / ${formatTwoDigit(completedMaxMarks)}`, icon: Award, tone: 'marks' },
    { label: 'Average Percentage', value: `${formatTwoDigit(overallPercentage)}%`, icon: Percent, tone: 'percentage' },
  ]
  const detailItems = isOverallAnalyticsView ? overallAnalyticsDetails : selectedStudentDetails

  const renderOverallAttainmentTabs = () => {
    if (!isOverallAnalyticsView) return null
    const activeTab = overallAttainmentTabs.find((tab) => tab.key === overallAnalyticsTab) || overallAttainmentTabs[0]

    return (
      <section className="assessment-overall-attainment-panel" aria-label="Overall level of attainment">
        <div className="assessment-overall-attainment-toolbar">
          <div className="assessment-overall-attainment-tabs" role="tablist" aria-label="Attainment category">
            {overallAttainmentTabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                className={overallAnalyticsTab === tab.key ? 'is-active' : ''}
                onClick={() => setOverallAnalyticsTab(tab.key)}
                aria-selected={overallAnalyticsTab === tab.key}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <span className="assessment-overall-attainment-level">Level Of Attainment - 5</span>
        </div>

        <div className="assessment-overall-attainment-table-wrap">
          <table className="assessment-overall-attainment-table">
            <thead>
              <tr>
                <th>{activeTab.column}</th>
                <th>Level of Attainment</th>
                <th>Attained/Not attained</th>
              </tr>
            </thead>
            <tbody>
              {storedAttainmentRows.length ? storedAttainmentRows.map((row) => (
                <tr key={`${overallAnalyticsTab}-${row.name}`}>
                  <td>
                    <span className={`assessment-overall-attainment-name ${row.attained ? '' : 'is-not-attained'}`}>
                      <Info size={11} strokeWidth={2.4} />
                      {row.name}
                    </span>
                  </td>
                  <td>{row.level}</td>
                  <td>
                    <span className={`assessment-overall-attainment-status ${row.attained ? 'is-attained' : 'is-not-attained'}`}>
                      {row.attained ? 'Attained' : 'Not attained'}
                    </span>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="3">No attainment data available</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    )
  }

  const renderQuestionTagPerformance = () => {
    if (!isReadOnlyQuestionView) return null
    if (!isStoredAnalytics(storedResultAnalytics)) return <p role="status">Detailed analysis is not available for this exam.</p>
    return (
      <section className="assessment-result-tag-analytics web-result-graphs" aria-label="Question tags performance">
        <AssessmentAnalyticsGraphGrid
          tagAnalytics={resultTagAnalytics}
          bloomThresholds={thresholdConfig.bloomsThresholds}
          overallPercentage={resultTagAnalytics.masteryTotal}
          swapFunctionSkillVisuals
          masterySubtitle="Scores by mastery category"
        />
      </section>
    )
  }

  useEffect(() => {
    const syncStudentSessions = () => setStudentSessions(readStorageObject(STUDENT_EXAM_SESSION_KEY))
    const syncSubmissionStatuses = () => setSubmissionStatuses(readStorageObject(STUDENT_EXAM_SUBMISSION_STATUS_KEY))

    const handleStorage = (event) => {
      if (event.key === STUDENT_EXAM_SESSION_KEY) syncStudentSessions()
      if (event.key === STUDENT_EXAM_SUBMISSION_STATUS_KEY) syncSubmissionStatuses()
    }

    window.addEventListener('storage', handleStorage)
    window.addEventListener(STUDENT_EXAM_SESSION_EVENT, syncStudentSessions)
    window.addEventListener(STUDENT_EXAM_SUBMISSION_STATUS_EVENT, syncSubmissionStatuses)

    return () => {
      window.removeEventListener('storage', handleStorage)
      window.removeEventListener(STUDENT_EXAM_SESSION_EVENT, syncStudentSessions)
      window.removeEventListener(STUDENT_EXAM_SUBMISSION_STATUS_EVENT, syncSubmissionStatuses)
    }
  }, [])

  useEffect(() => {
    setCurrentPage(1)
  }, [attendanceFilter, statusFilter, studentSearch])

  useEffect(() => {
    if (!isEvaluationFilterOpen) return undefined

    const closeFilters = (event) => {
      if (!event.target?.closest?.('.assessment-evaluation-filter-menu-wrap')) {
        setIsEvaluationFilterOpen(false)
      }
    }

    document.addEventListener('pointerdown', closeFilters)
    return () => document.removeEventListener('pointerdown', closeFilters)
  }, [isEvaluationFilterOpen])

  useEffect(() => {
    setCurrentPage((page) => Math.min(page, totalPages))
  }, [totalPages])

  useEffect(() => {
    if (isMyAssessmentStudentResult) return
    setQuestionEvaluationState(readStorageObject(getStudentQuestionEvaluationStorageKey(assessment, selectedStudent)))
  }, [assessment, selectedStudent])

  useEffect(() => {
    if (isStudentResultView || !isStudentEvaluationView || selectedStudent || !presentEvaluationRows.length) return
    openStudentEvaluation(presentEvaluationRows[0])
  }, [isStudentEvaluationView, isStudentResultView, presentEvaluationRows, selectedStudent])

  useEffect(() => {
    if (view !== 'list') return
    const resultSource = window.sessionStorage.getItem(ASSESSMENT_STUDENT_RESULT_SOURCE_KEY)
    if (resultSource !== 'my-assessment') return
    // Student flow must not land on faculty evaluation list.
    window.sessionStorage.removeItem(ASSESSMENT_STUDENT_RESULT_SOURCE_KEY)
    onNavigate?.(APP_PAGES.MY_ASSESSMENT)
  }, [onNavigate, view])

  useEffect(() => {
    // Student My Assessment → View Result must never bounce into faculty evaluation.
    if (isStudentResultView) return
    if (!selectedStudent) return
    const matchedRow = normalizedRows.find((row) => row.id === selectedStudent.id)
    const isAbsentSelected = matchedRow?.isAbsent || selectedStudent.attendance === 'A' || selectedStudent.attendanceStatus === 'Absent'
    if (!isAbsentSelected) return

    window.sessionStorage.removeItem(ASSESSMENT_EVALUATION_STUDENT_KEY)
    setSelectedStudent(null)
    onAlert?.({ tone: 'warning', message: 'Absent student cannot be evaluated.' })
    onNavigate?.(APP_PAGES.ASSESSMENT_EVALUATION)
  }, [isStudentResultView, normalizedRows, onAlert, onNavigate, selectedStudent])

  useEffect(() => {
    if (isStudentResultView) return
    if (!selectedStudent) return
    const studentId = selectedStudent.id
    const nextStatus = selectedStudentEvaluationStatus

    setStudentEvaluationStatuses((current) => {
      const currentRecord = current[studentId] || {}
      const nextMarkedEvaluated = nextStatus === 'Completed' ? Boolean(currentRecord.markedEvaluated) : false
      if (currentRecord.status === nextStatus && Boolean(currentRecord.markedEvaluated) === nextMarkedEvaluated) return current
      const nextStatuses = {
        ...current,
        [studentId]: {
          ...currentRecord,
          status: nextStatus,
          markedEvaluated: nextMarkedEvaluated,
          updatedAt: new Date().toISOString(),
        },
      }
      writeStorageObject(getStudentEvaluationStatusStorageKey(assessment), nextStatuses)
      return nextStatuses
    })

    if (selectedStudent.evaluationStatus !== nextStatus) {
      const nextStudent = { ...selectedStudent, evaluationStatus: nextStatus }
      window.sessionStorage.setItem(ASSESSMENT_EVALUATION_STUDENT_KEY, JSON.stringify(nextStudent))
      setSelectedStudent(nextStudent)
    }
  }, [assessment, isStudentResultView, selectedStudent, selectedStudentEvaluationStatus])

  useEffect(() => {
    if (!isMyAssessmentStudentResult || liveResultHydrated) return undefined
    let cancelled = false
    let retryTimer
    let attempts = 0

    const hydrateLiveResult = async () => {
      const assessmentId = assessment?.id || assessment?.assessmentId || assessment?.setup?.assessmentId
      const token = getStudentAuthToken()
      if (!assessmentId || !token) {
        setResultLoadStatus('Unable to load results. Reopen this assessment from My Assessments.')
        setLiveResultHydrated(true)
        return
      }
      try {
        retryTimer = undefined
        const response = await getNewUiAssessmentResult(token, assessmentId)
        if (cancelled) return
        if (response?.status === 202 || response?.state === 'recalculating' || response?.data?.refreshState === 'pending') {
          setResultLoadStatus('Recalculating published results...')
          if (attempts++ < 24) retryTimer = window.setTimeout(hydrateLiveResult, 5000)
          else setResultLoadStatus('Results are still being prepared. Reopen this report to retry.')
          return
        }
        if (cancelled || !response?.data) {
          setLiveResultHydrated(true)
          return
        }
        const result = response.data.result || {}
        setStoredResultAnalytics(
          isStoredAnalytics(response.data.analytics) ? response.data.analytics : null,
        )
        const attempt = response.data.attempt || {}
        const questions = Array.isArray(response.data.questionRows) && response.data.questionRows.length
          ? response.data.questionRows
          : (Array.isArray(response.data.questions) ? response.data.questions : assessmentQuestions)
        const evaluationState = buildPublishedQuestionEvaluationState({
          questions,
          result,
          attempt,
          analytics: response.data.analytics,
        })
        const analytics = isStoredAnalytics(response.data.analytics) ? response.data.analytics : null
        const summary = { attempted: result.attempted_questions, total: result.total_questions }
        const obtainedMarks = analytics?.total?.obtained ?? result.obtained_marks ?? null
        const maxMarks = analytics?.total?.max ?? result.max_marks ?? null
        const percentage = storedPercentage(analytics?.total || result)
        const student = response.data.student || {}
        const nextStudent = {
          ...(selectedStudent || {}),
          id: student.user_id || selectedStudent?.userId || selectedStudent?.id || 'current-student',
          mongoId: student.id || selectedStudent?.mongoId || '',
          userId: student.user_id || selectedStudent?.userId || '',
          name: student.name || selectedStudent?.name || 'Student',
          attendance: 'P',
          attendanceStatus: 'Present',
          evaluationStatus: 'Completed',
          evalStatus: 'Completed',
          attemptStatus: attempt.status || 'submitted',
          attemptAnswers: attempt?.answers?.mcq || {},
          descriptiveAnswers: attempt?.answers?.descriptive || {},
          facultyEvaluation: result.faculty_evaluation || {},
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
        const nextAssessment = {
          ...(assessment || {}),
          ...response.data,
          id: assessmentId,
          assessmentId,
          questions,
          questionRows: questions,
          resultPublished: true,
          resultStatus: 'Published',
          students: [nextStudent],
          liveResult: response.data.liveResult || {
            obtainedMarks,
            maxMarks,
            percentage,
            attempted: nextStudent.attemptedQuestions,
            total: nextStudent.totalQuestions,
          },
        }

        window.sessionStorage.setItem(ASSESSMENT_EVALUATION_SELECTED_KEY, JSON.stringify(nextAssessment))
        window.sessionStorage.setItem(ASSESSMENT_EVALUATION_STUDENT_KEY, JSON.stringify(nextStudent))
        writeStorageObject(getStudentQuestionEvaluationStorageKey(nextAssessment, nextStudent), evaluationState)
        writeStorageObject(getStudentEvaluationStatusStorageKey(nextAssessment), {
          [nextStudent.id]: {
            status: 'Completed',
            markedEvaluated: true,
            updatedAt: new Date().toISOString(),
          },
        })

        setResultLoadStatus('')
        setAssessment(nextAssessment)
        setSelectedStudent(nextStudent)
        setQuestionEvaluationState(evaluationState)
        setStudentEvaluationStatuses({
          [nextStudent.id]: {
            status: 'Completed',
            markedEvaluated: true,
            updatedAt: new Date().toISOString(),
          },
        })
      } catch (error) {
        if (!cancelled) setResultLoadStatus('Unable to load published results. Reopen this report to retry.')
        onAlert?.({
          tone: 'warning',
          message: error?.message || 'Unable to load published assessment result.',
        })
      } finally {
        if (!cancelled && !retryTimer) setLiveResultHydrated(true)
      }
    }

    hydrateLiveResult()
    return () => { cancelled = true; window.clearTimeout(retryTimer) }
    // Intentionally hydrate once per View Result open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMyAssessmentStudentResult, liveResultHydrated])

  useEffect(() => {
    if (isStudentResultView) return
    if (!selectedStudent || isOffline || !mcqQuestions.length) return
    if (isMyAssessmentStudentResult && Object.keys(questionEvaluationState || {}).length) return
    const attempt = readStoredAttempt(assessment, selectedStudent)
    const answers = attempt?.answers || {}
    if (!answers || typeof answers !== 'object') return

    const autoResults = {}
    mcqQuestions.forEach((question, index) => {
      const questionKey = getQuestionKey(question, `mcq-${index + 1}`)
      if (questionEvaluationState[questionKey]) return

      const storedAnswer = answers[getOnlineMcqQuestionKey(question, index)]
      const selectedOptionIndex = Number(storedAnswer)
      if (!Number.isInteger(selectedOptionIndex)) return

      const correctIndexes = getCorrectOptionIndexes(question)
      const maxMarks = getQuestionMarksTotal(question) || 1
      autoResults[questionKey] = correctIndexes.includes(selectedOptionIndex)
        ? { status: 'correct', marks: maxMarks, autoEvaluated: true, max_marks: maxMarks }
        : { status: 'wrong', marks: 0, autoEvaluated: true, max_marks: maxMarks }
    })

    if (!Object.keys(autoResults).length) return
    saveQuestionEvaluationState((current) => ({ ...autoResults, ...current }))
  }, [assessment, selectedStudent, isOffline, assessmentQuestions, questionEvaluationState, isStudentResultView, isMyAssessmentStudentResult])

  if (isMyAssessmentStudentResult && resultLoadStatus) return <p role="status">{resultLoadStatus}</p>

  return (
    <section className={`assessment-evaluation-workspace ${isStudentResultView ? 'is-compact-student-result' : ''} ${isMyAssessmentStudentResult ? 'is-student-result-workspace' : ''}`}>
      <header className="assessment-evaluation-top-header">
        <div className="assessment-evaluation-brand-block">
          {isStudentResultView ? <button type="button" className="assessment-result-header-back" onClick={backToStudentList} aria-label="Back to student results" title="Back to student results"><ArrowLeft size={18} /></button> : null}
          <span className="assessment-evaluation-logo" aria-hidden="true">
            {logoPreview ? (
              <img src={logoPreview} alt={logoName} />
            ) : (
              <span>{String(assessmentName).charAt(0).toUpperCase()}</span>
            )}
          </span>
          <div className="assessment-evaluation-title-block">
            <h1>{assessmentName}</h1>
            {isSystemClosedPractice && <p role="status">Closed at the end time. Your saved answers were submitted.{systemClosedLabel && ` Closed ${systemClosedLabel} IST.`}</p>}
            <p>
              <span className={`assessment-evaluation-mode-text is-${String(examMode).toLowerCase().includes('offline') ? 'offline' : 'online'}`}>
                {String(examMode).replace(/^./, (letter) => letter.toUpperCase())}
              </span>
              {' / '}
              {headerSubtitle}
            </p>
          </div>
        </div>

        <div className="assessment-evaluation-right-block">
          <div className="assessment-evaluation-header-actions" aria-label="Evaluation actions">
            {isStudentResultView && onToggleTheme ? <button
              type="button"
              className="assessment-evaluation-icon-btn"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <Sun size={17} strokeWidth={2.3} /> : <Moon size={17} strokeWidth={2.3} />}
            </button> : null}
            <button
              type="button"
              className="assessment-evaluation-exit-btn"
              onClick={isMyAssessmentStudentResult ? backToStudentList : exitToEvaluationTab}
            >
              <LogOut size={15} strokeWidth={2.4} />
              Exit
            </button>
          </div>
        </div>
      </header>

      {isStudentEvaluationView || isOverallAnalyticsView ? (
        selectedStudent || isOverallAnalyticsView ? (
        <section className={`assessment-student-evaluation-card ${isReadOnlyQuestionView ? 'is-result-view' : ''}`} aria-label={isOverallAnalyticsView ? 'Overall assessment analytics' : isStudentResultView ? 'Selected student result' : 'Selected student evaluation'}>
          {isStudentResultView ? (
            <section className="assessment-result-header-summary" aria-label="Student performance summary">
              <div className="assessment-result-header-person">
                <span className="assessment-result-header-avatar" aria-hidden="true">{String(selectedStudent.name || 'S').charAt(0).toUpperCase()}</span>
                <div>
                  <h2>{selectedStudent.name}</h2>
                  <p><span>{selectedStudent.userId || selectedStudent.user_id || selectedStudent.id}</span><span>{selectedStudent.attendanceStatus || (selectedStudent.attendance === 'P' ? 'Present' : 'Absent')}</span><strong>{selectedStudentEvaluationStatus}</strong></p>
                </div>
              </div>
              <div className="assessment-result-header-outcome">
                <div><span>Performance summary</span><strong className={studentResultOutcome ? (studentResultOutcome.achieved ? 'is-achieved' : 'is-not-achieved') : undefined}>{studentResultOutcome?.resultLabel || (selectedStudent.resultPublished ? 'Published' : 'Pending')}</strong><small>{studentResultOutcome?.thresholdLabel || 'Threshold result unavailable'}</small></div>
                <div className="assessment-result-header-percentage"><strong>{studentPercentage == null ? '?' : `${formatTwoDigit(studentPercentage)}%`}</strong><small>Overall</small><progress max="100" value={studentPercentage ?? 0} aria-label="Overall score" /></div>
              </div>
              <div className="assessment-result-header-metrics">
                <div><small>Score</small><strong>{formatTwoDigit(studentScoringSummary.obtainedMarks)} / {formatTwoDigit(studentScoringSummary.maxMarks)}</strong><span>Marks obtained</span></div>
                <div><small>{storedResultAnalytics?.total ? 'Scored items' : 'Questions'}</small><strong>{formatTwoDigit(studentScoringSummary.attempted)} / {formatTwoDigit(studentScoringSummary.total)}</strong><span>{storedResultAnalytics?.total ? 'Attempted, including subquestions' : 'Questions attempted'}</span></div>
                {detailItems.filter((item) => !['Questions', 'Marks', 'Percentage'].includes(item.label)).map((item) => <div key={item.label}><small>{item.label}</small><strong>{item.value}</strong>{item.badge ? <span>{item.badge}</span> : null}</div>)}
              </div>
              <button type="button" className="assessment-result-header-download" onClick={downloadStudentResultPdf} disabled={studentReportBusy || !selectedStudent} aria-busy={studentReportBusy} aria-label="Download result PDF" title="Download result PDF"><Download size={19} /></button>
            </section>
          ) : (
          <div className={`assessment-student-evaluation-head ${isOverallAnalyticsView ? 'is-overall-analytics-head' : ''} ${!isReadOnlyQuestionView ? 'is-student-evaluation-head' : ''}`}>
            {shouldHideOverallAnalyticsBack ? (
              <span aria-hidden="true" />
            ) : (
              <button type="button" className="assessment-student-back-icon" onClick={backToStudentList} title="Back to Student List" aria-label="Back to Student List">
                <ChevronLeft size={20} strokeWidth={2.8} />
              </button>
            )}
            <div>
              <h2>{isOverallAnalyticsView ? 'Overall Analytics' : selectedStudent.name}</h2>
              {isOverallAnalyticsView ? null : (
                <p className="assessment-student-evaluation-subtitle">
                  <span>{selectedStudent.userId || selectedStudent.user_id || selectedStudent.id}</span>
                  <span className="assessment-student-evaluation-divider">/</span>
                  <span>{selectedStudent.attendanceStatus || (selectedStudent.attendance === 'P' ? 'Present' : 'Absent')}</span>
                  <span className="assessment-student-evaluation-divider">/</span>
                  <strong className={selectedStudentEvaluationStatus === 'Completed' ? 'is-completed' : 'is-not-completed'}>
                    {selectedStudentEvaluationStatus}
                  </strong>
                </p>
              )}
            </div>
            {isStudentResultView ? (
              <button
                type="button"
                className="assessment-student-download-result-btn"
                onClick={downloadStudentResultPdf} aria-busy={studentReportBusy}
                disabled={studentReportBusy || !selectedStudent}
                title="Download result PDF"
                aria-label="Download result PDF"
              >
                <Download size={16} strokeWidth={2.4} />
                Download Result PDF
              </button>
            ) : isOverallAnalyticsView ? (
              <div className="assessment-overall-head-actions">
                <button type="button" className="assessment-overall-download-btn" onClick={downloadEvaluationExcel}>
                  <Download size={15} strokeWidth={2.4} />
                  Download Excel
                </button>
                <form className="assessment-overall-student-search" onSubmit={handleOverallStudentSearchSubmit}>
                  <Search size={15} strokeWidth={2.4} aria-hidden="true" />
                  <input
                    type="search"
                    value={overallStudentSearch}
                    onChange={(event) => setOverallStudentSearch(event.target.value)}
                    placeholder="Search by Student ID or Name"
                  />
                  {overallStudentSearch.trim() ? (
                    <div className="assessment-overall-student-suggestions" role="listbox" aria-label="Matching students">
                      {overallStudentSuggestions.length ? overallStudentSuggestions.map((row) => (
                        <button
                          type="button"
                          key={row.id}
                          role="option"
                          onMouseDown={(event) => {
                            event.preventDefault()
                            setOverallStudentSearch('')
                            openStudentResult(row)
                          }}
                        >
                          <span>
                            <strong>{row.name}</strong>
                            <small>{row.id}</small>
                          </span>
                          <em className={row.evalStatus === 'Completed' ? 'is-completed' : row.isAbsent ? 'is-absent' : ''}>{row.evalStatus}</em>
                        </button>
                      )) : (
                        <p>No student found</p>
                      )}
                    </div>
                  ) : null}
                </form>
              </div>
            ) : (
              <div className="assessment-student-head-actions">
                <button
                  type="button"
                  className="assessment-student-view-students-btn"
                  onClick={() => setIsStudentDrawerOpen(true)}
                >
                  <Users size={15} strokeWidth={2.4} />
                  View Students
                </button>
              </div>
            )}
          </div>

          )}

          {!isReadOnlyQuestionView ? (
            <aside
              className={`assessment-student-drawer ${isStudentDrawerOpen ? 'is-open' : ''}`}
              aria-hidden={!isStudentDrawerOpen}
              onClick={() => setIsStudentDrawerOpen(false)}
            >
              <div className="assessment-student-drawer-panel" role="dialog" aria-modal="true" aria-label="Students list" onClick={(event) => event.stopPropagation()}>
                <header className="assessment-student-drawer-head">
                  <div>
                    <h3>Students</h3>
                    <p>{formatTwoDigit(studentDrawerRows.length)} of {formatTwoDigit(presentEvaluationRows.length)} students</p>
                  </div>
                  <button type="button" onClick={() => setIsStudentDrawerOpen(false)} aria-label="Close students drawer">
                    <X size={16} strokeWidth={2.5} />
                  </button>
                </header>
                <label className="assessment-student-drawer-search">
                  <Search size={14} strokeWidth={2.3} aria-hidden="true" />
                  <input
                    type="search"
                    value={studentDrawerSearch}
                    onChange={(event) => setStudentDrawerSearch(event.target.value)}
                    placeholder="Search student..."
                  />
                </label>
                <div className="assessment-student-drawer-table-wrap">
                  <table className="assessment-student-drawer-table">
                    <thead>
                      <tr>
                        <th>Student Name</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {studentDrawerRows.length ? studentDrawerRows.map((row) => {
                        const isCurrent = selectedStudent?.id === row.id
                        const isCompleted = row.evalStatus === 'Completed'
                        return (
                          <tr key={row.id}>
                            <td>
                              <span className="assessment-student-drawer-name">
                                <strong>{row.name}</strong>
                                <span className="assessment-student-drawer-id-status">
                                  <small>{row.id}</small>
                                  <span className={`assessment-student-drawer-status ${row.evalStatus === 'Completed' ? 'is-completed' : 'is-pending'}`}>
                                    {row.evalStatus}
                                  </span>
                                </span>
                              </span>
                            </td>
                            <td>
                              {isCompleted ? (
                                <span className="assessment-student-drawer-actions">
                                  <button
                                    type="button"
                                    className="is-reset"
                                    onClick={() => openDrawerEvaluationActionConfirm('reset', row)}
                                    title="Reset Evaluation"
                                    aria-label={`Reset evaluation for ${row.name}`}
                                  >
                                    <RotateCcw size={13} strokeWidth={2.4} />
                                  </button>
                                  <button
                                    type="button"
                                    className="is-edit"
                                    onClick={() => openDrawerEvaluationActionConfirm('edit', row)}
                                    title="Edit Evaluation"
                                    aria-label={`Edit evaluation for ${row.name}`}
                                  >
                                    <Pencil size={13} strokeWidth={2.4} />
                                  </button>
                                  <button
                                    type="button"
                                    className="is-result"
                                    onClick={() => openStudentResultFromDrawer(row)}
                                    title="View Result"
                                    aria-label={`View result for ${row.name}`}
                                  >
                                    <FileText size={13} strokeWidth={2.4} />
                                  </button>
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  className={isCurrent ? 'is-current' : ''}
                                  onClick={() => openStudentFromDrawer(row)}
                                  disabled={isCurrent}
                                >
                                  {isCurrent ? 'Selected' : 'Start evaluation'}
                                </button>
                              )}
                            </td>
                          </tr>
                        )
                      }) : (
                        <tr>
                          <td colSpan="2">No students found.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </aside>
          ) : null}

          {!isStudentResultView ? <div className={`assessment-student-detail-grid ${isOverallAnalyticsView ? 'is-overall-analytics-grid' : ''}`}>
            {detailItems.map((item) => (
              <span key={item.label} className={item.tone ? `is-${item.tone}` : ''}>
                {item.icon ? <i aria-hidden="true"><item.icon size={15} strokeWidth={2.3} /></i> : null}
                <span>
                  <em>
                    {item.label}
                    {item.badge ? <b>({item.badge})</b> : null}
                  </em>
                  <strong>{item.value}</strong>
                  {item.subValue ? <small>{item.subValue}</small> : null}
                </span>
              </span>
            ))}
          </div> : null}

          {renderOverallAttainmentTabs()}

          {renderQuestionTagPerformance()}

          <section className={`assessment-student-question-area ${isStudentResultView ? 'student-result-review' : ''}`} aria-label={isOverallAnalyticsView ? 'Overall question analytics workspace' : isStudentResultView ? 'Question result workspace' : 'Question evaluation workspace'}>
            {isStudentResultView && <div className="student-review-heading">
              <strong>Question review</strong>
              <span>{formatTwoDigit(displayedQuestionSections.reduce((total, section) => total + section.questions.length, 0))} questions</span>
            </div>}
            {displayedQuestionSections.length ? (
              displayedQuestionSections.map((section, sectionIndex) => {
                const sectionLabel = ['I', 'II', 'III', 'IV', 'V', 'VI'][sectionIndex] || `${sectionIndex + 1}`
                const isDescriptiveSection = section.questions.some((question) => isDescriptiveQuestionType(question?.type))
                const sectionStatus = getSectionEvaluationStatus(section)
                const isSectionCollapsed = collapsedQuestionSections[section.key] ?? (isReadOnlyQuestionView ? false : true)

                return (
                  <section
                    key={section.key}
                    className={`assessment-student-question-section ${isDescriptiveSection ? 'is-descriptive' : 'is-mcq'} ${isSectionCollapsed ? 'is-collapsed' : ''}`}
                    aria-label={section.title}
                  >
                    <header
                      role="button"
                      tabIndex={0}
                      onClick={() => toggleQuestionSection(section.key)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault()
                          toggleQuestionSection(section.key)
                        }
                      }}
                    >
                      <h3>{sectionLabel}. {section.title}</h3>
                      <span className="assessment-section-head-meta">
                        {isReadOnlyQuestionView ? null : renderSectionStatusBadge(sectionStatus)}
                        <span className={`assessment-section-mark-badge ${isOverallAnalyticsView ? 'is-section-average' : ''}`}>
                          {isOverallAnalyticsView ? `Section Avg : ${formatTwoDigit(getOverallSectionAverage(section))}%` : `${isStudentResultView ? `${formatTwoDigit(section.questions.length)} questions / ` : ''}${formatTwoDigit(section.marks)} Marks`}
                        </span>
                        <button
                          type="button"
                          className="assessment-section-toggle"
                          onClick={(event) => {
                            event.stopPropagation()
                            toggleQuestionSection(section.key)
                          }}
                          aria-expanded={!isSectionCollapsed}
                          aria-label={`${isSectionCollapsed ? 'Expand' : 'Collapse'} ${section.title}`}
                        >
                          {isSectionCollapsed ? <ChevronDown size={16} strokeWidth={2.5} /> : <ChevronUp size={16} strokeWidth={2.5} />}
                        </button>
                      </span>
                    </header>
                    {!isSectionCollapsed ? (
                      <div className="assessment-question-list">
                        {isStudentResultView && <div className="student-review-grid student-review-columns" aria-hidden="true">
                          <span>#</span><span>Question</span><span>Score</span><span>Status</span><span>Threshold</span><span />
                        </div>}
                        {section.questions.map((question, questionIndex) => {
                          const questionKey = getQuestionKey(question, `${section.key}-${questionIndex}`)
                          const displayNumber = questionDisplayNumbers[questionKey] || questionIndex + 1

                          if (isStudentResultView) return renderStudentReviewQuestion(question, questionIndex, displayNumber)
                          return isDescriptiveQuestionType(question?.type)
                            ? renderDescriptiveQuestion(question, questionIndex, displayNumber)
                            : renderMcqQuestion(question, questionIndex, displayNumber)
                        })}
                      </div>
                    ) : null}
                  </section>
                )
              })
            ) : (
              <div className="assessment-student-evaluation-empty">
                <AlertCircle size={26} strokeWidth={2.3} />
                <strong>No questions found for this assessment</strong>
                <p>Attach MCQ or descriptive questions to this exam before starting student evaluation.</p>
              </div>
            )}
          </section>
          {isReadOnlyQuestionView ? null : (
            <nav className="assessment-student-floating-controls" aria-label="Student evaluation navigation">
              <span className="assessment-student-completed-badge">
                No. of Evaluation Completed : {formatTwoDigit(completedPresentEvaluations)} out of {formatTwoDigit(totalPresentEvaluations)}
              </span>
              <span className="assessment-student-floating-actions">
                <button
                  type="button"
                  className={`assessment-student-floating-btn is-mark-evaluated ${isSelectedStudentMarkedEvaluated ? 'is-evaluated' : canMarkSelectedStudentEvaluated ? 'is-ready' : ''}`}
                  onClick={handleEvaluationFooterAction}
                  disabled={!canMarkSelectedStudentEvaluated && !isSelectedStudentMarkedEvaluated}
                >
                  {isSelectedStudentMarkedEvaluated ? <ChevronRight size={16} strokeWidth={2.5} /> : <Check size={16} strokeWidth={2.5} />}
                  {isSelectedStudentMarkedEvaluated ? 'Continue to Next' : 'Mark as Evaluated'}
                </button>
              </span>
            </nav>
          )}
        </section>
        ) : (
          <section className="assessment-student-evaluation-card" aria-label="Selected student evaluation">
            <div className="assessment-student-evaluation-empty">
              <AlertCircle size={26} strokeWidth={2.3} />
              <strong>No student selected</strong>
              <p>Go back to the student evaluation list and choose Start evaluation for a student.</p>
              <button type="button" className="assessment-evaluation-exit-btn" onClick={backToStudentList}>
                <ArrowLeft size={16} strokeWidth={2.4} />
                Back to Student List
              </button>
            </div>
          </section>
        )
      ) : (
      <>
      <section className="assessment-evaluation-table-card" aria-label="Student evaluation tracking">
        <div className="assessment-evaluation-metrics" aria-label="Evaluation summary">
          {metricItems.map((item) => {
            const Icon = item.icon
            return (
              <span key={item.label} className={`is-${item.tone}`}>
                <i aria-hidden="true"><Icon size={15} strokeWidth={2.3} /></i>
                <span>
                  <em>{item.label}</em>
                  <strong>{item.value}</strong>
                </span>
              </span>
            )
          })}
        </div>
        <div className="assessment-evaluation-table-tools">
          <div className="assessment-evaluation-left-tools">
            <label className="assessment-evaluation-search-field">
              <Search size={15} strokeWidth={2.4} aria-hidden="true" />
              <input
                type="search"
                value={studentSearch}
                onChange={(event) => setStudentSearch(event.target.value)}
                placeholder="Search student..."
              />
            </label>
            <div className="assessment-evaluation-filter-menu-wrap">
              <button
                type="button"
                className={`assessment-evaluation-filter-icon-btn ${evaluationFilterCount ? 'has-active-filters' : ''}`}
                onClick={() => setIsEvaluationFilterOpen((current) => !current)}
                aria-expanded={isEvaluationFilterOpen}
                aria-label="Open evaluation filters"
                title="Filters"
              >
                <Filter size={16} strokeWidth={2.4} />
                <strong>Filter</strong>
                {evaluationFilterCount ? <span>{evaluationFilterCount}</span> : null}
              </button>
              {isEvaluationFilterOpen ? (
                <div className="assessment-evaluation-filter-menu" role="dialog" aria-label="Evaluation filters">
                  <label>
                    <span>Attendance</span>
                    <select value={attendanceFilter} onChange={(event) => setAttendanceFilter(event.target.value)}>
                      <option value="all">All</option>
                      <option value="P">Present</option>
                      <option value="A">Absent</option>
                    </select>
                  </label>
                  <label>
                    <span>Status</span>
                    <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                      <option value="all">All</option>
                      <option value="Yet to Start">Yet to Start</option>
                      <option value="Completed">Completed</option>
                      <option value="Absent">Absent</option>
                    </select>
                  </label>
                </div>
              ) : null}
            </div>
          </div>
          <div className="assessment-evaluation-toolbar-actions">
            <button type="button" className="assessment-evaluation-threshold-btn" onClick={openThresholdConfirm}>
              <Percent size={15} strokeWidth={2.4} />
              Threshold Configuration
            </button>
            <button type="button" className="assessment-evaluation-publish-btn" onClick={viewOverallAnalytics}>
              <ChartColumnBig size={15} strokeWidth={2.4} />
              View Overall Analytics
            </button>
          </div>
        </div>
        <div className="assessment-evaluation-table-wrap">
          <table className="assessment-evaluation-table">
            <thead>
              <tr>
                <th>{sortLabel('studentId', 'Student ID')}</th>
                <th>{sortLabel('attendance', 'Attendance')}</th>
                <th>{sortLabel('studentName', 'Student Name')}</th>
                <th>{sortLabel('status', 'Evaluation Status')}</th>
                <th>MCQ</th>
                <th>Descriptive</th>
                <th>Questions Attempted</th>
                <th>{sortLabel('maxMark', 'Max Mark')}</th>
                <th>Marks Obtained</th>
                <th>Percentage</th>
                <th>Threshold</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {pagedRows.map((row) => {
                const { isAbsent, evalStatus } = row
                const canUseCompletedActions = !isAbsent && evalStatus === 'Completed'
                return (
                  <tr key={row.id} className={isAbsent ? 'is-absent-row' : undefined}>
                    <td>{row.id}</td>
                    <td>
                      {isOffline ? (
                        <span className="assessment-evaluation-attendance-toggle" aria-label={`Attendance for ${row.name}`}>
                          <button
                            type="button"
                            className={row.attendance === 'P' ? 'is-present is-active' : 'is-present'}
                            onClick={() => updateManualAttendance(row.id, 'P')}
                            aria-label={`Mark ${row.name} present`}
                            disabled={evalStatus === 'Completed'}
                          >
                            P
                          </button>
                          <button
                            type="button"
                            className={row.attendance === 'A' ? 'is-absent is-active' : 'is-absent'}
                            onClick={() => updateManualAttendance(row.id, 'A')}
                            aria-label={`Mark ${row.name} absent`}
                            disabled={evalStatus === 'Completed'}
                          >
                            A
                          </button>
                        </span>
                      ) : (
                        <span className={`assessment-evaluation-attendance is-${String(row.attendance).toLowerCase()}`}>{row.attendance}</span>
                      )}
                    </td>
                    <td>{row.name}</td>
                    <td><span className={`assessment-evaluation-status ${isAbsent ? 'is-absent' : evalStatus === 'Completed' ? 'is-completed' : 'is-yet-to-start'}`}>{evalStatus}</span></td>
                    <td>{row.mcq}</td>
                    <td>{row.descriptive}</td>
                    <td>{row.attemptedQuestions}</td>
                    <td>{row.maxMark}</td>
                    <td>{row.obtainedMarks}</td>
                    <td>{row.percentage}</td>
                    <td>
                      {row.resultOutcome ? (
                        <span className={`assessment-evaluation-result-status ${row.resultOutcome.achieved ? 'is-achieved' : 'is-not-achieved'}`}>
                          {row.resultOutcome.resultLabel}
                        </span>
                      ) : '-'}
                    </td>
                    <td>
                      <div className="assessment-evaluation-row-actions">
                        <button
                          type="button"
                          className="is-icon is-reset"
                          onClick={() => openEvaluationActionConfirm('reset', row)}
                          aria-label={`Reset evaluation for ${row.name}`}
                          title={canUseCompletedActions ? 'Reset Evaluation' : 'Available after completion'}
                          data-tooltip={canUseCompletedActions ? 'Reset Evaluation' : undefined}
                          disabled={!canUseCompletedActions}
                        >
                          <RotateCcw size={14} strokeWidth={2.4} />
                        </button>
                        <button
                          type="button"
                          className="is-icon is-edit"
                          onClick={() => openEvaluationActionConfirm('edit', row)}
                          aria-label={`Edit evaluation for ${row.name}`}
                          title={canUseCompletedActions ? 'Edit Evaluation' : 'Available after completion'}
                          data-tooltip={canUseCompletedActions ? 'Edit Evaluation' : undefined}
                          disabled={!canUseCompletedActions}
                        >
                          <Pencil size={14} strokeWidth={2.4} />
                        </button>
                        <button
                          type="button"
                          className={evalStatus === 'Completed' ? 'is-view-result' : 'is-primary'}
                          onClick={() => (evalStatus === 'Completed' ? openStudentResult(row) : openStudentEvaluation(row))}
                          disabled={isAbsent}
                        >
                          {evalStatus === 'Completed' ? 'View Result' : 'Start evaluation'}
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <footer className="assessment-evaluation-table-footer">
          <span>Showing {pageFrom}-{pageTo} of {sortedRows.length}</span>
          <div>
            <button type="button" onClick={() => setCurrentPage((page) => Math.max(1, page - 1))} disabled={currentPage <= 1}>
              Previous
            </button>
            <button type="button" onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))} disabled={currentPage >= totalPages}>
              Next
            </button>
          </div>
        </footer>
      </section>
        <div className="assessment-evaluation-floating-card" aria-label="Evaluation result actions">
          <button type="button" className="assessment-evaluation-floating-btn is-download" onClick={downloadEvaluationExcel}>
            <Download size={15} strokeWidth={2.4} />
            Download Excel
          </button>
          <button type="button" className="assessment-evaluation-floating-btn is-approval" onClick={sendEvaluationToApproval} disabled>
            <Check size={15} strokeWidth={2.4} />
            Send to Approval
          </button>
          <button type="button" className="assessment-evaluation-floating-btn is-publish" onClick={directPublishEvaluationResult}>
            <Award size={15} strokeWidth={2.4} />
            Direct Publish Result
          </button>
        </div>
      </>
      )}
      {isThresholdConfirmOpen ? (
        <div className="assessment-evaluation-confirm-overlay" role="dialog" aria-modal="true" aria-labelledby="threshold-config-confirm-title">
          <article className="assessment-evaluation-confirm-modal">
            <span className="assessment-evaluation-confirm-icon is-threshold" aria-hidden="true">
              <Percent size={24} strokeWidth={2.4} />
            </span>
            <h2 id="threshold-config-confirm-title">Are you sure edit this Threshold Configuration in this assessment?</h2>
            <p>{assessmentName}</p>
            <div className="assessment-evaluation-confirm-actions">
              <button type="button" className="is-secondary" onClick={() => setIsThresholdConfirmOpen(false)}>No</button>
              <button type="button" className="is-primary" onClick={confirmThresholdConfigurationEdit}>Yes</button>
            </div>
          </article>
        </div>
      ) : null}
      {isThresholdConfigOpen ? (
        <div className="assessment-threshold-config-overlay" role="dialog" aria-modal="true" aria-labelledby="assessment-threshold-config-title">
          <article className="assessment-threshold-config-modal">
            <header className="assessment-threshold-config-head">
              <span aria-hidden="true">
                <Settings size={18} strokeWidth={2.4} />
              </span>
              <div>
                <h2 id="assessment-threshold-config-title">Assessment Configuration Threshold</h2>
                <p>{assessmentName}</p>
              </div>
              <button type="button" onClick={closeThresholdConfig} aria-label="Close threshold configuration">
                <X size={18} strokeWidth={2.4} />
              </button>
            </header>

            <div className="assessment-threshold-config-grid">
              <section className="assessment-threshold-panel" aria-label="Attainment levels threshold">
                <div className="assessment-threshold-panel-head">
                  <span>
                    <SlidersHorizontal size={15} strokeWidth={2.4} />
                    Attainment Levels Threshold
                  </span>
                  <button type="button" onClick={setThresholdDefaults}>Set as Default</button>
                </div>
                <div className="assessment-threshold-levels">
                  {thresholdDraft.attainmentLevels.map((row, index) => (
                    <div className="assessment-threshold-level-row" key={`threshold-level-${index}`}>
                      <input
                        type="number"
                        min="0"
                        value={row.level}
                        onChange={(event) => updateThresholdLevel(index, 'level', event.target.value)}
                        aria-label={`Level ${index + 1}`}
                      />
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={row.minPercentage}
                        onChange={(event) => updateThresholdLevel(index, 'minPercentage', event.target.value)}
                        aria-label={`Level ${index + 1} minimum percentage`}
                      />
                      <b aria-hidden="true">-</b>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={row.maxPercentage}
                        onChange={(event) => updateThresholdLevel(index, 'maxPercentage', event.target.value)}
                        aria-label={`Level ${index + 1} maximum percentage`}
                      />
                      <button type="button" className="is-delete" onClick={() => removeThresholdLevel(index)} aria-label={`Delete level ${index + 1}`}>
                        <Trash2 size={15} strokeWidth={2.4} />
                      </button>
                    </div>
                  ))}
                </div>
                <button type="button" className="assessment-threshold-add-btn" onClick={addThresholdLevel} aria-label="Add threshold level">
                  <Plus size={17} strokeWidth={2.4} />
                </button>
              </section>

              <section className="assessment-threshold-panel" aria-label="Thinking level threshold">
                <div className="assessment-threshold-panel-head">
                  <span>
                    <Settings size={15} strokeWidth={2.4} />
                    Thinking Level Threshold
                  </span>
                  <button type="button" onClick={setThresholdDefaults}>Set as Default</button>
                </div>
                <div className="assessment-threshold-tabs" role="tablist" aria-label="Thinking threshold type">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={thinkingThresholdTab === 'hotLot'}
                    className={thinkingThresholdTab === 'hotLot' ? 'is-active' : ''}
                    onClick={() => setThinkingThresholdTab('hotLot')}
                  >
                    HoT / LoT
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={thinkingThresholdTab === 'blooms'}
                    className={thinkingThresholdTab === 'blooms' ? 'is-active' : ''}
                    onClick={() => setThinkingThresholdTab('blooms')}
                  >
                    Blooms
                  </button>
                </div>
                {thinkingThresholdTab === 'hotLot' ? (
                  <div className="assessment-threshold-form">
                    <label>
                      <span>LoT Threshold *</span>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={thresholdDraft.lotThreshold}
                        onChange={(event) => updateThinkingThreshold('lotThreshold', event.target.value)}
                      />
                    </label>
                    <label>
                      <span>HoT Threshold *</span>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={thresholdDraft.hotThreshold}
                        onChange={(event) => updateThinkingThreshold('hotThreshold', event.target.value)}
                      />
                    </label>
                  </div>
                ) : (
                  <div className="assessment-threshold-form is-blooms">
                    {BLOOMS_THRESHOLD_FIELDS.map(([key, label]) => (
                      <label key={key}>
                        <span>{label} Threshold</span>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={thresholdDraft.bloomsThresholds[key]}
                          onChange={(event) => updateBloomsThreshold(key, event.target.value)}
                        />
                      </label>
                    ))}
                  </div>
                )}
              </section>
            </div>

            <footer className="assessment-threshold-config-actions">
              <button type="button" className="is-update" onClick={updateThresholdConfiguration}>Update Threshold Configuration</button>
              <button type="button" className="is-clear" onClick={clearThresholdDraft}>Clear</button>
              <button type="button" className="is-close" onClick={closeThresholdConfig}>Close</button>
            </footer>
          </article>
        </div>
      ) : null}
      {isDirectPublishConfirmOpen ? (
        <div className="assessment-evaluation-confirm-overlay" role="dialog" aria-modal="true" aria-labelledby="direct-publish-confirm-title">
          <article className="assessment-evaluation-confirm-modal">
            <span className="assessment-evaluation-confirm-icon is-publish" aria-hidden="true">
              <Award size={24} strokeWidth={2.4} />
            </span>
            <h2 id="direct-publish-confirm-title">Are you sure publish assessment results to students?</h2>
            <p>{assessmentName}</p>
            <div className="assessment-evaluation-confirm-actions">
              <button type="button" className="is-secondary" onClick={() => setIsDirectPublishConfirmOpen(false)}>No</button>
              <button type="button" className="is-primary" onClick={confirmDirectPublishEvaluationResult}>Yes</button>
            </div>
          </article>
        </div>
      ) : null}
      {confirmAction ? (
        <div className="assessment-evaluation-confirm-overlay" role="dialog" aria-modal="true" aria-labelledby="assessment-evaluation-confirm-title">
          <article className="assessment-evaluation-confirm-modal">
            <span className={`assessment-evaluation-confirm-icon is-${confirmAction.type}`} aria-hidden="true">
              {confirmAction.type === 'reset' ? <RotateCcw size={24} strokeWidth={2.4} /> : <Pencil size={24} strokeWidth={2.4} />}
            </span>
            <h2 id="assessment-evaluation-confirm-title">
              {confirmAction.type === 'reset' ? 'Are you sure reset this evaluation?' : 'Are you sure edit this evaluation?'}
            </h2>
            <p>{confirmAction.row.name} / {confirmAction.row.id}</p>
            <div className="assessment-evaluation-confirm-actions">
              <button type="button" className="is-secondary" onClick={closeEvaluationActionConfirm}>No</button>
              <button type="button" className="is-primary" onClick={confirmEvaluationAction}>Yes</button>
            </div>
          </article>
        </div>
      ) : null}

      {resultImages && <dialog ref={resultImageDialog} className="online-practice-image-preview-modal student-result-image-viewer" aria-label="Question images"
        onCancel={event => { event.preventDefault(); setResultImages(null) }}
        onKeyDown={event => {
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
          event.preventDefault()
          const step = event.key === 'ArrowLeft' ? -1 : 1
          setResultImages(current => ({ ...current, index: Math.max(0, Math.min(current.images.length - 1, current.index + step)) }))
        }}>
        <header>
          <h2>Image {String.fromCharCode(65 + resultImages.index)}</h2>
          <strong>{resultImages.index + 1} / {resultImages.images.length}</strong>
          <button type="button" autoFocus aria-label="Close image preview" onClick={() => setResultImages(null)}><X size={20} /></button>
        </header>
        <div className="online-practice-image-preview-stage">
          <button type="button" className="online-practice-image-arrow is-previous" aria-label="Previous image" disabled={resultImages.index === 0} onClick={() => setResultImages(current => ({ ...current, index: current.index - 1 }))}><ChevronLeft size={22} /></button>
          <img src={resultImages.images[resultImages.index].url} alt={resultImages.images[resultImages.index].name || `Image ${String.fromCharCode(65 + resultImages.index)}`} />
          <button type="button" className="online-practice-image-arrow is-next" aria-label="Next image" disabled={resultImages.index === resultImages.images.length - 1} onClick={() => setResultImages(current => ({ ...current, index: current.index + 1 }))}><ChevronRight size={22} /></button>
        </div>
        <footer aria-label="Choose question image">
          {resultImages.images.map((image, index) => <button type="button" key={`${image.url}-${index}`} aria-pressed={index === resultImages.index} onClick={() => setResultImages(current => ({ ...current, index }))}>
            <img src={image.url} alt="" /><span>Image {String.fromCharCode(65 + index)}</span>
          </button>)}
        </footer>
      </dialog>}
    </section>
  )
}
