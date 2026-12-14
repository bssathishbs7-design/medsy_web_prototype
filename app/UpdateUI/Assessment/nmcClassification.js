const NMC_SECTION_LABELS = ['Direct', 'Reasoning', 'AETCOM', 'Application']

/** Section name used on the preview: NMC classification first, then question category. */
export function nmcSectionLabel(item = {}) {
  const meta = item?.metaTags || item?.meta_tags || {}
  const candidates = [
    ...(Array.isArray(item?.nmcClassifications) ? item.nmcClassifications : []),
    ...(Array.isArray(item?.nmc_classifications) ? item.nmc_classifications : []),
    item?.nmcClassification,
    item?.nmc_classification,
    ...(Array.isArray(meta.nmc_classification) ? meta.nmc_classification : [meta.nmc_classification]),
    item?.questionCategory,
    item?.category,
  ]
  for (const candidate of candidates) {
    const text = String(candidate ?? '').trim().toLowerCase()
    const match = text && NMC_SECTION_LABELS.find((label) => text.startsWith(label.toLowerCase()))
    if (match) return match
  }
  return ''
}

/** Preview section key. A custom section is kept. AETCOM is not renamed to Critical Thinking. */
export function nmcSectionKey(item = {}) {
  const assigned = String(item?.assessmentSectionKey || item?.previewSectionKey || item?.sectionKey || '').trim()
  const generic = !assigned || /^(saqs?|descriptive|saqs-nmc-.*|nmc-.*)$/i.test(assigned)
  if (!generic) return assigned
  const type = String(item?.type || item?.questionType || '')
  const isLong = /laq|long answer/i.test(type)
  const isShort = /saq|short answer|descriptive question/i.test(type)
  if (isLong || !isShort) return ''
  const label = nmcSectionLabel(item)
  if (!label) return ''
  const key = label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
  return `saqs-nmc-${key || 'direct'}`
}

/** Header text for an NMC section key. AETCOM stays AETCOM. */
export function nmcSectionTitleFromKey(sectionKey = '') {
  const raw = String(sectionKey)
    .replace(/^saqs-nmc-/i, '')
    .replace(/^nmc-/i, '')
    .replace(/-/g, ' ')
    .trim()
  if (!raw) return ''
  const lower = raw.toLowerCase()
  if (lower === 'aetcom') return 'AETCOM Questions'
  if (lower === 'direct' || lower === 'direct comprehension') return 'Direct Questions'
  if (lower === 'application') return 'Application Questions'
  if (lower === 'reasoning' || lower === 'reasoning skills') return 'Reasoning Questions'
  if (lower === 'critical thinking') return 'Critical Thinking Questions'
  const formatted = raw.split(' ').filter(Boolean).map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
  return /\bquestions?$/i.test(formatted) ? formatted : `${formatted} Questions`
}

/** Label for a question's NMC classification. Empty when the question has none. */
export function nmcClassificationLabel(item) {
  const meta = item?.metaTags || item?.meta_tags || {}
  const raw = [
    ...(Array.isArray(item?.nmcClassifications) ? item.nmcClassifications : []),
    ...(Array.isArray(item?.nmc_classifications) ? item.nmc_classifications : []),
    ...(Array.isArray(meta.nmc_classification) ? meta.nmc_classification : [meta.nmc_classification]),
    item?.nmcClassification,
    item?.nmc_classification,
  ]
  const values = []
  raw.forEach((value) => {
    if (typeof value !== 'string') return
    const text = value.trim()
    if (!text || values.some((existing) => existing.toLowerCase() === text.toLowerCase())) return
    values.push(text)
  })
  return values.length ? `NMC Classification: ${values.join(', ')}` : ''
}
