/**
 * Normalize one reference image from API (object or plain URL string).
 * Slot index maps to ImageA / ImageB labels used by faculty @ mentions.
 */
export function normalizeDoapImageEntry(raw, index = 0) {
  if (raw == null || raw === '') return null
  const tag = String.fromCharCode(65 + (index % 26))
  if (typeof raw === 'string') {
    const src = raw.trim()
    if (!src) return null
    return {
      id: `ref-${index + 1}`,
      src,
      label: `Image ${tag}`,
      title: `Image ${tag}`,
      tag,
    }
  }
  if (typeof raw === 'object') {
    const src = String(
      raw.src ?? raw.url ?? raw.previewUrl ?? raw.image_url ?? raw.href ?? raw.link ?? raw.imageUrl ?? raw.image ?? '',
    ).trim()
    if (!src && !raw.id && !raw.key) return null
    const explicitTag = String(raw.tag || raw.label || raw.title || '')
      .replace(/^@?Image\s*/i, '')
      .replace(/\s+/g, '')
      .toUpperCase()
    const resolvedTag = /^[A-Z]+$/.test(explicitTag) && explicitTag.length <= 3 ? explicitTag : tag
    return {
      ...raw,
      id: raw.id ?? raw.key ?? `ref-${index + 1}`,
      src,
      label: raw.label ?? raw.title ?? `Image ${resolvedTag}`,
      title: raw.title ?? raw.label ?? `Image ${resolvedTag}`,
      tag: resolvedTag,
    }
  }
  return null
}

/** Collect ImageA / ImageB style labels from tags or @ImageX mentions in question text. */
export function extractQuestionImageLabels(question = {}) {
  const labels = []
  const pushLabel = (value) => {
    const text = String(value || '').trim().replace(/\s+/g, '')
    if (!text) return
    const match = text.match(/^(?:@?Image)?([A-Za-z]+)$/i)
    const label = match?.[1]?.toUpperCase() || ''
    if (!label || label.length > 3 || !/^[A-Z]+$/.test(label)) return
    if (!labels.includes(label)) labels.push(label)
  }

  const rawLists = [
    question.image_tags,
    question.imageTags,
    question.tags,
  ]
  rawLists.forEach((list) => {
    if (Array.isArray(list)) list.forEach(pushLabel)
  })

  const text = String(
    question.text
    ?? question.question_text
    ?? question.questionText
    ?? question.prompt
    ?? '',
  )
  const mentions = text.match(/@Image([A-Za-z]+)\b/gi) || []
  mentions.forEach((tag) => pushLabel(tag))

  return labels
}

/** Pick only the activity images tagged onto this question (e.g. @ImageA → slot A). */
export function resolveQuestionReferenceImages(question = {}, activityImages = []) {
  const pool = (Array.isArray(activityImages) ? activityImages : [])
    .map((img, index) => normalizeDoapImageEntry(img, index))
    .filter(Boolean)

  const explicit = (
    Array.isArray(question.referenceImages) ? question.referenceImages
      : Array.isArray(question.images) ? question.images
        : []
  )
    .map((img, index) => normalizeDoapImageEntry(img, index))
    .filter(Boolean)
  if (explicit.length) return explicit

  const labels = extractQuestionImageLabels(question)
  if (!labels.length || !pool.length) return []

  return pool.filter((image) => labels.includes(String(image.tag || '').toUpperCase()))
}

/**
 * Maps GET /api/doap/user/questions?activity=… payload into the shape expected by
 * StudentExamPage `getAssignedSections` (examData.modules + metadata).
 */
export function mapDoapQuestionsPayloadToAssignment(apiData, base = {}) {
  if (!apiData || typeof apiData !== 'object') {
    return base
  }

  const activityType = String(apiData.activity_type ?? base.type ?? 'Interpretation').trim()
  const activityTypeLower = activityType.toLowerCase()
  const isImageActivity = activityTypeLower === 'image'
  const title = apiData.activity_name ?? base.title ?? 'Skill Activity'

  const rawQuestions = Array.isArray(apiData.questions) ? apiData.questions : []
  const rawScaffold = Array.isArray(apiData.scaffolded_questions) ? apiData.scaffolded_questions : []
  const rawChecklist = Array.isArray(apiData.faculty_checklist) ? apiData.faculty_checklist : []
  const images = Array.isArray(apiData.images) ? apiData.images : []

  const mapChecklistRow = (row, index) => {
    const text =
      (typeof row === 'object' && row
        ? (row.item_text ?? row.text ?? row.question_text ?? row.prompt)
        : String(row ?? '')) || ''
    const seq = typeof row === 'object' && row ? (row.sequence ?? index + 1) : index + 1
    const criticalRaw = typeof row === 'object' && row
      ? (row.isCritical ?? row.is_critical ?? row.criticality)
      : undefined
    const isCritParsed = typeof criticalRaw === 'string'
      ? ['critical', 'yes', 'true', '1'].includes(String(criticalRaw).trim().toLowerCase())
      : Boolean(criticalRaw)
    return {
      id: (typeof row === 'object' && row?.id) ? String(row.id) : `checklist-${seq}`,
      questionText: text,
      prompt: text,
      marks: String((typeof row === 'object' && row?.marks != null) ? row.marks : (row?.mark != null ? row.mark : '1')),
      cognitive: row?.cognitive ?? row?.cognitive_level ?? row?.cognitive_domain,
      affective: row?.affective ?? row?.affective_level ?? row?.affective_domain,
      psychomotor: row?.psychomotor ?? row?.psychomotor_level ?? row?.psychomotor_domain,
      isCritical: typeof criticalRaw === 'string' ? isCritParsed : Boolean(row?.isCritical ?? row?.is_critical ?? criticalRaw),
      tags: Array.isArray(row?.tags) ? row.tags : [],
    }
  }

  const normalizeQuestionType = (q, prefix) => {
    const rawType = q?.type ?? q?.question_type ?? q?.questionType ?? q?.field_type ?? q?.fieldType
    const normalized = String(rawType ?? '').trim().toLowerCase()

    if (normalized.includes('mcq') || normalized.includes('multiple')) return 'MCQ'
    if (normalized.includes('true') || normalized.includes('false') || normalized.includes('tof')) return 'True or False'
    if (normalized.includes('fill')) return 'Fill in the Blanks'
    if (normalized.includes('numeric')) return 'Numeric'
    if (normalized.includes('calculation')) return 'Calculation'
    if (normalized.includes('observation')) return 'Observation'
    if (normalized.includes('desc') || normalized.includes('essay') || normalized.includes('long')) return 'Descriptive'

    return prefix === 'question' && q?.field_type ? String(q.field_type) : 'Descriptive'
  }

  const normalizeOptions = (options) => {
    if (Array.isArray(options)) {
      return options.map((option, optionIndex) => {
        if (option && typeof option === 'object') {
          const value = option.value ?? option.id ?? option.key ?? option.option ?? option.label ?? option.text
          const label = option.label ?? option.text ?? option.option ?? option.value ?? value
          return {
            value: String(value ?? optionIndex + 1),
            label: String(label ?? value ?? ''),
          }
        }
        return {
          value: String(option),
          label: String(option),
        }
      })
    }

    if (options && typeof options === 'object') {
      return Object.entries(options).map(([key, label]) => ({
        value: String(key),
        label: `${key}. ${String(label)}`,
      }))
    }

    return []
  }

  const normalizedActivityImages = images
    .map((img, index) => normalizeDoapImageEntry(img, index))
    .filter(Boolean)

  const mapQuestion = (q, index, prefix) => {
    const text =
      (typeof q === 'object' && q
        ? (q.text ?? q.question_text ?? q.question ?? q.prompt)
        : String(q ?? '')) || ''

    const criticalRaw = typeof q === 'object' && q
      ? (q.isCritical ?? q.is_critical ?? q.criticality ?? q.criticality_level ?? q.critical)
      : undefined
    const isCritParsed = typeof criticalRaw === 'string'
      ? ['critical', 'yes', 'true', '1'].includes(String(criticalRaw).trim().toLowerCase())
      : Boolean(criticalRaw)

    const imageTags = extractQuestionImageLabels(typeof q === 'object' && q ? { ...q, text } : { text })
    const referenceImages = prefix === 'question' && isImageActivity
      ? resolveQuestionReferenceImages(
        typeof q === 'object' && q ? { ...q, text, image_tags: imageTags } : { text, image_tags: imageTags },
        normalizedActivityImages,
      )
      : (Array.isArray(q?.referenceImages) ? q.referenceImages : (Array.isArray(q?.images) ? q.images : []))
        .map((img, ri) => normalizeDoapImageEntry(img, ri))
        .filter(Boolean)

    return {
      id: (typeof q === 'object' && q?.id) ? String(q.id) : `${prefix}-${index + 1}`,
      type: normalizeQuestionType(q, prefix),
      fieldType: q?.field_type ?? q?.fieldType,
      questionText: text,
      prompt: text,
      title: (typeof q === 'object' && q?.title) ? String(q.title) : '',
      marks: String((typeof q === 'object' && q?.marks != null) ? q.marks : (q?.mark ?? q?.max_mark ?? '1')),
      domain: (typeof q === 'object' && q?.domain) ? String(q.domain) : 'Cognitive',
      cognitive: q?.cognitive ?? q?.cognitive_level ?? q?.cognitive_domain,
      affective: q?.affective ?? q?.affective_level ?? q?.affective_domain,
      psychomotor: q?.psychomotor ?? q?.psychomotor_level ?? q?.psychomotor_domain,
      isCritical: typeof criticalRaw === 'string' ? isCritParsed : Boolean(q?.isCritical ?? q?.is_critical ?? criticalRaw),
      options: normalizeOptions(q?.options),
      correctAnswer: q?.answer_key
        ?? q?.answerKey
        ?? q?.correct_answer
        ?? q?.correctAnswer
        ?? q?.expected_answer
        ?? q?.expectedAnswer
        ?? q?.model_answer
        ?? q?.modelAnswer
        ?? q?.correct_response
        ?? q?.correctResponse
        ?? q?.answer
        ?? '',
      tags: Array.isArray(q?.tags) ? q.tags : (imageTags.length ? imageTags.map((label) => `Image${label}`) : []),
      image_tags: imageTags,
      imageTags,
      referenceImages,
      images: referenceImages,
    }
  }

  const mapActivityFormQuestion = (q, index) => {
    const mapped = mapQuestion(q, index, 'form')
    return {
      id: mapped.id,
      formType: mapped.fieldType ?? mapped.type ?? 'single',
      questionText: mapped.questionText,
      prompt: mapped.prompt,
      title: mapped.title,
      marks: mapped.marks,
      domain: mapped.domain,
      cognitive: mapped.cognitive,
      affective: mapped.affective,
      psychomotor: mapped.psychomotor,
      isCritical: mapped.isCritical,
      correctAnswer: mapped.correctAnswer,
      options: mapped.options,
      tags: mapped.tags,
      responses: [
        {
          key: `${mapped.id}-response`,
          label: 'Response',
        },
      ],
    }
  }

  // Image activities always use the question module so reference images render on the exam stage.
  const useChecklist = apiData.assign_checklist !== false
  const useForm = apiData.assign_form === true && !isImageActivity
  const useScaffolding = apiData.assign_questions !== false
  const useQuestions = isImageActivity
    ? true
    : (apiData.assign_questions !== false && !useForm)

  const checklistModules = useChecklist && rawChecklist.length
    ? rawChecklist.map((row, i) => mapChecklistRow(row, i))
    : []

  const modules = {
    referenceImages: normalizedActivityImages,
    checklist: checklistModules,
    questions: useQuestions ? rawQuestions.map((q, i) => mapQuestion(q, i, 'question')) : [],
    form: useForm ? rawQuestions.map((q, i) => mapActivityFormQuestion(q, i)) : [],
    scaffolding: useScaffolding ? rawScaffold.map((q, i) => mapQuestion(q, i, 'scaffold')) : [],
  }

  const assignContent = {
    question: modules.questions.length > 0,
    form: modules.form.length > 0,
    scaffolding: modules.scaffolding.length > 0,
    checklist: checklistModules.length > 0,
  }

  const examData = {
    assignContent,
    durationMinutes: apiData.duration_minutes ?? apiData.durationMinutes ?? null,
    proctoring: {
      mode: 'Online Proctoring',
      fullscreenRequired: false,
      autoSubmitOnTimeout: true,
    },
    modules,
  }

  return {
    ...base,
    id: base.activityId ?? base.id ?? apiData.doap_activity_id ?? apiData.activity_id,
    activityId: base.activityId ?? apiData.doap_activity_id ?? apiData.activity_id,
    title,
    type: activityType,
    marks: apiData.enable_marks === false ? 'nil' : base.marks,
    certifiable: apiData.is_certified ?? apiData.certifiable ?? apiData.is_certifiable ?? base.certifiable,
    examData,
    __loadedFromApi: true,
    attemptCount: base.attemptCount ?? null,
    studentName: base.studentName ?? null,
    studentRegisterId: base.studentRegisterId ?? null,
    yearLabel: base.yearLabel ?? null,
    sectionLabel: base.sectionLabel ?? null,
    learner: base.learner,
  }
}
