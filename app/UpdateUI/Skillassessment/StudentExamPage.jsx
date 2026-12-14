import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Cookies from 'js-cookie'
import {
  getDoapActivityQuestionsByActivityId,
  submitActivityexam,
} from '../../helper/apicalls/components/doap'
import { mapDoapQuestionsPayloadToAssignment } from '../../utils/mapDoapQuestionsToStudentExam'
import { resolveSkillYearLabel } from '../../utils/skillAssessmentMappers'
import '../../css-styles/css/Skillassessment/student-exam.css'

function SvgIcon({ children, size = 16, strokeWidth = 2, ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  )
}

const Activity = (props) => (
  <SvgIcon {...props}>
    <path d="M22 12h-4l-3 8-6-16-3 8H2" />
  </SvgIcon>
)
const AlertTriangle = (props) => (
  <SvgIcon {...props}>
    <path d="m12 3 10 18H2Z" />
    <path d="M12 9v4" />
    <path d="M12 17h.01" />
  </SvgIcon>
)
const ArrowLeft = (props) => (
  <SvgIcon {...props}>
    <path d="M19 12H5" />
    <path d="m12 19-7-7 7-7" />
  </SvgIcon>
)
const ArrowRight = (props) => (
  <SvgIcon {...props}>
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </SvgIcon>
)
const BadgeCheck = (props) => (
  <SvgIcon {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="m9 12 2 2 4-5" />
  </SvgIcon>
)
const BookOpenCheck = (props) => (
  <SvgIcon {...props}>
    <path d="M3 5a2 2 0 0 1 2-2h6v18H5a2 2 0 0 1-2-2Z" />
    <path d="M21 5a2 2 0 0 0-2-2h-6v18h6a2 2 0 0 0 2-2Z" />
    <path d="m7 11 1.5 1.5L11 9" />
  </SvgIcon>
)
const CalendarDays = (props) => (
  <SvgIcon {...props}>
    <path d="M8 2v4" />
    <path d="M16 2v4" />
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M3 10h18" />
  </SvgIcon>
)
const CheckCircle2 = BadgeCheck
const Clock3 = (props) => (
  <SvgIcon {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </SvgIcon>
)
const Eye = (props) => (
  <SvgIcon {...props}>
    <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z" />
    <circle cx="12" cy="12" r="3" />
  </SvgIcon>
)
const FileText = (props) => (
  <SvgIcon {...props}>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
    <path d="M14 2v6h6" />
    <path d="M8 13h8" />
    <path d="M8 17h5" />
  </SvgIcon>
)
const Fingerprint = (props) => (
  <SvgIcon {...props}>
    <path d="M12 11c0 3-1 5-3 7" />
    <path d="M15 13c-.2 2.4-.9 4.4-2 6" />
    <path d="M18 14c0-4-2.5-7-6-7s-6 3-6 7" />
    <path d="M8 4.7A8 8 0 0 1 20 12" />
    <path d="M4 12a8 8 0 0 1 1.5-4.7" />
  </SvgIcon>
)
const GraduationCap = (props) => (
  <SvgIcon {...props}>
    <path d="m22 10-10-5-10 5 10 5 10-5Z" />
    <path d="M6 12v5c3 2 9 2 12 0v-5" />
  </SvgIcon>
)
const HeartHandshake = (props) => (
  <SvgIcon {...props}>
    <path d="M19 14c1.5-1.5 3-3.5 3-6a4 4 0 0 0-7-2.6L12 8.5 9 5.4A4 4 0 0 0 2 8c0 2.5 1.5 4.5 3 6l7 7Z" />
  </SvgIcon>
)
const Images = (props) => (
  <SvgIcon {...props}>
    <rect x="3" y="5" width="14" height="14" rx="2" />
    <path d="M7 9h.01" />
    <path d="m3 16 4-4 3 3 2-2 5 5" />
    <path d="M7 3h12a2 2 0 0 1 2 2v12" />
  </SvgIcon>
)
const ImageIcon = Images
const Microscope = (props) => (
  <SvgIcon {...props}>
    <path d="M6 18h8" />
    <path d="M3 22h18" />
    <path d="M14 22a7 7 0 0 0 0-14h-1" />
    <path d="m9 14-6-6 3-3 6 6Z" />
  </SvgIcon>
)
const Shapes = (props) => (
  <SvgIcon {...props}>
    <circle cx="7" cy="7" r="4" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <path d="m7 14 4 7H3Z" />
  </SvgIcon>
)
const Play = (props) => (
  <SvgIcon {...props}>
    <path d="m8 5 11 7-11 7Z" />
  </SvgIcon>
)
const SendHorizonal = (props) => (
  <SvgIcon {...props}>
    <path d="m3 3 18 9-18 9 4-9Z" />
    <path d="M7 12h14" />
  </SvgIcon>
)
const ShieldCheck = (props) => (
  <SvgIcon {...props}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
    <path d="m9 12 2 2 4-5" />
  </SvgIcon>
)
const Stethoscope = (props) => (
  <SvgIcon {...props}>
    <path d="M6 3v5a4 4 0 0 0 8 0V3" />
    <path d="M10 12v3a5 5 0 0 0 10 0v-2" />
    <circle cx="20" cy="10" r="2" />
  </SvgIcon>
)
const UserRound = (props) => (
  <SvgIcon {...props}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </SvgIcon>
)
const Users = (props) => (
  <SvgIcon {...props}>
    <path d="M16 21a6 6 0 0 0-12 0" />
    <circle cx="10" cy="8" r="4" />
    <path d="M22 21a5 5 0 0 0-5-5" />
    <path d="M17 4a4 4 0 0 1 0 8" />
  </SvgIcon>
)

const ANSWER_PLACEHOLDER = 'Enter Answer'
const INLINE_BLANK_PATTERN = /_{3,}/g
const isGeneratedQuestionLabel = (value) => /^Q\d+$/i.test(String(value ?? '').trim())
const formatQuestionCountLabel = (label, count) => `${label} - ${count} Questions`
const getFormResponsePlaceholder = (responseIndex, responseCount) => (
  responseCount > 1 ? `${ANSWER_PLACEHOLDER} ${responseIndex + 1}` : ANSWER_PLACEHOLDER
)

const getInlineBlankCount = (prompt) => String(prompt ?? '').match(INLINE_BLANK_PATTERN)?.length ?? 0

const splitInlineBlankValue = (value, count) => {
  const parts = String(value ?? '').split(' | ')
  return Array.from({ length: count }, (_, index) => parts[index] ?? '')
}

const serializeInlineBlankValue = (values) => values.map((value) => String(value ?? '')).join(' | ')

const EXAM_SESSION_STORAGE_PREFIX = 'student-exam-session'

const getExamSessionStorageKey = (assignment) => {
  const activityId = assignment?.activityId ?? assignment?.id ?? assignment?.oid ?? 'unknown-activity'
  const studentId = assignment?.studentRegisterId
    ?? assignment?.studentId
    ?? assignment?.learner?.register_id
    ?? assignment?.learner?.id
    ?? assignment?.student?.id
    ?? 'unknown-student'
  const attemptNumber = assignment?.attemptNumber ?? assignment?.attempt_count ?? 1

  return `${EXAM_SESSION_STORAGE_PREFIX}:${studentId}:${activityId}:${attemptNumber}`
}

const readExamSessionState = (storageKey) => {
  if (typeof window === 'undefined') return null

  try {
    const raw = window.sessionStorage.getItem(storageKey)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : null
  } catch {
    return null
  }
}

const writeExamSessionState = (storageKey, state) => {
  if (typeof window === 'undefined') return

  try {
    window.sessionStorage.setItem(storageKey, JSON.stringify(state))
  } catch {
    // Session storage can be unavailable in private or restricted browsing modes.
  }
}

const fallbackExam = {
  id: 'fallback-student-exam',
  title: 'Student Activity',
  type: 'Interpretation',
  createdDate: '08/04/2026',
  attemptCount: '0 / 1',
  examData: {
    assignContent: { question: true, form: false, scaffolding: true },
    durationMinutes: null,
    proctoring: {
      mode: 'Online Proctoring',
      fullscreenRequired: false,
      autoSubmitOnTimeout: true,
    },
    modules: {
      referenceImages: [],
      questions: [
        {
          id: 'fallback-question-1',
          type: 'Descriptive',
          prompt: 'Review the clinical prompt and write the most appropriate interpretation.',
          marks: '5',
          placeholder: ANSWER_PLACEHOLDER,
          domain: 'Cognitive',
          isCritical: true,
        },
      ],
      form: [],
      scaffolding: [
        {
          id: 'fallback-scaffold-1',
          type: 'Descriptive',
          prompt: 'State one supporting point for your interpretation.',
          marks: '1',
          placeholder: ANSWER_PLACEHOLDER,
          domain: 'Cognitive',
        },
      ],
    },
  },
}

const formatRemainingTime = (totalSeconds) => {
  const safeSeconds = Math.max(0, totalSeconds)
  const minutes = Math.floor(safeSeconds / 60)
  const seconds = safeSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

const normalizePrompt = (value, fallback) => value?.trim() || fallback

const normalizeDomainValue = (value) => value ?? 'Not Applicable'

const getAlphabetTag = (index) => String.fromCharCode(65 + (index % 26))

const normalizeReferenceImage = (image, index) => {
  if (typeof image === 'string') {
    const src = String(image).trim()
    if (!src) {
      return {
        id: `reference-${index + 1}`,
        src: '',
        label: `Image ${getAlphabetTag(index)}`,
        tag: getAlphabetTag(index),
      }
    }
    return {
      id: `reference-${index + 1}`,
      src,
      label: `Image ${getAlphabetTag(index)}`,
      tag: getAlphabetTag(index),
    }
  }
  const src = image?.src ?? image?.previewUrl ?? image?.url ?? image?.image_url ?? image?.imageUrl ?? image?.href ?? ''
  return {
    ...image,
    id: image?.id ?? image?.key ?? src ?? image?.previewUrl ?? `reference-${index + 1}`,
    src: String(src || '').trim(),
    label: image?.label ?? image?.title ?? `Image ${getAlphabetTag(index)}`,
    tag: image?.tag ?? getAlphabetTag(index),
  }
}

const getItemTypeBadge = (section, item, activityType) => {
  if (section === 'form') return 'Form'
  if (section === 'scaffolding') return 'Scaffolding'
  return item.kind === 'MCQ' || item.kind === 'True or False' ? item.kind : activityType
}

const getChoiceOptionValue = (option) => (
  option && typeof option === 'object'
    ? String(option.value ?? option.id ?? option.key ?? option.option ?? option.label ?? option.text ?? '')
    : String(option ?? '')
)

const getChoiceOptionLabel = (option) => (
  option && typeof option === 'object'
    ? String(option.label ?? option.text ?? option.option ?? option.value ?? '')
    : String(option ?? '')
)

const getSectionMeta = (section, resolvedType = 'Activity') => {
  if (section === 'form') {
    return {
      key: 'form',
      label: 'Activity Form',
      title: 'Activity form started',
      description: 'Complete the observation and calculation fields for this station before moving ahead.',
      icon: Shapes,
      tone: 'is-form',
    }
  }

  if (section === 'scaffolding') {
    return {
      key: 'scaffolding',
      label: 'Scaffolded Questions',
      title: 'Scaffolded questions',
      description: 'Read and answer these guided questions one by one. They help check the reasoning behind the activity response.',
      icon: Activity,
      tone: 'is-scaffolding',
    }
  }

  const badgeConfig = getItemTypeBadgeConfig(resolvedType)
  return {
    key: 'question',
    label: `${resolvedType || 'Activity'} Questions`,
    title: `${resolvedType || 'Activity'} questions`,
    description: 'Read each question carefully, and make sure to submit a complete answer.',
    icon: badgeConfig.icon,
    tone: badgeConfig.tone,
  }
}

const buildSectionSummaries = (sections, resolvedType) => [
  {
    ...getSectionMeta('question', resolvedType),
    count: sections.questionSections.length,
  },
  {
    ...getSectionMeta('form', resolvedType),
    count: sections.formSections.length,
  },
  {
    ...getSectionMeta('scaffolding', resolvedType),
    count: sections.scaffoldingSections.length,
  },
].filter((section) => section.count > 0)

const getItemTypeBadgeConfig = (label) => {
  const normalized = String(label ?? '').toLowerCase()

  if (normalized.includes('image')) return { tone: 'is-type-image', icon: Images }
  if (normalized.includes('interpretation')) return { tone: 'is-type-interpretation', icon: Stethoscope }
  if (normalized.includes('ospe')) return { tone: 'is-type-ospe', icon: Microscope }
  if (normalized.includes('osce')) return { tone: 'is-type-osce', icon: Stethoscope }
  if (normalized.includes('scaffolding')) return { tone: 'is-type-scaffolding', icon: Activity }
  if (normalized.includes('form')) return { tone: 'is-type-form', icon: Shapes }
  if (normalized.includes('mcq')) return { tone: 'is-type-question', icon: BookOpenCheck }
  if (normalized.includes('true or false')) return { tone: 'is-type-question', icon: BookOpenCheck }

  return { tone: 'is-type-question', icon: FileText }
}

const isActivityCertifiable = (activity) => Boolean(
  activity?.certifiable
  ?? activity?.isCertifiable
  ?? activity?.examData?.certifiable
  ?? activity?.examData?.isCertifiable
  ?? activity?.activityData?.activity?.certifiable
  ?? activity?.activityData?.activity?.isCertifiable
)

const displayOrDash = (value) => {
  if (value === null || value === undefined) return '—'
  const s = String(value).trim()
  return s === '' ? '—' : s
}

const getAttemptDisplayValue = (value) => {
  const rawValue = Number.parseInt(String(value ?? '').split('/')[0]?.trim(), 10)
  return Number.isFinite(rawValue) && rawValue >= 1 ? String(rawValue) : '1'
}

const getStudentExamContext = (resolved, examItems, assignment) => {
  const lr = assignment?.learner && typeof assignment.learner === 'object' ? assignment.learner : {}
  return {
    studentName: displayOrDash(
      assignment?.studentName
      ?? lr.name
      ?? resolved.studentName
      ?? resolved.student?.name
      ?? resolved.assignedStudentName
      ?? resolved.assigneeName,
    ),
    studentId: displayOrDash(
      assignment?.studentRegisterId
      ?? lr.register_id
      ?? resolved.studentId
      ?? resolved.student?.id
      ?? resolved.assignedStudentId
      ?? resolved.registrationNumber,
    ),
    year: displayOrDash(
      resolveSkillYearLabel(
        assignment?.yearLabel ?? lr.year,
        lr.year_name ?? lr.yearName,
      )
      || resolved.year
      || resolved.student?.year
      || resolved.targetYear
      || resolved.assigningYear,
    ),
    sgt: displayOrDash(
      assignment?.sectionLabel
      ?? lr.section
      ?? resolved.sgt
      ?? resolved.student?.sgt
      ?? resolved.targetSgt
      ?? resolved.assigningSgt,
    ),
    questionCount: examItems.length,
  }
}

const getAssignedSections = (assignment) => {
  const resolved = assignment ?? fallbackExam
  const examData = resolved.examData ?? fallbackExam.examData
  const assignContent = examData.assignContent ?? { question: true, form: false, scaffolding: false, checklist: false }
  const modules = examData.modules ?? {}
  const normalizedReferenceImages = (modules.referenceImages ?? []).map(normalizeReferenceImage)
  const isImageActivity = String(resolved.type ?? '').trim().toLowerCase() === 'image'

  const checklistSections = assignContent.checklist && Array.isArray(modules.checklist) && modules.checklist.length
    ? (modules.checklist ?? []).map((row, index) => ({
      id: row.id ?? `checklist-${index + 1}`,
      section: 'checklist',
      kind: 'Checklist',
      title: row.title ?? '',
      prompt: normalizePrompt(row.questionText ?? row.prompt ?? row.item_text, 'Faculty checklist item.'),
      marks: row.marks ?? '1',
      cognitive: normalizeDomainValue(row.cognitive ?? row.cognitive_level ?? row.cognitive_domain),
      affective: normalizeDomainValue(row.affective ?? row.affective_level ?? row.affective_domain),
      psychomotor: normalizeDomainValue(row.psychomotor ?? row.psychomotor_level ?? row.psychomotor_domain),
      isCritical: Boolean(row.isCritical ?? row.is_critical),
      tags: row.tags ?? [],
    }))
    : []

  const questionSections = assignContent.question
    ? (modules.questions ?? []).map((question, index) => ({
      id: question.id ?? `question-${index + 1}`,
      section: 'question',
      kind: question.type ?? 'Descriptive',
      fieldType: question.fieldType ?? question.field_type,
      title: question.title ?? '',
      prompt: normalizePrompt(question.questionText ?? question.prompt, 'Add the main question prompt here.'),
      marks: question.marks ?? '1',
      placeholder: ANSWER_PLACEHOLDER,
      options: question.options ?? [],
      domain: question.domain ?? 'Cognitive',
      cognitive: normalizeDomainValue(question.cognitive ?? (question.domain === 'Cognitive' ? question.domain : undefined)),
      affective: normalizeDomainValue(question.affective),
      psychomotor: normalizeDomainValue(question.psychomotor),
      isCritical: Boolean(question.isCritical ?? question.is_critical),
      tags: question.tags ?? question.imageTags ?? question.image_tags ?? [],
      imageQuestionTag: isImageActivity ? getAlphabetTag(index) : '',
      // Only images tagged to this question (via @ImageA / image_tags). Never fall back to the full gallery.
      referenceImages: isImageActivity
        ? (question.referenceImages ?? question.images ?? []).map(normalizeReferenceImage)
        : [],
    }))
    : []

  const formSections = assignContent.form
    ? (modules.form ?? []).map((item, index) => ({
      id: item.id ?? `form-${index + 1}`,
      section: 'form',
      kind: item.formType ?? 'single',
      title: item.title ?? '',
      prompt: normalizePrompt(item.questionText ?? item.prompt, 'Add the form prompt here.'),
      marks: item.marks ?? '1',
      responses: (item.responses ?? []).map((response, responseIndex, responses) => ({
        id: response.key ?? `${item.id ?? 'form'}-response-${responseIndex + 1}`,
        label: response.label ?? `Response ${responseIndex + 1}`,
        placeholder: getFormResponsePlaceholder(responseIndex, responses.length),
      })),
      domain: item.domain ?? 'Psychomotor',
      cognitive: normalizeDomainValue(item.cognitive),
      affective: normalizeDomainValue(item.affective),
      psychomotor: normalizeDomainValue(item.psychomotor ?? (item.domain === 'Psychomotor' ? item.domain : undefined)),
      isCritical: Boolean(item.isCritical ?? item.is_critical),
      tags: item.tags ?? [],
      // Form rows do not carry @Image tags; keep empty so the full gallery is not reused.
      referenceImages: [],
    }))
    : []

  const scaffoldingSections = assignContent.scaffolding
    ? (modules.scaffolding ?? []).map((question, index) => ({
      id: question.id ?? `scaffold-${index + 1}`,
      section: 'scaffolding',
      kind: question.type ?? 'Descriptive',
      fieldType: question.fieldType ?? question.field_type,
      title: question.title ?? '',
      prompt: normalizePrompt(question.questionText ?? question.prompt, 'Add the scaffolding prompt here.'),
      marks: question.marks ?? '1',
      placeholder: ANSWER_PLACEHOLDER,
      options: question.options ?? [],
      domain: question.domain ?? 'Cognitive',
      cognitive: normalizeDomainValue(question.cognitive ?? (question.domain === 'Cognitive' ? question.domain : undefined)),
      affective: normalizeDomainValue(question.affective),
      psychomotor: normalizeDomainValue(question.psychomotor),
      isCritical: Boolean(question.isCritical ?? question.is_critical),
      tags: (question.tags ?? []).filter((tag) => !/(?:^|\s)@?image\s*[a-z]+\b/i.test(String(tag))),
      referenceImages: [],
    }))
    : []

  return {
    resolved,
    examData,
    referenceImages: normalizedReferenceImages,
    checklistSections,
    questionSections,
    formSections,
    scaffoldingSections,
    examItems: [...questionSections, ...formSections, ...scaffoldingSections],
  }
}

function buildInitialAnswers(sections) {
  return {
    questions: Object.fromEntries(sections.questionSections.map((item) => [item.id, ''])),
    forms: Object.fromEntries(
      sections.formSections.flatMap((item) => item.responses.map((response) => [response.id, ''])),
    ),
    scaffolding: Object.fromEntries(sections.scaffoldingSections.map((item) => [item.id, ''])),
  }
}

function StudentQuestionCard({
  item,
  activityType,
  value,
  formValues,
  onChangeQuestion,
  onChangeForm,
  referenceImages,
}) {
  const [imageLightbox, setImageLightbox] = useState(null)

  useEffect(() => {
    if (!imageLightbox) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') setImageLightbox(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [imageLightbox])

  const normalizedKind = String(item.kind ?? '').trim().toLowerCase()
  const isTrueFalse = normalizedKind === 'true or false'
  const isChoice = normalizedKind === 'mcq' || isTrueFalse
  const options = isTrueFalse && item.options.length === 0
    ? [{ value: 'True', label: 'True' }, { value: 'False', label: 'False' }]
    : item.options
  const shouldUseShortInput = ['fill in the blanks', 'numeric', 'calculation', 'observation'].includes(normalizedKind)
  const inlineBlankCount = getInlineBlankCount(item.prompt)
  const hasInlineBlanks = inlineBlankCount > 0 && (item.section === 'form' || shouldUseShortInput)
  const inlineBlankValues = hasInlineBlanks
    ? splitInlineBlankValue(
      item.section === 'form'
        ? formValues[item.responses?.[0]?.id] ?? ''
        : value,
      inlineBlankCount,
    )
    : []
  const updateInlineBlankValue = (blankIndex, nextValue) => {
    const nextValues = inlineBlankValues.map((blankValue, index) => (
      index === blankIndex ? nextValue : blankValue
    ))
    const serialized = serializeInlineBlankValue(nextValues)

    if (item.section === 'form') {
      const firstResponse = item.responses?.[0]
      if (firstResponse) onChangeForm(firstResponse.id, serialized)
      return
    }

    onChangeQuestion(item.id, serialized, item.section)
  }
  const renderPrompt = () => {
    if (!hasInlineBlanks) return item.prompt

    const pieces = String(item.prompt ?? '').split(INLINE_BLANK_PATTERN)
    return pieces.flatMap((piece, index) => {
      if (index === pieces.length - 1) return [piece]
      return [
        piece,
        <input
          key={`${item.id}-blank-${index + 1}`}
          className="student-exam-inline-blank-input"
          value={inlineBlankValues[index] ?? ''}
          onChange={(event) => updateInlineBlankValue(index, event.target.value)}
          aria-label={`Blank ${index + 1}`}
        />,
      ]
    })
  }
  const isImageActivityType = String(activityType ?? '').trim().toLowerCase() === 'image'
  const itemStripImages = Array.isArray(item.referenceImages) ? item.referenceImages : []
  // Prefer images allocated to this question; prop is only a fallback for older payloads.
  const stripImages = Array.isArray(referenceImages) ? referenceImages : []
  const mediaImages = itemStripImages.length ? itemStripImages : stripImages
  const showReferenceStrip = Boolean(
    item.section !== 'scaffolding'
    && mediaImages.length
    && isImageActivityType
    && (item.section === 'question' || item.section === 'form'),
  )
  const badges = [
    { label: `COG ${item.cognitive ?? 'Not Applicable'}`, tone: 'is-domain-cognitive' },
    { label: `AFF ${item.affective ?? 'Not Applicable'}`, tone: 'is-domain-affective' },
    { label: `PSY ${item.psychomotor ?? 'Not Applicable'}`, tone: 'is-domain-psychomotor' },
    ...(item.isCritical ? [{ label: 'Criticality', tone: 'is-critical', icon: AlertTriangle }] : []),
    { label: `${item.marks} Mark${String(item.marks) === '1' ? '' : 's'}`, tone: 'is-marks', icon: BadgeCheck },
    ...(item.tags ?? []).map((tag) => ({ label: tag, tone: 'is-tag' })),
  ]

  return (
    <article className={`student-exam-question-stage ${item.isCritical ? 'is-critical' : ''}`}>
      <div className="student-exam-question-top">
        <div className="student-exam-badge-row">
          {badges.map((badge) => (
            <span key={`${item.id}-${badge.label}`} className={`student-exam-badge ${badge.tone ?? ''}`}>
              {badge.icon ? <badge.icon size={12} strokeWidth={2} /> : null}
              {badge.label}
            </span>
          ))}
        </div>
        <div className="student-exam-question-copy">
          <h2 className={hasInlineBlanks ? 'has-inline-blanks' : ''}>{renderPrompt()}</h2>
        </div>
      </div>

      {showReferenceStrip ? (
        <div
          className={`student-exam-stage-media${isImageActivityType && (item.section === 'question' || item.section === 'form')
            ? ' student-exam-stage-media--image-centered'
            : ''
            }`}
        >
          {mediaImages.map((image, imageIndex) => {
            const imageSource = image.previewUrl ?? image.src ?? image.url ?? ''
            const imageLabel = image.label ?? image.title ?? `Reference Image ${imageIndex + 1}`

            return (
              <figure key={image.id ?? imageSource ?? `${item.id}-${imageIndex + 1}`} className="student-exam-stage-media-card">
                {imageSource ? (
                  <button
                    type="button"
                    className="student-exam-stage-media-zoom"
                    onClick={() => setImageLightbox({ src: imageSource, alt: imageLabel })}
                    aria-label={`View larger image: ${imageLabel}`}
                  >
                    <img
                      src={imageSource}
                      alt={imageLabel}
                      onError={(event) => {
                        event.currentTarget.onerror = null
                        event.currentTarget.src = '/assests/png/fallback-image.png'
                      }}
                    />
                  </button>
                ) : (
                  <ImageIcon size={24} strokeWidth={2} />
                )}
                <figcaption>
                  <span>{image.tag ?? getAlphabetTag(imageIndex)}</span>
                  {imageLabel}
                </figcaption>
              </figure>
            )
          })}
        </div>
      ) : null}

      {imageLightbox && typeof document !== 'undefined'
        ? createPortal(
          <div
            className="student-exam-image-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label="Enlarged reference image"
            onClick={() => setImageLightbox(null)}
          >
            <button
              type="button"
              className="student-exam-image-lightbox-close"
              aria-label="Close enlarged image"
              onClick={(e) => {
                e.stopPropagation()
                setImageLightbox(null)
              }}
            >
              ×
            </button>
            <img
              src={imageLightbox.src}
              alt={imageLightbox.alt}
              onClick={(e) => e.stopPropagation()}
            />
          </div>,
          document.body,
        )
        : null}

      {hasInlineBlanks ? null : item.section === 'form' ? (
        <div className="student-exam-form-stack">
          {item.responses.map((response) => (
            <label key={response.id} className="student-exam-field">
              {isGeneratedQuestionLabel(response.label) ? null : <span>{response.label}</span>}
              <input
                aria-label={response.label || ANSWER_PLACEHOLDER}
                value={formValues[response.id] ?? ''}
                onChange={(event) => onChangeForm(response.id, event.target.value)}
                placeholder={response.placeholder}
              />
            </label>
          ))}
        </div>
      ) : isChoice && options.length ? (
        <div className="student-exam-choice-grid" role="radiogroup" aria-label={item.prompt}>
          {options.map((option, optionIndex) => {
            const optionValue = getChoiceOptionValue(option)
            const optionLabel = getChoiceOptionLabel(option)
            return (
              <label
                key={`${item.id}-${optionValue || optionIndex}`}
                className={`student-exam-choice-card ${String(value) === optionValue ? 'is-selected' : ''}`}
              >
                <input
                  type="radio"
                  name={item.id}
                  checked={String(value) === optionValue}
                  onChange={() => onChangeQuestion(item.id, optionValue, item.section)}
                />
                <span>{optionLabel}</span>
              </label>
            )
          })}
        </div>
      ) : shouldUseShortInput ? (
        <input
          className="student-exam-answer-input"
          type={normalizedKind === 'numeric' ? 'number' : 'text'}
          value={value}
          onChange={(event) => onChangeQuestion(item.id, event.target.value, item.section)}
          placeholder={item.placeholder}
        />
      ) : (
        <textarea
          rows={7}
          className="student-exam-answer-area"
          value={value}
          onChange={(event) => onChangeQuestion(item.id, event.target.value, item.section)}
          placeholder={item.placeholder}
        />
      )}
    </article>
  )
}

export default function StudentExamPage({ assignment, onBackToActivities, onSubmitExam, onAlert, onRecordExamLog }) {
  const [hydratedAssignment, setHydratedAssignment] = useState(assignment)
  const [examLoadError, setExamLoadError] = useState(null)
  const [contentLoading, setContentLoading] = useState(true)

  useEffect(() => {
    setHydratedAssignment(assignment)
    setExamLoadError(null)
    const hasModules =
      assignment?.examData?.modules &&
      (((assignment.examData.modules.questions?.length ?? 0) > 0)
        || ((assignment.examData.modules.form?.length ?? 0) > 0)
        || ((assignment.examData.modules.scaffolding?.length ?? 0) > 0))
    if (hasModules || assignment?.__loadedFromApi) {
      setContentLoading(false)
    } else {
      setContentLoading(true)
    }
  }, [assignment])

  useEffect(() => {
    const aid = assignment?.activityId ?? assignment?.id
    const token = typeof window !== 'undefined' ? Cookies.get('token') : null
    const hasModules =
      assignment?.examData?.modules &&
      (((assignment.examData.modules.questions?.length ?? 0) > 0)
        || ((assignment.examData.modules.form?.length ?? 0) > 0)
        || ((assignment.examData.modules.scaffolding?.length ?? 0) > 0))
    if (hasModules || assignment?.__loadedFromApi || !aid || !token) {
      if (hasModules || assignment?.__loadedFromApi) setContentLoading(false)
      return undefined
    }
    let cancelled = false
    setContentLoading(true)
    getDoapActivityQuestionsByActivityId(aid, token)
      .then(async (res) => {
        const raw = await res.json().catch(() => ({}))
        if (cancelled) return
        if (!res.ok || !raw?.data) {
          setExamLoadError(String(raw?.Details || raw?.message || 'Could not load activity content.'))
          setContentLoading(false)
          return
        }
        setHydratedAssignment(mapDoapQuestionsPayloadToAssignment(raw.data, assignment))
        setContentLoading(false)
      })
      .catch(() => {
        if (!cancelled) {
          setExamLoadError('Could not load activity content.')
          setContentLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [assignment])

  const sections = useMemo(() => getAssignedSections(hydratedAssignment), [hydratedAssignment])
  const { resolved, examData, examItems, referenceImages: examReferenceImages } = sections
  const examContext = useMemo(() => getStudentExamContext(resolved, examItems, hydratedAssignment), [resolved, examItems, hydratedAssignment])
  const isMarksDisabled = String(resolved?.marks ?? assignment?.marks ?? '').trim().toLowerCase() === 'nil'
  const isCertifiableActivity = isActivityCertifiable(resolved) || isActivityCertifiable(assignment)
  const hasTimer = false
  const [phase, setPhase] = useState('prestart')
  const [answers, setAnswers] = useState(() => buildInitialAnswers(sections))
  const [remainingSeconds, setRemainingSeconds] = useState((examData.durationMinutes ?? 0) * 60)
  const [proctoringLog, setProctoringLog] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [pendingSectionIntro, setPendingSectionIntro] = useState(null)
  const [isSubmitConfirmOpen, setIsSubmitConfirmOpen] = useState(false)
  const [isFullscreenPromptOpen, setIsFullscreenPromptOpen] = useState(Boolean(assignment?.fullscreenPromptOnOpen))
  const [visitedQuestionIds, setVisitedQuestionIds] = useState(() => new Set())
  const [submittedAt, setSubmittedAt] = useState('')
  const [isPortraitViewport, setIsPortraitViewport] = useState(false)
  const hasSubmittedRef = useRef(false)
  const examSessionStorageKey = useMemo(() => getExamSessionStorageKey(hydratedAssignment ?? assignment), [hydratedAssignment, assignment])

  useEffect(() => {
    const updateViewportOrientation = () => {
      setIsPortraitViewport(window.innerHeight > window.innerWidth)
    }

    updateViewportOrientation()
    window.addEventListener('resize', updateViewportOrientation)
    window.addEventListener('orientationchange', updateViewportOrientation)
    return () => {
      window.removeEventListener('resize', updateViewportOrientation)
      window.removeEventListener('orientationchange', updateViewportOrientation)
    }
  }, [])

  useEffect(() => {
    const nextSections = getAssignedSections(hydratedAssignment)
    const savedState = readExamSessionState(examSessionStorageKey)
    const currentAttemptNumber = Number(hydratedAssignment?.attemptNumber ?? hydratedAssignment?.attempt_count ?? 1)
    const serverAllowsNewAttempt = hydratedAssignment?.hasSubmitted === false
      || hydratedAssignment?.has_submitted === false
      || hydratedAssignment?.status === 'Assigned'
      || hydratedAssignment?.status === 'Live Activity'

    if (savedState && typeof savedState === 'object') {
      const savedAttemptNumber = Number(savedState.attemptNumber ?? currentAttemptNumber)
      const staleSubmittedState = savedState.phase === 'submitted'
        && (serverAllowsNewAttempt || savedAttemptNumber !== currentAttemptNumber)

      if (staleSubmittedState) {
        setAnswers(buildInitialAnswers(nextSections))
        setRemainingSeconds((nextSections.examData.durationMinutes ?? 0) * 60)
        setProctoringLog([])
        setCurrentIndex(0)
        setPendingSectionIntro(null)
        setIsSubmitConfirmOpen(false)
        setIsFullscreenPromptOpen(Boolean(hydratedAssignment?.fullscreenPromptOnOpen))
        setVisitedQuestionIds(new Set())
        setSubmittedAt('')
        setPhase('prestart')
        hasSubmittedRef.current = false
        return
      }

      const nextItemCount = nextSections.examItems.length
      const initialAnswers = buildInitialAnswers(nextSections)
      const savedAnswers = savedState.answers && typeof savedState.answers === 'object'
        ? savedState.answers
        : {}
      const nextCurrentIndex = Number.isFinite(Number(savedState.currentIndex))
        ? Math.max(0, Math.min(nextItemCount > 0 ? nextItemCount - 1 : 0, Number(savedState.currentIndex)))
        : 0
      const savedPendingSection = typeof savedState.pendingSectionIntro === 'string' ? savedState.pendingSectionIntro : null
      const isValidPendingSection = savedPendingSection
        ? nextSections.examItems.some((item) => item.section === savedPendingSection)
        : false
      const savedVisitedIds = Array.isArray(savedState.visitedQuestionIds)
        ? savedState.visitedQuestionIds.filter((id) => typeof id === 'string')
        : []

      setAnswers({
        questions: { ...initialAnswers.questions, ...(savedAnswers.questions ?? {}) },
        forms: { ...initialAnswers.forms, ...(savedAnswers.forms ?? {}) },
        scaffolding: { ...initialAnswers.scaffolding, ...(savedAnswers.scaffolding ?? {}) },
      })
      setRemainingSeconds(Number.isFinite(Number(savedState.remainingSeconds))
        ? Math.max(0, Number(savedState.remainingSeconds))
        : (nextSections.examData.durationMinutes ?? 0) * 60)
      setProctoringLog(Array.isArray(savedState.proctoringLog) ? savedState.proctoringLog : [])
      setCurrentIndex(nextCurrentIndex)
      setPendingSectionIntro(isValidPendingSection ? savedPendingSection : null)
      setIsSubmitConfirmOpen(false)
      setIsFullscreenPromptOpen(savedState.phase === 'active')
      setVisitedQuestionIds(new Set(savedVisitedIds))
      setSubmittedAt(typeof savedState.submittedAt === 'string' ? savedState.submittedAt : '')
      setPhase(['prestart', 'active', 'submitted'].includes(savedState.phase) ? savedState.phase : 'prestart')
      hasSubmittedRef.current = savedState.phase === 'submitted'
      return
    }

    setAnswers(buildInitialAnswers(nextSections))
    setRemainingSeconds((nextSections.examData.durationMinutes ?? 0) * 60)
    setProctoringLog([])
    setCurrentIndex(0)
    setPendingSectionIntro(null)
    setIsSubmitConfirmOpen(false)
    setIsFullscreenPromptOpen(Boolean(hydratedAssignment?.fullscreenPromptOnOpen))
    setVisitedQuestionIds(new Set())
    setSubmittedAt('')
    setPhase('prestart')
    hasSubmittedRef.current = false
  }, [examSessionStorageKey, hydratedAssignment])

  const examItemIsComplete = (item) => {
    if (item.section === 'form') {
      return item.responses.every((response) => String(answers.forms[response.id] ?? '').trim())
    }

    const source = item.section === 'scaffolding' ? answers.scaffolding : answers.questions
    return Boolean(String(source[item.id] ?? '').trim())
  }

  const completedCount = examItems.filter(examItemIsComplete).length

  const currentItem = examItems[currentIndex] ?? null
  const currentItemValue = currentItem
    ? currentItem.section === 'form'
      ? (currentItem.responses[0]
        ? String(answers.forms[currentItem.responses[0].id] ?? '')
        : '')
      : currentItem.section === 'scaffolding'
        ? answers.scaffolding[currentItem.id] ?? ''
        : answers.questions[currentItem.id] ?? ''
    : ''

  const isCurrentAnswered = currentItem
    ? currentItem.section === 'form'
      ? currentItem.responses.every((response) => String(answers.forms[response.id] ?? '').trim())
      : Boolean(String(currentItemValue).trim())
    : false

  const isSubmissionReady = examItems.length > 0 && completedCount === examItems.length

  const appendProctoringEvent = ({ message, eventType = 'Info', severity = 'info', detail = message }) => {
    const now = new Date()

    setProctoringLog((current) => [
      { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, message, time: now.toLocaleTimeString('en-GB') },
      ...current,
    ].slice(0, 10))

    onRecordExamLog?.({
      activityId: resolved.id ?? assignment?.id ?? 'unknown-activity',
      activityName: resolved.title ?? assignment?.title ?? 'Student Activity',
      activityType: resolved.type ?? assignment?.type ?? 'Activity',
      studentId: examContext.studentId,
      studentName: examContext.studentName,
      eventType,
      detail,
      severity,
      timestamp: now.toISOString(),
      status: phase === 'submitted' ? 'Completed' : 'Live',
    })
  }

  useEffect(() => {
    writeExamSessionState(examSessionStorageKey, {
      phase,
      attemptNumber: hydratedAssignment?.attemptNumber ?? hydratedAssignment?.attempt_count ?? 1,
      answers,
      remainingSeconds,
      proctoringLog,
      currentIndex,
      pendingSectionIntro,
      visitedQuestionIds: Array.from(visitedQuestionIds),
      submittedAt,
    })
  }, [
    answers,
    currentIndex,
    examSessionStorageKey,
    hydratedAssignment?.attemptNumber,
    hydratedAssignment?.attempt_count,
    pendingSectionIntro,
    phase,
    proctoringLog,
    remainingSeconds,
    submittedAt,
    visitedQuestionIds,
  ])

  useEffect(() => {
    if (phase !== 'active' || !hasTimer) return undefined

    const timer = window.setInterval(() => {
      setRemainingSeconds((current) => {
        if (current <= 1) {
          window.clearInterval(timer)
          return 0
        }
        return current - 1
      })
    }, 1000)

    return () => window.clearInterval(timer)
  }, [hasTimer, phase])

  useEffect(() => {
    if (!hasTimer || phase !== 'active' || remainingSeconds > 0 || hasSubmittedRef.current) return
    handleSubmit('timeout')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasTimer, phase, remainingSeconds])

  useEffect(() => {
    if (phase !== 'active' || pendingSectionIntro || !currentItem) return
    setVisitedQuestionIds((current) => {
      if (current.has(currentItem.id)) return current
      const next = new Set(current)
      next.add(currentItem.id)
      return next
    })
  }, [currentItem, pendingSectionIntro, phase])

  useEffect(() => {
    if (phase !== 'active') return undefined

    const handleFullscreenChange = () => {
      if (!document.fullscreenElement && !hasSubmittedRef.current) {
        setIsFullscreenPromptOpen(true)
        appendProctoringEvent({
          message: 'Fullscreen was exited during the activity.',
          eventType: 'Fullscreen Exit',
          severity: 'warning',
          detail: 'Student left fullscreen mode during the activity.',
        })
      }
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  const requestExamFullscreen = async () => {
    if (typeof document === 'undefined') return true
    if (document.fullscreenElement) {
      setIsFullscreenPromptOpen(false)
      return true
    }
    if (!document.documentElement?.requestFullscreen) {
      setIsFullscreenPromptOpen(true)
      return false
    }

    try {
      await document.documentElement.requestFullscreen()
      setIsFullscreenPromptOpen(false)
      return true
    } catch {
      setIsFullscreenPromptOpen(true)
      return false
    }
  }

  const exitExamFullscreen = async () => {
    if (typeof document === 'undefined' || !document.fullscreenElement || !document.exitFullscreen) return

    try {
      await document.exitFullscreen()
    } catch {
      // Fullscreen exit can be rejected while the browser is changing pages.
    }
  }

  const cancelFullscreenActivity = async () => {
    setIsFullscreenPromptOpen(false)
    await exitExamFullscreen()
    onBackToActivities?.()
  }

  const startExam = async () => {
    if (isMarksDisabled) {
      onAlert?.({ tone: 'warning', message: 'This activity is unavailable because marks are disabled.' })
      return
    }

    const enteredFullscreen = await requestExamFullscreen()
    if (!enteredFullscreen) return

    appendProctoringEvent({
      message: 'Activity started.',
      eventType: 'Exam Started',
      severity: 'info',
      detail: 'Student started the activity.',
    })
    setPendingSectionIntro(examItems[0]?.section ?? null)
    setCurrentIndex(0)
    setPhase('active')
  }

  const updateQuestionAnswer = (id, value, section) => {
    const key = section === 'scaffolding' ? 'scaffolding' : 'questions'
    setAnswers((current) => ({
      ...current,
      [key]: { ...current[key], [id]: value },
    }))
  }

  const updateFormAnswer = (id, value) => {
    setAnswers((current) => ({
      ...current,
      forms: { ...current.forms, [id]: value },
    }))
  }

  const moveQuestion = (direction) => {
    if (!examItems.length) return

    if (pendingSectionIntro) {
      if (direction > 0) {
        setPendingSectionIntro(null)
        return
      }

      const previousIndex = Math.max(0, currentIndex - 1)
      setPendingSectionIntro(null)
      setCurrentIndex(previousIndex)
      return
    }

    setCurrentIndex((current) => {
      const next = Math.max(0, Math.min(examItems.length - 1, current + direction))
      if (direction > 0 && examItems[next]?.section !== examItems[current]?.section) {
        setPendingSectionIntro(examItems[next]?.section ?? null)
      }
      return next
    })
  }

  const handlePreviousQuestion = () => {
    if (currentIndex === 0) return
    moveQuestion(-1)
  }

  const jumpToExamItem = (item, showSectionIntro = false) => {
    const nextIndex = examItems.findIndex((examItem) => examItem.id === item.id)
    if (nextIndex < 0) return
    setCurrentIndex(nextIndex)
    setPendingSectionIntro(showSectionIntro ? item.section : null)
  }

  const jumpToSection = (sectionKey) => {
    const firstItem = examItems.find((item) => item.section === sectionKey)
    if (!firstItem) return
    jumpToExamItem(firstItem, currentItem?.section !== sectionKey)
  }

  const requestFinalSubmit = () => {
    if (!isSubmissionReady) {
      onAlert?.({ tone: 'warning', message: 'Complete every mandatory question before final submission.' })
      return
    }
    setIsSubmitConfirmOpen(true)
  }

  const handleSubmit = async (reason = 'manual') => {
    if (isMarksDisabled) return
    if (hasSubmittedRef.current) return
    if (contentLoading) return
    if (reason === 'manual' && !isSubmissionReady) {
      onAlert?.({ tone: 'warning', message: 'Complete every mandatory question before final submission.' })
      return
    }

    const activityOid = assignment?.activityId ?? assignment?.id ?? resolved?.id
    const assignmentRowId = assignment?.assignmentRowId ?? assignment?.assignment_row_id
    const attemptNo = Number(assignment?.attemptNumber) || undefined
    const token = typeof window !== 'undefined' ? Cookies.get('token') : null
    const flatAnswers = []
    sections.questionSections.forEach((item) => flatAnswers.push(String(answers.questions[item.id] ?? '')))
    sections.formSections.forEach((item) => (item.responses || []).forEach((response) => {
      flatAnswers.push(String(answers.forms[response.id] ?? ''))
    }))
    sections.scaffoldingSections.forEach((item) => flatAnswers.push(String(answers.scaffolding[item.id] ?? '')))

    if (!token || !activityOid) {
      onAlert?.({ tone: 'warning', message: 'Session expired. Sign in again before submitting.' })
      return
    }

    try {
      const res = await submitActivityexam(token, {
        assignment_id: activityOid,
        assignment_row_id: assignmentRowId || undefined,
        attempt_count: attemptNo,
        answers: flatAnswers,
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) {
        onAlert?.({ tone: 'warning', message: body?.message || body?.Details || 'Could not submit answers.' })
        return
      }
    } catch {
      onAlert?.({ tone: 'warning', message: 'Network error while submitting.' })
      return
    }

    hasSubmittedRef.current = true
    const submittedTimestamp = new Date().toLocaleString('en-GB')
    setIsSubmitConfirmOpen(false)
    setSubmittedAt(submittedTimestamp)
    setPhase('submitted')
    await exitExamFullscreen()

    appendProctoringEvent({
      message: reason === 'timeout' ? 'Activity was auto-submitted.' : 'Activity submitted successfully.',
      eventType: reason === 'timeout' ? 'Auto Submitted' : 'Exam Submitted',
      severity: reason === 'timeout' ? 'warning' : 'success',
      detail: reason === 'timeout'
        ? 'Exam was automatically submitted when the timer ended.'
        : 'Student completed and submitted the exam.',
    })

    onSubmitExam?.({
      ...resolved,
      status: 'Completed',
      attemptCount: `${assignment?.attemptNumber ?? 1} / ${assignment?.attemptNumber ?? 1}`,
      submittedAt: submittedTimestamp,
      answers,
      proctoring: {
        warningCount: 0,
        tabSwitchCount: 0,
        fullscreenExitCount: 0,
        events: proctoringLog,
        timedOut: reason === 'timeout',
      },
    })
  }

  const sessionTypeConfig = getItemTypeBadgeConfig(resolved.type ?? 'Activity')
  const sectionSummaries = buildSectionSummaries(sections, resolved.type ?? 'Activity')
    .sort((a, b) => {
      const aIndex = examItems.findIndex((item) => item.section === a.key)
      const bIndex = examItems.findIndex((item) => item.section === b.key)
      return (aIndex < 0 ? Number.MAX_SAFE_INTEGER : aIndex) - (bIndex < 0 ? Number.MAX_SAFE_INTEGER : bIndex)
    })
  const activeSectionMeta = getSectionMeta(currentItem?.section ?? pendingSectionIntro ?? 'question', resolved.type ?? 'Activity')
  const activeSectionItems = currentItem
    ? examItems.filter((item) => item.section === currentItem.section)
    : []
  const activeSectionIndex = currentItem
    ? activeSectionItems.findIndex((item) => item.id === currentItem.id) + 1
    : 0
  const pendingSectionSummary = sectionSummaries.find((section) => section.key === pendingSectionIntro)
  const ActiveSectionIcon = activeSectionMeta.icon
  const PendingSectionIcon = pendingSectionSummary?.icon ?? activeSectionMeta.icon
  const navigatorSectionKey = pendingSectionIntro ?? currentItem?.section ?? sectionSummaries[0]?.key ?? 'question'
  const navigatorSectionItems = examItems.filter((item) => item.section === navigatorSectionKey)
  const navigatorSectionMeta = getSectionMeta(navigatorSectionKey, resolved.type ?? 'Activity')
  const navigatorSectionCompletedCount = navigatorSectionItems.filter(examItemIsComplete).length
  const getNavigatorItemStatus = (item) => {
    if (examItemIsComplete(item)) return 'answered'
    if (visitedQuestionIds.has(item.id)) return 'not-answered'
    return 'not-visited'
  }
  const summaryItems = [
    { label: 'Assessment Type', value: resolved.type ?? 'Activity', icon: Shapes },
    { label: 'Total Questions', value: String(examItems.length), icon: FileText },
    { label: 'Marks', value: examItems.reduce((total, item) => total + (Number(item.marks) || 0), 0) || 'Nil', icon: BadgeCheck },
    { label: 'Duration', value: hasTimer ? `${examData.durationMinutes} min` : 'Flexible', icon: Clock3 },
    { label: 'Attempt', value: getAttemptDisplayValue(resolved.attemptNumber ?? resolved.attemptCount), icon: Activity },
    { label: 'Assigned On', value: resolved.createdDate ?? 'Not set', icon: CalendarDays },
  ]
  const instructionItems = [
    'Read each question fully before answering.',
    hasTimer ? 'Your activity will auto-submit when the timer ends.' : 'Submit the activity only after reviewing all answers.',
  ]
  const activityQuestionCount = sections.questionSections.length || examItems.length
  const activityQuestionBadge = formatQuestionCountLabel(resolved.type ?? 'Activity', activityQuestionCount)
  const shouldShowActivityQuestionBadge = !['osce', 'ospe'].includes(String(resolved.type ?? '').trim().toLowerCase())
  const titleText = String(resolved.title ?? 'Student Activity')
  const isLongTitle = titleText.length > 72

  if (contentLoading && !examLoadError) {
    return (
      <section className="student-exam-page">
        <div className="student-exam-shell" style={{ padding: '48px 24px', textAlign: 'center' }}>
          <button type="button" className="student-exam-back-link" onClick={onBackToActivities}>
            <ArrowLeft size={15} strokeWidth={2.2} />
            Back to My Skills
          </button>
          <p style={{ marginTop: 24 }}>Loading activity…</p>
        </div>
      </section>
    )
  }

  if (examLoadError) {
    return (
      <section className="student-exam-page">
        <div className="student-exam-shell" style={{ padding: '48px 24px', textAlign: 'center' }}>
          <button type="button" className="student-exam-back-link" onClick={onBackToActivities}>
            <ArrowLeft size={15} strokeWidth={2.2} />
            Back to My Skills
          </button>
          <p style={{ marginTop: 24 }}>{examLoadError}</p>
        </div>
      </section>
    )
  }

  const prestartBadges = [
    ...(activityQuestionCount && shouldShowActivityQuestionBadge
      ? [{ label: activityQuestionBadge, tone: `${sessionTypeConfig.tone} is-activity-count`, icon: sessionTypeConfig.icon }]
      : []),
    ...(sections.formSections.length
      ? [{ label: formatQuestionCountLabel('Form', sections.formSections.length), tone: 'is-form', icon: Shapes }]
      : []),
    ...(sections.scaffoldingSections.length
      ? [{ label: formatQuestionCountLabel('Scaffolding', sections.scaffoldingSections.length), tone: 'is-scaffolding', icon: Activity }]
      : []),
    ...(isMarksDisabled ? [{ label: 'Marks Disabled', tone: 'is-critical', icon: AlertTriangle }] : []),
    ...(isCertifiableActivity ? [{ label: 'Certifiable', tone: 'is-certifiable', icon: BadgeCheck }] : []),
    ...(hasTimer ? [{ label: `${examData.durationMinutes} min`, tone: 'is-duration', icon: Clock3 }] : []),
  ]

  return (
    <section className={`student-exam-page${phase === 'active' ? ' is-assessment-attendance' : ''}`}>
      <div className="student-exam-shell">
        {phase === 'prestart' ? (
          <section className="student-exam-entry">
            <div className="student-exam-entry-copy">
              <button type="button" className="student-exam-back-link" onClick={onBackToActivities}>
                <ArrowLeft size={15} strokeWidth={2.2} />
                Back to My Skills
              </button>
              <span className="student-exam-kicker is-briefing">
                <Eye size={12} strokeWidth={2.1} />
                Assessment Briefing
              </span>
              <h1
                className={`student-exam-entry-title ${isLongTitle ? 'is-long' : ''}`}
                tabIndex={0}
              >
                {titleText}
                <span className="student-exam-title-tooltip" role="tooltip">
                  <span>{resolved.code ?? resolved.tag ?? resolved.activityCode ?? 'Activity'}</span>
                  {titleText}
                </span>
              </h1>
              <p>Review the activity details before you begin this attempt.</p>
              <div className="student-exam-badge-row student-exam-summary-badges">
                {prestartBadges.map((badge) => {
                  const BadgeIcon = badge.icon
                  return (
                    <span key={badge.label} className={`student-exam-badge ${badge.tone}`}>
                      <BadgeIcon size={12} strokeWidth={2} />
                      {badge.label}
                    </span>
                  )
                })}
              </div>
              <div className="student-exam-summary-grid">
                {summaryItems.map((item) => (
                  <article key={item.label} className="student-exam-summary-card">
                    <span>
                      <item.icon size={14} strokeWidth={2} />
                      {item.label}
                    </span>
                    <strong>{item.value}</strong>
                  </article>
                ))}
              </div>
            </div>

            <div className="student-exam-entry-side">
              <div className="student-exam-entry-panel">
                <div className="student-exam-entry-panel-head">
                  <span className="student-exam-panel-kicker">Before You Start</span>
                  <strong>Instructions</strong>
                </div>
                <div className="student-exam-entry-rule">
                  <ShieldCheck size={18} strokeWidth={2.1} />
                  <span>Fullscreen is required to start and continue this activity.</span>
                </div>
                <div className="student-exam-entry-rule">
                  <Clock3 size={18} strokeWidth={2.1} />
                  <span>{hasTimer ? 'Auto-submit will run when the timer reaches zero.' : 'No timer is configured for this activity.'}</span>
                </div>
                {isMarksDisabled ? (
                  <div className="student-exam-entry-rule">
                    <AlertTriangle size={18} strokeWidth={2.1} />
                    <span>This activity is disabled because marks were turned off during activity creation.</span>
                  </div>
                ) : null}
                <div className="student-exam-instruction-list">
                  {(isMarksDisabled
                    ? ['This activity is locked for students until marks are enabled for the assigned activity.']
                    : instructionItems).map((instruction) => (
                      <div key={instruction} className="student-exam-instruction-item">
                        <span className="student-exam-instruction-dot" aria-hidden="true" />
                        <span>{instruction}</span>
                      </div>
                    ))}
                </div>
                <button type="button" className="student-exam-primary-btn" onClick={startExam} disabled={isMarksDisabled}>
                  <Play size={16} strokeWidth={2.2} />
                  {isMarksDisabled ? 'Activity Disabled' : 'Start Activity'}
                </button>
              </div>
            </div>
          </section>
        ) : null}

        {phase === 'active' && currentItem ? (
          <div className="student-exam-stage">
            <section className="student-exam-session-banner">
              <div className="student-exam-session-banner-copy">
                <span className="student-exam-kicker">Live Exam Session</span>
                <h1>{resolved.title}</h1>
                <p>Activity in progress. Complete each question, then review and submit your answers.</p>
                <div className="student-exam-session-banner-tags">
                  <span className={`student-exam-badge ${sessionTypeConfig.tone}`}>
                    <sessionTypeConfig.icon size={12} strokeWidth={2} />
                    {resolved.type ?? 'Activity'}
                  </span>
                  {isCertifiableActivity ? (
                    <span className="student-exam-badge is-certifiable">
                      <BadgeCheck size={12} strokeWidth={2} />
                      Certifiable
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="student-exam-session-banner-grid">
                <article className="student-exam-session-tile">
                  <span>
                    <UserRound size={13} strokeWidth={2} />
                    Student Name
                  </span>
                  <strong>{examContext.studentName}</strong>
                </article>
                <article className="student-exam-session-tile">
                  <span>
                    <Fingerprint size={13} strokeWidth={2} />
                    Student ID
                  </span>
                  <strong>{examContext.studentId}</strong>
                </article>
                <article className="student-exam-session-tile">
                  <span>
                    <GraduationCap size={13} strokeWidth={2} />
                    Year
                  </span>
                  <strong>{examContext.year}</strong>
                </article>
                <article className="student-exam-session-tile">
                  <span>
                    <Users size={13} strokeWidth={2} />
                    SGT
                  </span>
                  <strong>{examContext.sgt}</strong>
                </article>
              </div>

              <div className="student-exam-session-banner-status">
                <span className="student-exam-status-pill is-session-active">
                  <span className="student-exam-live-dot" aria-hidden="true" />
                  Activity in progress
                </span>
                {hasTimer ? (
                  <span className="student-exam-status-pill">
                    <Clock3 size={14} strokeWidth={2.1} />
                    {formatRemainingTime(remainingSeconds)}
                  </span>
                ) : null}
              </div>
            </section>

            <div className="student-exam-stage-workspace">
              <section className="student-exam-stage-card">
                {pendingSectionIntro ? (
                  <article className="student-exam-section-start">
                    <span className={`student-exam-section-start-icon ${pendingSectionSummary?.tone ?? activeSectionMeta.tone}`}>
                      <PendingSectionIcon size={24} strokeWidth={2.1} />
                    </span>
                    <div className="student-exam-section-start-copy">
                      <span className="student-exam-panel-kicker">Section:1</span>
                      <h2>{pendingSectionSummary?.title ?? activeSectionMeta.title}</h2>
                      <p>{pendingSectionSummary?.description ?? activeSectionMeta.description}</p>
                    </div>
                    <div className="student-exam-badge-row">
                      <span className={`student-exam-badge ${pendingSectionSummary?.tone ?? activeSectionMeta.tone}`}>
                        <PendingSectionIcon size={12} strokeWidth={2} />
                        {pendingSectionSummary?.label ?? activeSectionMeta.label}
                      </span>
                      <span className="student-exam-badge is-progress">
                        {pendingSectionSummary?.count ?? activeSectionItems.length} Question{(pendingSectionSummary?.count ?? activeSectionItems.length) === 1 ? '' : 's'}
                      </span>
                    </div>
                  </article>
                ) : (
                  <>
                    <div className="student-exam-active-section-bar">
                      <span className={`student-exam-badge ${activeSectionMeta.tone}`}>
                        <ActiveSectionIcon size={12} strokeWidth={2} />
                        {activeSectionMeta.label}
                      </span>
                      <span>
                        Question {activeSectionIndex || currentIndex + 1} of {activeSectionItems.length || examItems.length}
                      </span>
                    </div>
                    <StudentQuestionCard
                      item={currentItem}
                      activityType={resolved.type}
                      value={currentItemValue}
                      formValues={answers.forms}
                      onChangeQuestion={updateQuestionAnswer}
                      onChangeForm={updateFormAnswer}
                      referenceImages={
                        currentItem.section === 'scaffolding'
                          ? []
                          : (currentItem.referenceImages?.length
                            ? currentItem.referenceImages
                            : (examReferenceImages ?? []))
                      }
                    />
                  </>
                )}

                <footer className="student-exam-stage-footer">
                  <div className="student-exam-stage-progress">
                    <span>{navigatorSectionCompletedCount} of {navigatorSectionItems.length} {navigatorSectionMeta.label} completed</span>
                    <div className="student-exam-stage-progress-bar" aria-hidden="true">
                      <span style={{ width: `${(navigatorSectionCompletedCount / Math.max(navigatorSectionItems.length, 1)) * 100}%` }} />
                    </div>
                  </div>

                  <div className="student-exam-nav">
                    <button
                      type="button"
                      className="student-exam-secondary-btn"
                      onClick={handlePreviousQuestion}
                      disabled={currentIndex === 0}
                    >
                      <ArrowLeft size={16} strokeWidth={2.1} />
                      Previous
                    </button>

                    {pendingSectionIntro ? (
                      <button
                        type="button"
                        className="student-exam-primary-btn"
                        onClick={() => moveQuestion(1)}
                      >
                        Start Section
                        <ArrowRight size={16} strokeWidth={2.1} />
                      </button>
                    ) : currentIndex < examItems.length - 1 ? (
                      <button
                        type="button"
                        className="student-exam-primary-btn"
                        onClick={() => moveQuestion(1)}
                      >
                        Next
                        <ArrowRight size={16} strokeWidth={2.1} />
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="student-exam-primary-btn"
                        onClick={requestFinalSubmit}
                        disabled={!isCurrentAnswered}
                      >
                        <SendHorizonal size={16} strokeWidth={2.1} />
                        Submit Activity
                      </button>
                    )}
                  </div>
                </footer>
              </section>

              <aside
                className={`student-exam-question-navigator${isPortraitViewport ? ' is-bottom-docked' : ''}`}
                style={isPortraitViewport
                  ? {
                    position: 'fixed',
                    right: 0,
                    bottom: 0,
                    left: 0,
                    zIndex: 30,
                    width: '100%',
                  }
                  : undefined}
                aria-label="Question navigator"
              >
                <div className="student-exam-navigator-legend">
                  {[
                    ['answered', 'Answered'],
                    ['not-visited', 'Not Visited'],
                    ['not-answered', 'Not Answered'],
                  ].map(([status, label]) => (
                    <span key={status}>
                      <span className={`student-exam-status-dot is-${status}`} aria-hidden="true" />
                      {label}
                    </span>
                  ))}
                </div>

                <div className="student-exam-section-tabs" role="tablist" aria-label="Activity sections">
                  {sectionSummaries.map((section) => (
                    <button
                      key={section.key}
                      type="button"
                      role="tab"
                      aria-selected={navigatorSectionKey === section.key}
                      className={navigatorSectionKey === section.key ? 'is-active' : ''}
                      onClick={() => jumpToSection(section.key)}
                    >
                      {section.key === 'form' ? 'Form' : section.key === 'scaffolding' ? 'Scaffold' : 'Questions'}
                    </button>
                  ))}
                </div>

                <div className="student-exam-navigator-head">
                  <span>{navigatorSectionMeta.label}</span>
                  <strong>{navigatorSectionItems.length} Question{navigatorSectionItems.length === 1 ? '' : 's'}</strong>
                </div>

                <div className="student-exam-question-number-grid">
                  {navigatorSectionItems.map((item, index) => {
                    const status = getNavigatorItemStatus(item)
                    const isActive = item.id === currentItem?.id && !pendingSectionIntro
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`is-${status} ${isActive ? 'is-active' : ''}`}
                        onClick={() => jumpToExamItem(item)}
                        aria-label={`${navigatorSectionMeta.label} question ${index + 1}, ${status.replace('-', ' ')}`}
                      >
                        {index + 1}
                      </button>
                    )
                  })}
                </div>
              </aside>
            </div>
          </div>
        ) : null}

        {phase === 'submitted' ? (
          <section className="student-exam-submitted-stage">
            <div className="student-exam-submitted-icon">
              <CheckCircle2 size={28} strokeWidth={2.1} />
            </div>
            <div className="student-exam-submitted-copy">
              <span className="student-exam-panel-kicker">Submitted</span>
              <h2>Activity submitted successfully</h2>
              <p>{submittedAt ? `Submission recorded on ${submittedAt}.` : 'Submission recorded successfully.'}</p>
            </div>
            <div className="student-exam-badge-row">
              <span className="student-exam-badge">Completed {completedCount} / {examItems.length}</span>
            </div>
            <button type="button" className="student-exam-secondary-btn" onClick={onBackToActivities}>
              Back to My Skill Activity
            </button>
          </section>
        ) : null}
      </div>

      {isSubmitConfirmOpen ? (
        <div className="student-exam-confirm-backdrop" onClick={() => setIsSubmitConfirmOpen(false)} aria-hidden="true">
          <div className="student-exam-confirm-dialog" onClick={(event) => event.stopPropagation()}>
            <span className="student-exam-panel-kicker">Final Submission</span>
            <h3>Submit this activity now?</h3>
            <p>You cannot edit your answers after final submission.</p>
            <div className="student-exam-confirm-actions">
              <button type="button" className="student-exam-secondary-btn" onClick={() => setIsSubmitConfirmOpen(false)}>
                Cancel
              </button>
              <button type="button" className="student-exam-primary-btn" onClick={() => handleSubmit('manual')}>
                Submit Final
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {isFullscreenPromptOpen && !hasSubmittedRef.current ? (
        <div className="student-exam-confirm-backdrop" aria-hidden="true">
          <div className="student-exam-confirm-dialog" onClick={(event) => event.stopPropagation()}>
            <span className="student-exam-panel-kicker">Fullscreen Required</span>
            <h3>Resume fullscreen to continue</h3>
            <p>This activity must stay in fullscreen mode. Resume fullscreen to continue, or cancel and return to My Skill Activity.</p>
            <div className="student-exam-confirm-actions">
              <button type="button" className="student-exam-secondary-btn" onClick={cancelFullscreenActivity}>
                Cancel Activity
              </button>
              <button type="button" className="student-exam-primary-btn" onClick={requestExamFullscreen}>
                Resume Fullscreen
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  )
}
