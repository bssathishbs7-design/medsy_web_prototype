// Copy of medsy_admin_frontend/src/pages/Assessment New/questionPaperPdf.js — keep in sync.
// Only the backend URL and auth token lookup differ.
import { url as BACKEND_URL } from "../../helper/apiurls/apiurls";
import { getStudentAuthToken } from "../../commonFunction/commonFunction";

export const isDescriptiveQuestionType = (type) => (
  type === 'Descriptive Question'
  || String(type ?? '').toLowerCase().includes('descriptive')
  || String(type ?? '').includes('SAQs')
  || String(type ?? '').includes('MEQs')
  || String(type ?? '').includes('LAQs')
)

const getQuestionTypeValue = (item) => (
  item?.type
  || item?.questionTypeLabel
  || item?.questionType
  || item?.answerType
  || ''
)

const isPdfDescriptiveQuestion = (item) => {
  const typeValue = getQuestionTypeValue(item)
  if (isDescriptiveQuestionType(typeValue)) return true
  const hasOptions = Array.isArray(item?.options) && item.options.some((option) => String(option?.text ?? option?.label ?? option?.content ?? '').trim())
  return !hasOptions && String(typeValue).toLowerCase() !== 'mcq'
}

export const stripHtml = (value) => String(value ?? '')
  .replace(/<br\s*\/?>/gi, ' ')
  .replace(/<\/(p|div|li|h[1-6]|tr)>/gi, ' ')
  .replace(/<[^>]*>/g, '')
  .replace(/&nbsp;/g, ' ')
  .replace(/\s+/g, ' ')
  .trim()

export const parseMarksValue = (value) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

export const getQuestionMarksTotal = (item) => {
  if (isPdfDescriptiveQuestion(item)) {
    const sections = Array.isArray(item?.descriptiveSections) ? item.descriptiveSections : []
    const sectionMarks = sections.reduce((total, section) => {
      const children = Array.isArray(section.children) ? section.children : []
      const childMarks = children.reduce((sum, child) => sum + parseMarksValue(child.marks), 0)
      const ownMarks = children.length ? 0 : parseMarksValue(section.marks)
      return total + ownMarks + childMarks
    }, 0)
    const totalMarks = (sections.length ? 0 : parseMarksValue(item?.marks)) + sectionMarks
    return totalMarks || (stripHtml(item?.questionText) ? 2 : 0)
  }

  if (!isPdfDescriptiveQuestion(item) && !parseMarksValue(item?.marks)) return 1
  return parseMarksValue(item?.marks)
}

// General instructions printed when an assessment has none saved (same as the offline default).
const PDF_DEFAULT_INSTRUCTIONS_HTML = '<p><strong>GENERAL INSTRUCTIONS</strong></p><ul>'
  + '<li>Attend all the questions.</li>'
  + '<li>Draw labelled diagrams, wherever appropriate.</li>'
  + '<li>MCQs - Single response type, choose the appropriate answer.</li></ul>'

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
  || 'question-paper'

const formatPdfYearLabel = (value) => {
  const yearMap = {
    'Year 1': 'First Year',
    'Year 2': 'Second Year',
    'Year 3': 'Third Year',
    'Year 4': 'Fourth Year',
  }
  return yearMap[String(value ?? '').trim()] || value || '[Year]'
}

const readStoredPdfString = (key) => {
  if (typeof window === 'undefined') return ''

  try {
    const parsed = JSON.parse(window.localStorage.getItem(key) || '""')
    return typeof parsed === 'string' ? parsed.trim() : ''
  } catch {
    return String(window.localStorage.getItem(key) || '').replace(/^"|"$/g, '').trim()
  }
}

const readStorageJson = (key, fallback = null) => {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

const getAssessmentStorageSuffix = (setup = {}) => {
  if (setup?.assessmentId) return String(setup.assessmentId)
  if (setup?.id) return String(setup.id)
  const signature = [
    setup?.collegeName,
    setup?.assessmentName,
    setup?.academicYear,
    setup?.examCategory,
    setup?.course,
    setup?.year,
  ].filter(Boolean).join('|')
  return signature ? signature.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : 'draft'
}

const PDF_MARKS_GAP = 12
// Font sizes / spacing follow the reference question paper (Times, 13pt text, 17pt leading).
const PDF_BODY_FONT_SIZE = 12
const PDF_BODY_LINE_HEIGHT = 15
const PDF_MARKS_FONT_SIZE = 10
// Plain left-aligned text, as in the reference question paper.
const PDF_LEFT_ALIGNED = true
// Short MCQ options sit in two columns; if any option is long, all are listed one per line.
const PDF_ONE_OPTION_PER_LINE = false
// Exact glyph widths (1/1000 em) of the standard PDF fonts Times-Roman / Times-Bold / Times-Italic
// for printable ASCII (space .. ~). The PDF viewer draws with these metrics, so measuring with them
// makes justified lines end exactly on the right edge.
const PDF_TIMES_FIRST_CHAR = 32
const PDF_TIMES_WIDTHS = {
  F1: [250,333,408,500,500,833,778,333,333,333,500,564,250,333,250,278,500,500,500,500,500,500,500,500,500,500,278,278,564,564,564,444,921,722,667,667,722,611,556,722,722,333,389,722,611,889,722,722,556,722,667,556,611,722,722,944,722,722,611,333,278,333,469,500,333,444,500,444,500,444,333,500,500,278,278,500,278,778,500,500,500,500,333,389,278,500,500,722,500,500,444,480,200,480,541],
  F2: [250,333,555,500,500,1000,833,333,333,333,500,570,250,333,250,278,500,500,500,500,500,500,500,500,500,500,333,333,570,570,570,500,930,722,667,722,722,667,611,778,778,389,500,778,667,944,722,778,611,778,722,556,667,722,722,1000,722,722,667,333,278,333,581,500,333,500,556,444,556,444,333,500,556,278,333,556,278,833,556,500,556,556,444,389,333,556,500,722,500,500,444,394,220,394,520],
  F3: [250,333,420,500,500,833,778,333,333,333,500,675,250,333,250,278,500,500,500,500,500,500,500,500,500,500,333,333,675,675,675,500,920,611,611,667,722,611,611,722,722,333,444,667,556,833,667,722,611,722,611,500,556,722,611,833,611,556,556,389,278,389,422,500,333,500,500,444,500,444,278,500,500,278,278,444,278,722,500,500,500,500,389,389,278,500,444,667,444,444,389,400,275,400,541],
}
const getPdfTextWidth = (value, size = 11, font = 'F1') => {
  const widths = PDF_TIMES_WIDTHS[font] || PDF_TIMES_WIDTHS.F1
  const text = normalizePdfText(value)
  let total = 0
  for (let index = 0; index < text.length; index += 1) {
    total += widths[text.charCodeAt(index) - PDF_TIMES_FIRST_CHAR] ?? 500
  }
  return (total * size) / 1000
}

const wrapPdfTextToWidth = (value, maxWidth, size = PDF_BODY_FONT_SIZE, font = 'F1') => {
  const words = normalizePdfText(value).split(' ').filter(Boolean)
  const lines = []
  let currentWords = []
  const measure = (items) => getPdfTextWidth(items.join(' '), size, font)

  words.forEach((word) => {
    const candidate = [...currentWords, word]
    if (!currentWords.length || measure(candidate) <= maxWidth) {
      currentWords = candidate
      return
    }
    lines.push(currentWords.join(' '))
    currentWords = [word]
  })

  if (currentWords.length) lines.push(currentWords.join(' '))
  return lines.length ? lines : ['-']
}

// Width of the marks column for the paper being built (widest marks label). Every question's
// text stops at the same edge and every marks label starts at the same x.
let pdfMarksColumnWidth = 0
// Marks sit flush against the right page margin.
const PDF_MARKS_RIGHT_INSET = 0
const getPdfMarksReserve = (marksLabel = '') => (
  (pdfMarksColumnWidth || (marksLabel ? getPdfTextWidth(marksLabel, PDF_MARKS_FONT_SIZE, 'F1') : 0)) + PDF_MARKS_GAP + PDF_MARKS_RIGHT_INSET
)
const wrapPdfTextWithMarksOnFirstLine = (value, maxWidth, size = PDF_BODY_FONT_SIZE, font = 'F1', marksLabel = '') => {
  if (!marksLabel && pdfMarksColumnWidth) return wrapPdfTextToWidth(value, maxWidth - getPdfMarksReserve(), size, font)
  if (!marksLabel) return wrapPdfTextToWidth(value, maxWidth, size, font)

  const words = normalizePdfText(value).split(' ').filter(Boolean)
  if (!words.length) return ['-']
  // Keep the complete paragraph inside the left edge of the marks column.
  // This prevents continuation lines from extending underneath the marks,
  // even though the label itself is drawn only on the first line.
  const safeTextWidth = maxWidth - getPdfMarksReserve(marksLabel)

  const lines = []
  let currentWords = []
  let currentWidth = safeTextWidth
  words.forEach((word) => {
    const candidate = [...currentWords, word]
    if (!currentWords.length || getPdfTextWidth(candidate.join(' '), size, font) <= currentWidth) {
      currentWords = candidate
      return
    }
    lines.push(currentWords.join(' '))
    currentWords = [word]
    currentWidth = safeTextWidth
  })
  if (currentWords.length) lines.push(currentWords.join(' '))
  return lines
}

export const getPdfQuestionTopic = (item) => {
  if (Array.isArray(item?.topics) && item.topics.length) {
    const list = item.topics
      .map((t) => {
        if (typeof t === 'string') return t.trim()
        if (typeof t === 'object' && t) return String(t.name || t.topic || t.cleanName || t.clean_name || '').trim()
        return ''
      })
      .filter(Boolean)
    if (list.length) return list.join(', ')
  }
  if (typeof item?.topic === 'string' && item.topic.trim()) return item.topic.trim()
  if (typeof item?.topic === 'object' && item?.topic) {
    const name = item.topic.name || item.topic.topic || item.topic.cleanName || ''
    if (name) return String(name).trim()
  }
  if (typeof item?.topicName === 'string' && item.topicName.trim()) return item.topicName.trim()
  if (typeof item?.topic_name === 'string' && item.topic_name.trim()) return item.topic_name.trim()
  if (typeof item?.selectedTopic === 'string' && item.selectedTopic.trim()) return item.selectedTopic.trim()
  return ''
}

/** NMC Classification line for one question. Empty when the question has none. */
export const getPdfNmcClassification = (item) => {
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

export const formatNmcSectionTitle = (value = '') => {
  const raw = String(value ?? '')
    .replace(/^saqs-nmc-/i, '')
    .replace(/^nmc-/i, '')
    .replace(/^custom-section-/i, '')
    .replace(/^custom-/i, '')
    .replace(/-/g, ' ')
    .trim()
  if (!raw) return 'Questions'

  const lower = raw.toLowerCase()
  if (lower === 'direct' || lower === 'direct comprehension') return 'Direct Questions'
  if (lower === 'application') return 'Application Questions'
  if (lower === 'reasoning' || lower === 'reasoning skills') return 'Reasoning Questions'
  if (lower === 'critical thinking') return 'Critical Thinking Questions'
  if (lower === 'aetcom') return 'AETCOM Questions'

  const formatted = raw
    .split(' ')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
  return /\bquestions?$/i.test(formatted) ? formatted : `${formatted} Questions`
}

const NMC_SECTION_LABELS = ['Direct', 'Reasoning', 'AETCOM', 'Application']

const pdfNmcSectionLabel = (item = {}) => {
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

export const getNmcQuestionKey = (item) => {
  const assignedKey = String(item?.assessmentSectionKey || item?.previewSectionKey || item?.sectionKey || '').trim()
  const genericKey = !assignedKey || /^(saqs?|descriptive|saqs-nmc-.*|nmc-.*)$/i.test(assignedKey)
  const sectionLabel = genericKey ? pdfNmcSectionLabel(item) : ''
  if (sectionLabel) {
    const sectionKey = sectionLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    return `saqs-nmc-${sectionKey || 'direct'}`
  }
  if (!genericKey) return assignedKey

  const categoryLabel = String(
    item?.topicName
    || getPdfQuestionTopic(item)
    || (typeof item?.topic === 'string' ? item.topic : '')
    || ''
  ).trim() || 'Direct'

  const categoryKey = categoryLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
  return `saqs-nmc-${categoryKey || 'direct'}`
}

export const isNmcAssessment = (assessment, questions = []) => {
  if (assessment?.isNmcSectionMode) return true
  if (assessment?.setup?.isNmcSectionMode) return true
  if (Array.isArray(assessment?.setup?.sectionOrder) && assessment.setup.sectionOrder.some((k) => String(k).startsWith('saqs-nmc-') || String(k).startsWith('nmc-'))) {
    return true
  }
  if (Array.isArray(assessment?.sectionOrder) && assessment.sectionOrder.some((k) => String(k).startsWith('saqs-nmc-') || String(k).startsWith('nmc-'))) {
    return true
  }
  return questions.some((q) => {
    const key = String(q?.previewSectionKey || q?.assessmentSectionKey || q?.sectionKey || '')
    return key.startsWith('saqs-nmc-') || key.startsWith('nmc-')
  })
}

const isPdfLaqQuestion = (item) => /laqs?|long answer/i.test(String(getQuestionTypeValue(item)))

const getPdfSectionKey = (item, isNmcMode = false) => {
  if (!isPdfDescriptiveQuestion(item)) return 'MCQ'
  if (isPdfLaqQuestion(item)) {
    // LAQs get their own "Long Answer Questions" heading unless the user placed them in a custom section.
    const assignedKey = String(item?.assessmentSectionKey || item?.previewSectionKey || item?.sectionKey || '').trim()
    const isGenericKey = !assignedKey || /^(saqs?|laqs?|descriptive|saqs-nmc-.*)$/i.test(assignedKey)
    return isNmcMode && !isGenericKey ? assignedKey : 'LAQs'
  }
  if (isNmcMode) {
    return getNmcQuestionKey(item)
  }
  return 'SAQs'
}

const getPdfSectionTitle = (key, sectionTitles = {}) => {
  if (sectionTitles && typeof sectionTitles === 'object') {
    if (sectionTitles[key] && String(sectionTitles[key]).trim() && sectionTitles[key] !== 'New Section') {
      return String(sectionTitles[key]).trim()
    }

    const lowerKey = String(key).toLowerCase()
    const cleanKey = lowerKey.replace(/^saqs-nmc-|^nmc-|^custom-section-|^custom-/, '')

    for (const [titleKey, titleVal] of Object.entries(sectionTitles)) {
      if (!titleVal || !String(titleVal).trim() || titleVal === 'New Section') continue
      const lowerTitleKey = String(titleKey).toLowerCase()
      const cleanTitleKey = lowerTitleKey.replace(/^saqs-nmc-|^nmc-|^custom-section-|^custom-/, '')
      if (lowerTitleKey === lowerKey || cleanTitleKey === cleanKey) {
        return String(titleVal).trim()
      }
    }
  }

  const normalizedKey = String(key).toLowerCase()
  if (normalizedKey === 'mcq') return 'Multiple Choice Question'
  if (normalizedKey === 'saqs' || normalizedKey === 'saq') return 'Short Answer Questions'
  if (normalizedKey === 'meqs' || normalizedKey === 'meq') return 'Essay Questions'
  if (normalizedKey === 'laqs' || normalizedKey === 'laq') return 'Long Answer Questions'

  return formatNmcSectionTitle(key)
}

const PDF_ROMAN_NUMERALS = ['I.', 'II.', 'III.', 'IV.', 'V.', 'VI.', 'VII.', 'VIII.', 'IX.', 'X.']

// Same numbering as the question bank: sub-questions a., b., c. and their inner parts i., ii., iii.
// Sub-questions use lower-case Roman numerals (i. ii. iii.); parts inside them use letters (a. b.).
const PDF_LOWER_ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x', 'xi', 'xii', 'xiii', 'xiv', 'xv']
const getPdfSubQuestionLabel = (index) => `${PDF_LOWER_ROMAN[index] || index + 1}.`
// Descriptive questions saved as one paragraph ("Stem. (a) ... (b) ...") are split so each part
// prints on its own line like a real sub-question. Needs (a), (b)... in order, at least two.
const splitInlinePdfSubQuestions = (text = '') => {
  const value = String(text ?? '')
  const sequence = []
  for (const match of value.matchAll(/\(([a-z])\)\s+/gi)) {
    if (match[1].toLowerCase() === String.fromCharCode(97 + sequence.length)) sequence.push(match)
  }
  const stem = sequence.length ? value.slice(0, sequence[0].index).trim() : ''
  if (sequence.length < 2 || !stem) return { stem: value, parts: [] }
  return {
    stem,
    parts: sequence.map((match, index) => ({
      label: getPdfSubQuestionLabel(index),
      text: value
        .slice(match.index + match[0].length, index + 1 < sequence.length ? sequence[index + 1].index : undefined)
        .trim(),
    })).filter((part) => part.text),
  }
}

const getPdfInnerQuestionLabel = (index) => `${String.fromCharCode(97 + index)}.`

const extractImageUrlsFromHtml = (html) => {
  if (!html || typeof html !== 'string') return []
  const matches = []
  const regex = /<img[^>]+src=["']([^"']+)["']/gi
  let match
  while ((match = regex.exec(html)) !== null) {
    if (match[1] && typeof match[1] === 'string' && match[1].trim()) {
      matches.push(match[1].trim())
    }
  }
  return matches
}

const asImageList = (source) => {
  if (!source) return []
  if (Array.isArray(source)) return source.flatMap(asImageList)
  if (typeof source === 'string') {
    const trimmed = source.trim()
    if (!trimmed) return []
    if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
      try {
        const parsed = JSON.parse(trimmed)
        if (Array.isArray(parsed)) return parsed.flatMap(asImageList)
      } catch {}
    }
    if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
      try {
        const parsed = JSON.parse(trimmed)
        if (parsed) return [parsed]
      } catch {}
    }
    return [trimmed]
  }
  if (typeof source === 'object') return [source]
  return []
}

const resolveImageUrl = (url) => {
  if (!url || typeof url !== 'string') return ''
  const trimmed = url.trim().replace(/^"|"$/g, '')
  if (!trimmed) return ''

  if (/^(data:|blob:)/i.test(trimmed)) return trimmed
  if (trimmed.startsWith('//')) {
    const proto = (typeof window !== 'undefined' && window.location?.protocol) ? window.location.protocol : 'https:'
    return `${proto}${trimmed}`
  }
  if (/^https?:\/\//i.test(trimmed)) return trimmed

  const base = BACKEND_URL
    || (typeof window !== 'undefined' ? window.location.origin : '')
  if (base) {
    const cleanBase = base.replace(/\/+$/, '')
    const cleanPath = trimmed.replace(/^\/+/, '')
    return `${cleanBase}/${cleanPath}`
  }
  return trimmed
}

const getPdfImageSource = (image) => {
  if (!image) return ''
  if (typeof image === 'string') {
    const trimmed = image.trim().replace(/^"|"$/g, '')
    if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
      try {
        const parsed = JSON.parse(trimmed)
        if (Array.isArray(parsed) && parsed.length) return getPdfImageSource(parsed[0])
      } catch {}
    }
    if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
      try {
        const parsed = JSON.parse(trimmed)
        if (parsed) return getPdfImageSource(parsed)
      } catch {}
    }
    return resolveImageUrl(trimmed)
  }

  const base64 = image.base64 && !String(image.base64).startsWith('data:')
    ? `data:image/jpeg;base64,${image.base64}`
    : image.base64

  const rawUrl = image.url
    || image.src
    || image.dataUrl
    || image.dataURL
    || image.preview
    || image.previewUrl
    || image.imageUrl
    || image.image_url
    || image.fileUrl
    || image.file_url
    || image.path
    || image.link
    || image.uri
    || image.location
    || image.s3Url
    || image.hostedUrl
    || base64
    || ''

  return resolveImageUrl(rawUrl)
}

const getPdfQuestionImages = (question) => {
  if (!question) return []

  const directSources = [
    question?.images,
    question?.questionImages,
    question?.question_images,
    question?.image_urls,
    question?.image_url,
    question?.imageUrl,
    question?.questionImageUrl,
    question?.question_image_url,
    question?.image,
    question?.questionImage,
    question?.question_image,
    question?.imagePreview,
    question?.questionImagePreview,
    question?.thumbnail,
    question?.attachments,
    question?.media,
    question?.fileUrl,
    question?.file_url,
    question?.metaTags?.question_images,
    question?.metaTags?.questionImages,
    question?.metaTags?.images,
    question?.metaTags?.image_urls,
    question?.metaTags?.image_url,
    question?.meta?.question_images,
    question?.meta?.questionImages,
    question?.meta?.images,
    question?.meta?.image_urls,
    question?.meta?.image_url,
    question?.uiSnapshot?.images,
    question?.uiSnapshot?.questionImages,
    question?.uiSnapshot?.image_urls,
    question?.uiSnapshot?.image_url,
  ]

  const descriptiveSources = []
  if (Array.isArray(question?.descriptiveSections)) {
    question.descriptiveSections.forEach((section) => {
      descriptiveSources.push(
        section?.images,
        section?.questionImages,
        section?.question_images,
        section?.image_urls,
        section?.image_url,
        section?.imageUrl,
        section?.image,
        section?.attachments,
        section?.media,
      )
      if (Array.isArray(section?.children)) {
        section.children.forEach((child) => {
          descriptiveSources.push(
            child?.images,
            child?.questionImages,
            child?.question_images,
            child?.image_urls,
            child?.image_url,
            child?.imageUrl,
            child?.image,
            child?.attachments,
            child?.media,
          )
        })
      }
    })
  }

  const optionSources = []
  if (Array.isArray(question?.options)) {
    question.options.forEach((option) => {
      optionSources.push(
        option?.images,
        option?.optionImages,
        option?.image_urls,
        option?.image_url,
        option?.imageUrl,
        option?.image,
        option?.attachments,
        option?.media,
        option?.src,
        option?.url && String(option.url).startsWith('data:image') ? option.url : null,
      )
    })
  }

  const htmlSources = [
    ...extractImageUrlsFromHtml(question?.questionText),
    ...extractImageUrlsFromHtml(question?.question),
    ...extractImageUrlsFromHtml(question?.title),
    ...extractImageUrlsFromHtml(question?.text),
  ]
  if (Array.isArray(question?.descriptiveSections)) {
    question.descriptiveSections.forEach((section) => {
      htmlSources.push(...extractImageUrlsFromHtml(section?.questionText))
      if (Array.isArray(section?.children)) {
        section.children.forEach((child) => {
          htmlSources.push(...extractImageUrlsFromHtml(child?.questionText))
        })
      }
    })
  }
  if (Array.isArray(question?.options)) {
    question.options.forEach((option) => {
      htmlSources.push(...extractImageUrlsFromHtml(option?.text || option?.label || option?.content || option?.optionText))
    })
  }

  const allRawItems = [
    ...directSources.flatMap(asImageList),
    ...descriptiveSources.flatMap(asImageList),
    ...optionSources.flatMap(asImageList),
    ...htmlSources,
  ]

  const seen = new Set()
  const uniqueImages = []

  allRawItems.forEach((item) => {
    const src = getPdfImageSource(item)
    if (src && !seen.has(src)) {
      seen.add(src)
      uniqueImages.push(item)
    }
  })

  return uniqueImages
}

const readAuthToken = () => {
  try {
    return getStudentAuthToken()
  } catch {
    return ""
  }
}

const toDataUrlViaFileReader = (blob) => new Promise((resolve) => {
  const reader = new FileReader()
  reader.onloadend = () => resolve(reader.result)
  reader.onerror = () => resolve(null)
  reader.readAsDataURL(blob)
})

const fetchWithTimeout = (url, options = {}, timeoutMs = 8000) => {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null
  const timeoutId = controller ? setTimeout(() => controller.abort(), timeoutMs) : null
  return fetch(url, { ...options, signal: controller?.signal })
    .finally(() => {
      if (timeoutId) clearTimeout(timeoutId)
    })
}

const loadPdfImage = async (imageUrl) => {
  if (!imageUrl || typeof imageUrl !== 'string') return null
  const cleanUrl = imageUrl.trim().replace(/^"|"$/g, '')
  if (!cleanUrl) return null

  let resolvedSource = cleanUrl

  if (/^https?:\/\//i.test(cleanUrl)) {
    try {
      const isBackendUrl = (() => {
        const backend = BACKEND_URL || ''
        return backend && cleanUrl.startsWith(backend)
      })()

      const token = isBackendUrl ? readAuthToken() : null
      const headers = token ? { Authorization: token } : {}

      let fetchUrl = cleanUrl
      try {
        const parsed = new URL(cleanUrl)
        if (!parsed.searchParams.has('_pdf')) {
          parsed.searchParams.set('_pdf', '1')
        }
        fetchUrl = parsed.toString()
      } catch {
        fetchUrl = cleanUrl.includes('?') ? `${cleanUrl}&_pdf=1` : `${cleanUrl}?_pdf=1`
      }

      const res = await fetchWithTimeout(fetchUrl, {
        mode: 'cors',
        headers,
      }, 7000)

      if (res.ok) {
        const blob = await res.blob()
        const dataUrl = await toDataUrlViaFileReader(blob)
        if (dataUrl) {
          resolvedSource = dataUrl
        }
      }
    } catch {
      // Fallback to Image element
    }
  }

  return new Promise((resolve) => {
    const timeout = setTimeout(() => resolve(null), 8000)
    const image = new Image()

    if (/^https?:\/\//i.test(resolvedSource)) {
      image.crossOrigin = 'anonymous'
      if (!resolvedSource.includes('_pdf=1') && !resolvedSource.includes('_cors=')) {
        resolvedSource = resolvedSource.includes('?')
          ? `${resolvedSource}&_cors=${Date.now()}`
          : `${resolvedSource}?_cors=${Date.now()}`
      }
    }

    image.onload = () => {
      clearTimeout(timeout)
      try {
        const canvas = document.createElement('canvas')
        const maxSize = 240
        const naturalW = image.naturalWidth || image.width || 180
        const naturalH = image.naturalHeight || image.height || 180
        const scale = Math.min(maxSize / naturalW, maxSize / naturalH, 1)
        canvas.width = Math.max(1, Math.round(naturalW * scale))
        canvas.height = Math.max(1, Math.round(naturalH * scale))
        const context = canvas.getContext('2d')

        if (!context) {
          resolve(null)
          return
        }

        context.fillStyle = '#ffffff'
        context.fillRect(0, 0, canvas.width, canvas.height)
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.92)
        const base64 = jpegDataUrl.split(',')[1]
        if (!base64) {
          resolve(null)
          return
        }
        resolve({
          data: atob(base64),
          width: canvas.width,
          height: canvas.height,
        })
      } catch {
        resolve(null)
      }
    }

    image.onerror = () => {
      clearTimeout(timeout)
      resolve(null)
    }

    image.src = resolvedSource
  })
}

export const getPublishedQuestionRows = (assessment) => {
  if (Array.isArray(assessment?.selectedQuestions) && assessment.selectedQuestions.length) return assessment.selectedQuestions
  if (Array.isArray(assessment?.setup?.selectedQuestions) && assessment.setup.selectedQuestions.length) return assessment.setup.selectedQuestions
  if (Array.isArray(assessment?.questionRows) && assessment.questionRows.length) return assessment.questionRows
  if (Array.isArray(assessment?.questions) && assessment.questions.length) return assessment.questions
  if (Array.isArray(assessment?.setup?.questions) && assessment.setup.questions.length) return assessment.setup.questions
  return []
}

const getPdfQuestionText = (item) => (
  stripHtml(item?.questionText)
  || item?.title
  || item?.question
  || 'Untitled question'
)

const getPdfOptionText = (option) => stripHtml(option?.text ?? option?.label ?? option?.content ?? option?.optionText ?? option)

const getPdfMarksSummary = (questions) => {
  const mcqMarks = questions
    .filter((item) => !isPdfDescriptiveQuestion(item))
    .reduce((total, item) => total + getQuestionMarksTotal(item), 0)
  const descriptiveMarks = questions
    .filter((item) => isPdfDescriptiveQuestion(item))
    .reduce((total, item) => total + getQuestionMarksTotal(item), 0)
  return {
    mcqMarks,
    descriptiveMarks,
    totalMarks: mcqMarks + descriptiveMarks,
  }
}

export const buildQuestionPaperPdf = async (assessment, options = {}) => {
  const questions = getPublishedQuestionRows(assessment)
  const setup = assessment?.setup ?? {}
  const storageSuffix = getAssessmentStorageSuffix(setup.assessmentId ? setup : (assessment?.setup ?? assessment))
  const storedTitles = readStorageJson(`vx-create-assessment-section-titles:${storageSuffix}`, {})
  const storedOrder = readStorageJson(`vx-create-assessment-section-order:${storageSuffix}`, [])

  const isNmcMode = typeof options?.isNmcSectionMode === 'boolean'
    ? options.isNmcSectionMode
    : isNmcAssessment(assessment, questions)
  const sectionTitles = {
    ...(storedTitles && typeof storedTitles === 'object' ? storedTitles : {}),
    ...(setup.sectionTitles || {}),
    ...(assessment?.sectionTitles || {}),
    ...(options?.sectionTitles || {}),
  }
  const customOrder = [
    ...(Array.isArray(options?.sectionOrder) ? options.sectionOrder : []),
    ...(Array.isArray(setup?.sectionOrder) ? setup.sectionOrder : []),
    ...(Array.isArray(assessment?.sectionOrder) ? assessment.sectionOrder : []),
    ...(Array.isArray(storedOrder) ? storedOrder : []),
  ]
  const logoSource = setup.logoPreview
    || setup.collegeLogoPreview
    || setup.collegeLogo
    || setup.logo
    || assessment?.logoPreview
    || assessment?.collegeLogoPreview
    || assessment?.collegeLogo
    || readStoredPdfString('collegeLogoPreview')
    || readStoredPdfString('collegeLogo')
  const logoImage = await loadPdfImage(logoSource)
  const questionImages = await Promise.all(questions.map(async (question) => {
    const images = getPdfQuestionImages(question)
    const loadedImages = await Promise.all(images.map((image) => loadPdfImage(getPdfImageSource(image))))
    return loadedImages.filter(Boolean).slice(0, 4)
  }))
  const questionImageMap = new Map()
  questions.forEach((question, index) => {
    const images = questionImages[index] || []
    questionImageMap.set(question, images)
    if (question?.id) questionImageMap.set(String(question.id), images)
    if (question?._id) questionImageMap.set(String(question._id), images)
    if (question?.questionId) questionImageMap.set(String(question.questionId), images)
  })

  const getImagesForQuestion = (item) => (
    questionImageMap.get(item)
    || (item?.id ? questionImageMap.get(String(item.id)) : null)
    || (item?._id ? questionImageMap.get(String(item._id)) : null)
    || (item?.questionId ? questionImageMap.get(String(item.questionId)) : null)
    || []
  )
  const marksSummary = getPdfMarksSummary(questions)
  const pageWidth = 595.28
  const pageHeight = 841.89
  const margin = 54
  const bottomMargin = 58
  const contentWidth = pageWidth - (margin * 2)
  const pages = []
  const pdfImages = []
  let commands = []
  let y = pageHeight - margin
  let runningHeaderTitle = ''

  const approximateTextWidth = (text, size, font = 'F1') => getPdfTextWidth(text, size, font)
  // Keep MCQ and SAQ layout values independent. They may look similar, but
  // changing one section's width must not change the other section.
  const mcqLayout = {
    numberX: margin,
    textX: margin + 22,
    textRight: pageWidth - margin,
  }
  mcqLayout.textWidth = mcqLayout.textRight - mcqLayout.textX
  const saqLayout = {
    // SAQ uses the same left padding as MCQ while remaining independently
    // configurable for future SAQ-specific width changes.
    numberX: margin,
    textX: margin + 22,
    textRight: pageWidth - margin,
  }
  saqLayout.textWidth = saqLayout.textRight - saqLayout.textX

  const optionsX = mcqLayout.textX
  const optionsRight = pageWidth - margin
  const optionsGap = 20
  // Two option columns, the second starting halfway across the text area (as in the reference).
  const rightOptionsX = optionsX + ((optionsRight - optionsX) / 2)
  // One option per line when any option would wrap inside a half-width column.
  const singleOptionWidth = optionsRight - optionsX
  // Sub-questions: "i." / "ii." right-aligned at subLabelRight, text from subTextX.
  // Parts inside a sub-question ("a." / "b.") sit one level deeper.
  const subLabelRight = saqLayout.textX + 13
  const subTextX = saqLayout.textX + 19
  const innerLabelRight = subTextX + 13
  const innerTextX = subTextX + 19
  const addLabelledParagraph = ({ label, text, labelRight, textX, marksLabel = '' }) => {
    ensureSpace(PDF_BODY_LINE_HEIGHT + 6)
    addRightText({ text: label, x: labelRight, y, size: PDF_BODY_FONT_SIZE, font: 'F1' })
    addWrappedText({
      text,
      x: textX,
      maxWidth: saqLayout.textRight - textX,
      size: PDF_BODY_FONT_SIZE,
      lineHeight: PDF_BODY_LINE_HEIGHT,
      marksLabel,
    })
  }
  const SINGLE_OPTION_LABEL_WIDTH = 19
  const optionsFitTwoColumns = (options = []) => options.every((option, optionIndex) => (
    wrapPdfTextToWidth(
      `${String.fromCharCode(65 + optionIndex)}. ${option}`,
      optionIndex % 2 === 0 ? (rightOptionsX - optionsX - 20) : (optionsRight - rightOptionsX),
      PDF_BODY_FONT_SIZE,
    ).length === 1
  ))
  const leftOptionWidth = rightOptionsX - optionsX - optionsGap
  const rightOptionWidth = optionsRight - rightOptionsX
  const addCommand = (command) => commands.push(command)
  const addText = ({ text, x, y: textY, size = 12, font = 'F1' }) => {
    addCommand(`BT /${font} ${size} Tf ${x.toFixed(2)} ${textY.toFixed(2)} Td (${escapePdfText(text)}) Tj ET`)
  }
  const addJustifiedTextLine = ({
    text,
    x,
    y: textY,
    rightX,
    size = 11,
    font = 'F1',
    justify = true,
  }) => {
    const words = normalizePdfText(text).split(' ').filter(Boolean)

    // Reference layout: plain left-aligned text, no justification.
    if (!justify || words.length < 2 || PDF_LEFT_ALIGNED) {
      addText({
        text,
        x,
        y: textY,
        size,
        font,
      })
      return
    }

    const normalWidth = approximateTextWidth(text, size, font)
    const availableWidth = Math.max(0, rightX - x)
    const gaps = words.length - 1
    const wordSpacing = Math.max(0, (availableWidth - normalWidth) / gaps / size)
    // Round down so PDF rounding can never push the line past rightX.
    const safeWordSpacing = Math.floor(wordSpacing * 1000) / 1000

    addCommand(
      `BT /${font} ${size} Tf ${safeWordSpacing.toFixed(3)} Tw ${x.toFixed(2)} ${textY.toFixed(2)} Td (${escapePdfText(text)}) Tj 0 Tw ET`,
    )
  }
  const addCenteredText = ({ text, y: textY, size = 12, font = 'F1' }) => {
    addText({ text, x: (pageWidth - approximateTextWidth(text, size, font)) / 2, y: textY, size, font })
  }
  const addCenteredTextInBox = ({ text, centerX, y: textY, size = 12, font = 'F1' }) => {
    addText({ text, x: centerX - (approximateTextWidth(text, size, font) / 2), y: textY, size, font })
  }
  const addRightText = ({ text, x, y: textY, size = 12, font = 'F1' }) => {
    addText({ text, x: x - approximateTextWidth(text, size, font), y: textY, size, font })
  }
  const addLine = (x1, y1, x2, y2) => addCommand(`0.4 w 0 0 0 RG ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`)
  const addRect = (x, rectY, width, height) => addCommand(`0 0 0 RG ${x.toFixed(2)} ${rectY.toFixed(2)} ${width.toFixed(2)} ${height.toFixed(2)} re S`)
  const getImageDrawSize = (image, maxWidth, maxHeight) => {
    const scale = Math.min(maxWidth / image.width, maxHeight / image.height, 1)
    return {
      width: image.width * scale,
      height: image.height * scale,
    }
  }
  const addPdfImage = ({ image, x, maxWidth, maxHeight }) => {
    const size = getImageDrawSize(image, maxWidth, maxHeight)
    ensureSpace(size.height + 8)
    const name = `Im${pdfImages.length + 1}`
    pdfImages.push({ ...image, name })
    addCommand(`q ${size.width.toFixed(2)} 0 0 ${size.height.toFixed(2)} ${x.toFixed(2)} ${(y - size.height).toFixed(2)} cm /${name} Do Q`)
    y -= size.height + 8
  }
  const finishPage = () => {
    pages.push(commands.join('\n'))
    commands = []
    y = pageHeight - margin
  }
  const ensureSpace = (height) => {
    if (y - height > bottomMargin) return
    finishPage()
    // Continuation pages: italic title and a rule, as in the reference paper.
    const runningTitle = wrapPdfTextToWidth(runningHeaderTitle, contentWidth, 10, 'F3')[0] || ''
    addText({ text: runningTitle, x: margin, y, size: 10, font: 'F3' })
    y -= 12
    addLine(margin, y, pageWidth - margin, y)
    y -= 24
  }
  const addQuestionImages = (item) => {
    const images = getImagesForQuestion(item)
    if (!images.length) return

    y -= 2
    const imageGap = 8
    const columns = images.length
    const availableWidth = contentWidth - 64
    const imageBoxWidth = Math.max(72, (availableWidth - (imageGap * (columns - 1))) / columns)
    const imageMaxHeight = columns === 1 ? 140 : Math.min(112, imageBoxWidth * 0.75)
    const imageSizes = images.map((image) => getImageDrawSize(image, imageBoxWidth, imageMaxHeight))
    const rowHeight = Math.max(...imageSizes.map((size) => size.height), 0)
    ensureSpace(rowHeight + 10)
    images.forEach((image, index) => {
      const size = imageSizes[index]
      const columnX = mcqLayout.textX + (index * (imageBoxWidth + imageGap))
      const imageX = columnX + ((imageBoxWidth - size.width) / 2)
      const imageY = y - rowHeight + ((rowHeight - size.height) / 2)
      const name = `Im${pdfImages.length + 1}`
      pdfImages.push({ ...image, name })
      addCommand(`q ${size.width.toFixed(2)} 0 0 ${size.height.toFixed(2)} ${imageX.toFixed(2)} ${imageY.toFixed(2)} cm /${name} Do Q`)
    })
    y -= rowHeight + 10
  }
  const formatMarksValue = (marks) => {
    const value = Number(marks)
    return Number.isFinite(value) ? value : marks
  }
  const formatMarkWord = (marks) => Number(marks) === 1 ? 'mark' : 'marks'
  // Reference format: total only, e.g. "[10 marks]".
  const formatQuestionMarksLabel = (item, marks) => `[${formatMarksValue(marks)} ${formatMarkWord(marks)}]`
  const addMarksText = (label, textY = y) => {
    if (pdfMarksColumnWidth) {
      // Right-aligned to the page margin, inside the reserved marks column.
      addRightText({ text: label, x: pageWidth - margin - PDF_MARKS_RIGHT_INSET, y: textY, size: PDF_MARKS_FONT_SIZE, font: 'F1' })
      return
    }
    addRightText({
      text: label,
      // Keep marks bold and right-aligned against the page content edge.
      // The question text still uses layout.textRight as its own boundary.
      x: pageWidth - margin,
      y: textY,
      size: PDF_MARKS_FONT_SIZE,
      font: 'F1',
    })
  }
  const addWrappedText = ({ text, x, maxWidth, size = PDF_BODY_FONT_SIZE, font = 'F1', lineHeight = PDF_BODY_LINE_HEIGHT, indent = 0, marksLabel = '' }) => {
    const textRightX = x + maxWidth
    if (!marksLabel) {
      // Stay left of the marks column so all text shares one right edge.
      const noMarksReserve = pdfMarksColumnWidth ? getPdfMarksReserve() : 0
      const lines = wrapPdfTextToWidth(text, maxWidth - noMarksReserve, size, font)
      lines.forEach((line, index) => {
        ensureSpace(lineHeight + 6)
        addJustifiedTextLine({
          text: line,
          x: x + (index ? indent : 0),
          y,
          rightX: textRightX - noMarksReserve + (index ? indent : 0),
          size,
          font,
          justify: index < lines.length - 1,
        })
        y -= lineHeight
      })
      return
    }
    const marksReserve = getPdfMarksReserve(marksLabel)
    const lines = wrapPdfTextWithMarksOnFirstLine(text, maxWidth, size, font, marksLabel)
    const totalLines = lines.length
    lines.forEach((line, index) => {
      ensureSpace(lineHeight + 6)
      const lineX = x + (index ? indent : 0)
      const isFirstLine = index === 0
      addJustifiedTextLine({
        text: line,
        x: lineX,
        y,
        rightX: marksLabel
          ? textRightX - marksReserve + (index ? indent : 0)
          : textRightX + (index ? indent : 0),
        size,
        font,
        // Every non-final paragraph line, including the first line beside
        // the marks label, reaches its calculated safe right edge.
        justify: index < totalLines - 1,
      })
      if (isFirstLine) {
        addMarksText(marksLabel, y)
      }
      y -= lineHeight
    })
  }
  const addWrappedQuestionText = ({ number, text, marksLabel = '', layout }) => {
    const size = PDF_BODY_FONT_SIZE
    const lineHeight = PDF_BODY_LINE_HEIGHT

    const marksReserve = (marksLabel || pdfMarksColumnWidth) ? getPdfMarksReserve(marksLabel) : 0
    const lines = wrapPdfTextWithMarksOnFirstLine(text, layout.textWidth, size, 'F1', marksLabel)

    lines.forEach((line, index) => {
      ensureSpace(lineHeight + 6)

      if (index === 0) {
        addText({ text: `${number}.`, x: layout.numberX, y, size, font: 'F1' })
      }

      const isFirstLine = index === 0

      const lineRightX = layout.textRight - marksReserve

      addJustifiedTextLine({
        text: line,
        x: layout.textX,
        y,
        rightX: lineRightX,
        size,
        font: 'F1',
        // Keep all non-final SAQ lines evenly justified; the final line is
        // intentionally normal left-aligned text.
        justify: index < lines.length - 1,
      })

      if (isFirstLine && marksLabel) {
        addMarksText(marksLabel, y)
      }

      y -= lineHeight
    })
  }
  const getWrappedTextHeight = (text, maxWidth, lineHeight, size = PDF_BODY_FONT_SIZE, marksLabel = '', font = 'F1') => {
    return wrapPdfTextWithMarksOnFirstLine(text, maxWidth, size, font, marksLabel).length * lineHeight
  }
  const getQuestionBlockHeight = (item, displayNumber) => {
    const isDescriptive = isPdfDescriptiveQuestion(item)
    const questionMarks = getQuestionMarksTotal(item)
    const questionMarksLabel = questionMarks ? formatQuestionMarksLabel(item, questionMarks) : ''
    const questionLayout = isDescriptive ? saqLayout : mcqLayout
    // Keep height calculation tied to the same section-specific width used
    // when the question is rendered.
    const inlineParts = isDescriptive && !(item.descriptiveSections ?? []).length
      ? splitInlinePdfSubQuestions(getPdfQuestionText(item))
      : { stem: getPdfQuestionText(item), parts: [] }
    const questionHeight = getWrappedTextHeight(inlineParts.stem, questionLayout.textWidth, PDF_BODY_LINE_HEIGHT, PDF_BODY_FONT_SIZE, questionMarksLabel)
      + inlineParts.parts.reduce((total, part) => total + getWrappedTextHeight(
        part.text,
        saqLayout.textRight - subTextX,
        PDF_BODY_LINE_HEIGHT,
      ) + 4, inlineParts.parts.length ? 6 : 0)
    const qImages = getImagesForQuestion(item)
    const imageHeight = qImages.length ? (qImages.length === 1 ? 150 : 130) : 0

    if (!isDescriptive) {
      const options = (item.options ?? []).map(getPdfOptionText).filter(Boolean)
      if (PDF_ONE_OPTION_PER_LINE || !optionsFitTwoColumns(options)) {
        return questionHeight + imageHeight + 2 + options.reduce((total, option) => (
          total + (wrapPdfTextToWidth(option, singleOptionWidth - SINGLE_OPTION_LABEL_WIDTH, PDF_BODY_FONT_SIZE).length * PDF_BODY_LINE_HEIGHT) + 6
        ), 0) + 16
      }
      const optionHeight = options.reduce((total, option, optionIndex) => {
        if (optionIndex % 2 !== 0) return total
        const leftLines = wrapPdfTextToWidth(`${String.fromCharCode(65 + optionIndex)}. ${option}`, leftOptionWidth, PDF_BODY_FONT_SIZE).length
        const rightOption = options[optionIndex + 1]
        const rightLines = rightOption ? wrapPdfTextToWidth(`${String.fromCharCode(66 + optionIndex)}. ${rightOption}`, rightOptionWidth, PDF_BODY_FONT_SIZE).length : 1
        return total + (Math.max(leftLines, rightLines) * PDF_BODY_LINE_HEIGHT) + 4
      }, 0)
      return questionHeight + imageHeight + 2 + optionHeight + 16
    }

    const sections = Array.isArray(item.descriptiveSections) ? item.descriptiveSections : []
    const sectionHeight = sections.reduce((total, section, sectionIndex) => {
      const sectionLabel = getPdfSubQuestionLabel(sectionIndex)
      const sectionMarks = !(section.children ?? []).length ? parseMarksValue(section.marks) : 0
      const sectionMarksLabel = sectionMarks ? `[${formatMarksValue(sectionMarks)} ${formatMarkWord(sectionMarks)}]` : ''
      const ownHeight = sectionLabel && getWrappedTextHeight(
        stripHtml(section.questionText) || 'Sub question',
        saqLayout.textRight - subTextX,
        PDF_BODY_LINE_HEIGHT,
        PDF_BODY_FONT_SIZE,
        sectionMarksLabel, 
      )
      const childHeight = (section.children ?? []).reduce((childTotal, child, childIndex) => {
        const childMarks = parseMarksValue(child.marks)
        const childMarksLabel = childMarks ? `[${formatMarksValue(childMarks)} ${formatMarkWord(childMarks)}]` : ''
        return childTotal
        + getWrappedTextHeight(
          stripHtml(child.questionText) || 'Inside question',
          saqLayout.textRight - innerTextX,
          PDF_BODY_LINE_HEIGHT,
          PDF_BODY_FONT_SIZE,
          childMarksLabel,
        )
      }, 0)
      return total + ownHeight + childHeight + 8
    }, 0)

    const defaultInstructionHeight = !sections.length ? 16 : 0
    return questionHeight + imageHeight + (sections.length ? 6 : 0) + sectionHeight + defaultInstructionHeight + 18
  }

  const logoBoxX = margin
  const logoBoxY = pageHeight - margin - 30
  const logoMaxSize = 42
  const headerCenterX = pageWidth / 2

  if (logoImage) {
    const logoSize = getImageDrawSize(logoImage, logoMaxSize, logoMaxSize)
    const logoName = `Im${pdfImages.length + 1}`
    pdfImages.push({ ...logoImage, name: logoName })
    addCommand(`q ${logoSize.width.toFixed(2)} 0 0 ${logoSize.height.toFixed(2)} ${logoBoxX.toFixed(2)} ${(logoBoxY + ((logoMaxSize - logoSize.height) / 2)).toFixed(2)} cm /${logoName} Do Q`)
  }
  const storedCollegeName = readStoredPdfString('collegeDisplayName')
  const collegeName = setup.collegeName
    || assessment?.collegeName
    || storedCollegeName
    || readStoredPdfString('collegeName')
    || '[Select College Name]'
  const academicYear = setup.academicYear || assessment?.academicYear || '2025 - 2026'
  const assessmentName = assessment?.assessmentName || setup.assessmentName || '[Assessment Name]'
  const examCategory = assessment?.examCategory || setup.examCategory || '[Exam Category]'
  const yearLabel = formatPdfYearLabel(assessment?.assignTo || setup.assignYear || setup.year || assessment?.year)
  const durationValue = assessment?.totalDuration || setup.totalDuration || 'HH:MM'

  runningHeaderTitle = assessmentName
  // Fixed marks column: as wide as the widest marks label on this paper.
  const allMarksLabels = []
  questions.forEach((item) => {
    const itemMarks = getQuestionMarksTotal(item)
    if (itemMarks) allMarksLabels.push(formatQuestionMarksLabel(item, itemMarks))
    ;(item.descriptiveSections ?? []).forEach((section) => {
      const children = Array.isArray(section.children) ? section.children : []
      const sectionMarks = !children.length ? parseMarksValue(section.marks) : 0
      if (sectionMarks) allMarksLabels.push(`[${formatMarksValue(sectionMarks)} ${formatMarkWord(sectionMarks)}]`)
      children.forEach((child) => {
        const childMarks = parseMarksValue(child.marks)
        if (childMarks) allMarksLabels.push(`[${formatMarksValue(childMarks)} ${formatMarkWord(childMarks)}]`)
      })
    })
  })
  pdfMarksColumnWidth = Math.min(
    contentWidth * 0.3,
    Math.max(0, ...allMarksLabels.map((label) => getPdfTextWidth(label, PDF_MARKS_FONT_SIZE, 'F1'))),
  )
  // Header (reference layout): college, department and assessment name centred; a Topic / Date
  // row; then the instructions with Duration and Maximum Marks on the right.
  const headerTextWidth = logoImage ? contentWidth - 108 : contentWidth
  const headerStartY = y
  const addCentredLines = (text, size, font = 'F1') => {
    wrapPdfTextToWidth(text, headerTextWidth, size, font).forEach((line) => {
      addCenteredTextInBox({ text: line, centerX: headerCenterX, y, size, font })
      y -= size + 4
    })
  }
  // Department line ("DEPARTMENT OF PHYSIOLOGY"): the "Department of" field (stored as
  // examCategory), else the subject(s) of the questions on the paper.
  const paperSubjects = []
  ;[examCategory && examCategory !== '[Exam Category]' ? examCategory : '', ...(examCategory && examCategory !== '[Exam Category]' ? [] : [setup.subject, setup.subjectName, assessment?.subject, ...questions.map((item) => (
    item?.subject?.name || item?.subjectName || item?.subject_name || (typeof item?.subject === 'string' ? item.subject : '')
  ))])].forEach((value) => {
    const name = String(value || '').trim()
    if (name && !paperSubjects.some((existing) => existing.toLowerCase() === name.toLowerCase())) paperSubjects.push(name)
  })
  const departmentName = paperSubjects.join(' & ').replace(/^department\s+of\s+/i, '')
  // Reference layout: college, department and assessment name, centred, bold, upper case.
  addCentredLines(String(collegeName).toUpperCase(), 14, 'F2')
  if (departmentName) addCentredLines(`DEPARTMENT OF ${departmentName.toUpperCase()}`, 13, 'F2')
  addCentredLines(String(assessmentName).toUpperCase(), 15, 'F2')
  if (logoImage) y = Math.min(y, headerStartY - 46)
  y -= 14

  // "Topic : ..." lists the topics of every question on the paper (MCQ and descriptive), no repeats.
  const paperTopics = []
  questions.forEach((item) => {
    const names = Array.isArray(item?.topics) && item.topics.length
      ? item.topics.map((topic) => getPdfQuestionTopic({ topics: [topic] }))
      : [getPdfQuestionTopic(item)]
    names.forEach((name) => {
      // "Topic 8: Chemotherapy" -> "Chemotherapy"; tidy spacing so near-duplicates merge.
      const rawName = String(name || '').replace(/\s+/g, ' ').trim()
      const numberMatch = rawName.match(/^topic\s*[:.\-]?\s*(\d+)\s*[:.\-]?\s*/i)
      const cleanName = rawName.slice(numberMatch ? numberMatch[0].length : 0).replace(/\s*:\s*/g, ': ').trim()
      // "Topic 8: Chemotherapy" -> "Chemotherapy".
      const topic = cleanName
      const key = topic.toLowerCase().replace(/[^a-z0-9]+/g, '')
      if (topic && !paperTopics.some((existing) => existing.toLowerCase().replace(/[^a-z0-9]+/g, '') === key)) paperTopics.push(topic)
    })
  })
  const rawPaperDate = assessment?.examDate || setup.examDate || ''
  const paperDateMatch = String(rawPaperDate).match(/^(\d{4})-(\d{2})-(\d{2})/)
  const paperDate = paperDateMatch
    ? `${paperDateMatch[3]}-${paperDateMatch[2]}-${paperDateMatch[1]}`
    : (() => {
      const today = new Date()
      return `${String(today.getDate()).padStart(2, '0')}-${String(today.getMonth() + 1).padStart(2, '0')}-${today.getFullYear()}`
    })()
  // "Label : value" with a bold label; returns the x where the text ends.
  const addLabelValue = ({ label, value, x, size = 12 }) => {
    const labelText = `${label} : `
    addText({ text: labelText, x, y, size, font: 'F2' })
    const valueX = x + getPdfTextWidth(labelText, size, 'F2') + 2
    addText({ text: value, x: valueX, y, size })
    return valueX + getPdfTextWidth(value, size)
  }
  const addRightLabelValue = ({ label, value, rightX, size = 12 }) => {
    const width = getPdfTextWidth(`${label} : `, size, 'F2') + 2 + getPdfTextWidth(value, size)
    addLabelValue({ label, value, x: rightX - width, size })
  }

  const dateValue = paperDate
  const durationMatch = String(durationValue).match(/^(\d+):(\d{2})$/)
  const durationText = (durationMatch
    ? [Number(durationMatch[1]) ? `${Number(durationMatch[1])} ${Number(durationMatch[1]) === 1 ? 'hour' : 'hours'}` : '', Number(durationMatch[2]) ? `${Number(durationMatch[2])} ${Number(durationMatch[2]) === 1 ? 'minute' : 'minutes'}` : ''].filter(Boolean).join(' ') || '0 minutes'
    : durationValue) || 'Not specified'

  // Instructions (online and offline), printed when the assessment has instructions turned on.
  // A first line without a bullet (e.g. "GENERAL INSTRUCTIONS") is the bold heading.
  const includeInstructions = String(setup.includeInstructions ?? assessment?.includeInstructions ?? '').toLowerCase() === 'yes'
    || String(setup.provideStudentInstructions ?? '').toLowerCase() === 'yes'
  const savedInstructionsHtml = setup.instructionsHtml || setup.studentInstructions || setup.instructions
    || assessment?.instructionsHtml || assessment?.studentInstructions || ''
  // No instructions saved (e.g. older assessments): print the general instructions, unless the
  // user deliberately cleared them.
  const instructionsCleared = Boolean(setup.instructionsCleared ?? assessment?.instructionsCleared)
  const useDefaultInstructions = !includeInstructions && !instructionsCleared
  const instructionsHtml = useDefaultInstructions ? PDF_DEFAULT_INSTRUCTIONS_HTML : savedInstructionsHtml
  const instructionItems = (includeInstructions || useDefaultInstructions)
    ? String(instructionsHtml)
      .replace(/<li[^>]*>/gi, '\n\u0001')
      .replace(/<br\s*\/?>|<\/(p|div|li|h[1-6]|ul|ol|tr)>/gi, '\n')
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/[–—]/g, '-')
      .split('\n')
      .map((line) => ({ bullet: line.includes('\u0001'), text: line.replace(/\u0001/g, '').replace(/\s+/g, ' ').trim() }))
      .filter((item) => item.text)
    : []

  const addBulletDot = (cx, cy, r = 1.8, gray = 0) => {
    const k = r * 0.5523
    addCommand(`${gray.toFixed(2)} g ${(cx + r).toFixed(2)} ${cy.toFixed(2)} m ${(cx + r).toFixed(2)} ${(cy + k).toFixed(2)} ${(cx + k).toFixed(2)} ${(cy + r).toFixed(2)} ${cx.toFixed(2)} ${(cy + r).toFixed(2)} c ${(cx - k).toFixed(2)} ${(cy + r).toFixed(2)} ${(cx - r).toFixed(2)} ${(cy + k).toFixed(2)} ${(cx - r).toFixed(2)} ${cy.toFixed(2)} c ${(cx - r).toFixed(2)} ${(cy - k).toFixed(2)} ${(cx - k).toFixed(2)} ${(cy - r).toFixed(2)} ${cx.toFixed(2)} ${(cy - r).toFixed(2)} c ${(cx + k).toFixed(2)} ${(cy - r).toFixed(2)} ${(cx + r).toFixed(2)} ${(cy - k).toFixed(2)} ${(cx + r).toFixed(2)} ${cy.toFixed(2)} c f 0 g`)
  }
  const addSoftLine = (x1, y1, x2, y2, gray = 0.78) => addCommand(`0.5 w ${gray.toFixed(2)} G ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S 0 G`)

  // Reference layout:
  //   Topic : <every topic, wrapped, full width>
  //   ---------------------------------------------------------------------
  //   Duration : 2 hours          Date : 22-01-2027          Maximum Marks : 49
  if (paperTopics.length) {
    const topicLabel = 'Topic : '
    const TOPIC_SIZE = 11
    const topicTextX = margin + getPdfTextWidth(topicLabel, 12, 'F2') + 2
    const topicLines = wrapPdfTextToWidth(paperTopics.join('; '), (pageWidth - margin) - topicTextX, TOPIC_SIZE)
    addText({ text: topicLabel, x: margin, y, size: 12, font: 'F2' })
    topicLines.forEach((line, lineIndex) => {
      addText({ text: line, x: topicTextX, y, size: TOPIC_SIZE })
      if (lineIndex < topicLines.length - 1) {
        y -= 14
        ensureSpace(14)
      }
    })
    y -= 10
    addLine(margin, y, pageWidth - margin, y)
    y -= 17
  }
  addLabelValue({ label: 'Duration', value: durationText, x: margin })
  {
    const dateWidth = getPdfTextWidth('Date : ', 12, 'F2') + 2 + getPdfTextWidth(dateValue, 12)
    addLabelValue({ label: 'Date', value: dateValue, x: (pageWidth - dateWidth) / 2 })
  }
  addRightLabelValue({ label: 'Maximum Marks', value: String(marksSummary.totalMarks), rightX: pageWidth - margin })
  y -= 10
  addLine(margin, y, pageWidth - margin, y)
  y -= 18


  // General instructions below, full width.
  if (instructionItems.length) {
    instructionItems.forEach((item, index) => {
      if (index === 0 && !item.bullet) {
        wrapPdfTextToWidth(item.text.toUpperCase(), contentWidth, 12, 'F2').forEach((line) => {
          addText({ text: line, x: margin, y, size: 12, font: 'F2' })
          y -= 15
        })
        return
      }
      const textX = item.bullet ? margin + 26 : margin
      if (item.bullet) addBulletDot(margin + 12, y + 3.5)
      wrapPdfTextToWidth(item.text, pageWidth - margin - textX, PDF_BODY_FONT_SIZE).forEach((line) => {
        ensureSpace(PDF_BODY_LINE_HEIGHT)
        addText({ text: line, x: textX, y, size: PDF_BODY_FONT_SIZE })
        y -= PDF_BODY_LINE_HEIGHT
      })
    })
    y -= 2
    addLine(margin, y + 5, pageWidth - margin, y + 5)
    y -= 18
  }

  const groupedQuestions = questions.reduce((groups, item) => {
    const key = getPdfSectionKey(item, isNmcMode)
    return { ...groups, [key]: [...(groups[key] || []), item] }
  }, {})

  const existingKeys = []
  questions.forEach((item) => {
    const key = getPdfSectionKey(item, isNmcMode)
    if (!existingKeys.includes(key) && groupedQuestions[key]?.length) {
      existingKeys.push(key)
    }
  })

  const matchExistingKey = (orderKey) => {
    const lower = String(orderKey).toLowerCase()
    const clean = lower.replace(/^saqs-nmc-|^nmc-|^custom-section-|^custom-/, '')
    return existingKeys.find((k) => {
      const kLower = String(k).toLowerCase()
      const kClean = kLower.replace(/^saqs-nmc-|^nmc-|^custom-section-|^custom-/, '')
      return kLower === lower || kClean === clean
    })
  }

  const prioritizedKeys = []
  customOrder.forEach((orderKey) => {
    const matched = matchExistingKey(orderKey)
    if (matched && !prioritizedKeys.includes(matched)) {
      prioritizedKeys.push(matched)
    }
  })

  const remainingKeys = existingKeys
    .filter((k) => !prioritizedKeys.includes(k))
    .sort((a, b) => Number(a === 'LAQs') - Number(b === 'LAQs'))
  const combinedKeys = [...prioritizedKeys, ...remainingKeys]

  // Sections follow the assessment's own order (MCQ is no longer forced first).
  const orderedKeys = combinedKeys
  let sectionNumber = 0
  let questionNumber = 1

  orderedKeys.forEach((sectionKey) => {
    const sectionQuestions = groupedQuestions[sectionKey] || []
    const sectionMarks = sectionQuestions.reduce((total, item) => total + getQuestionMarksTotal(item), 0)
    const firstQuestionHeight = sectionQuestions.length ? getQuestionBlockHeight(sectionQuestions[0], questionNumber) : 0
    // Do not reserve the entire first SAQ block here. Long descriptive blocks
    // can otherwise move a section to the next page while leaving a large
    // blank area on the current page. Each question performs its own exact
    // pagination check below.
    ensureSpace(44 + Math.min(firstQuestionHeight, 120))
    const roman = PDF_ROMAN_NUMERALS[sectionNumber] || `${sectionNumber + 1}.`
    const sectionTitleText = `${roman} ${getPdfSectionTitle(sectionKey, sectionTitles)}`
    addRightText({ text: `${sectionMarks} ${Number(sectionMarks) === 1 ? 'mark' : 'marks'}`, x: pageWidth - margin, y, size: 12, font: 'F2' })
    wrapPdfTextToWidth(sectionTitleText, contentWidth - 80, 13, 'F2').forEach((line) => {
      addText({ text: line, x: margin, y, size: 13, font: 'F2' })
      y -= 18
    })
    y -= 6
    sectionNumber += 1

    sectionQuestions.forEach((item) => {
      const isDescriptive = isPdfDescriptiveQuestion(item)
      const questionMarks = getQuestionMarksTotal(item)
      const questionMarksLabel = questionMarks ? formatQuestionMarksLabel(item, questionMarks) : ''
      const questionLayout = isDescriptive ? saqLayout : mcqLayout

      ensureSpace(getQuestionBlockHeight(item, questionNumber))
      const inlineParts = isDescriptive && !(item.descriptiveSections ?? []).length
        ? splitInlinePdfSubQuestions(getPdfQuestionText(item))
        : { stem: getPdfQuestionText(item), parts: [] }
      addWrappedQuestionText({
        number: questionNumber,
        text: inlineParts.stem,
        marksLabel: questionMarksLabel,
        layout: questionLayout,
      })
      if (inlineParts.parts.length) {
        y -= 6
        inlineParts.parts.forEach((part) => {
          addLabelledParagraph({
            label: part.label,
            text: part.text,
            labelRight: subLabelRight,
            textX: subTextX,
          })
          y -= 4
        })
      }

      addQuestionImages(item)
      questionNumber += 1

      if (!isDescriptive) {
        y -= 2
        const options = (item.options ?? []).map(getPdfOptionText).filter(Boolean)
        // Long options: one per line across the full width instead of two columns.
        if (!PDF_ONE_OPTION_PER_LINE && optionsFitTwoColumns(options)) {
          // (two-column layout kept below for short options when enabled)
        } else {
          options.forEach((option, optionIndex) => {
            ensureSpace(PDF_BODY_LINE_HEIGHT + 6)
            addText({ text: `${String.fromCharCode(65 + optionIndex)}.`, x: optionsX, y, size: PDF_BODY_FONT_SIZE })
            addWrappedText({
              text: option,
              x: optionsX + SINGLE_OPTION_LABEL_WIDTH,
              maxWidth: singleOptionWidth - SINGLE_OPTION_LABEL_WIDTH,
              size: PDF_BODY_FONT_SIZE,
              lineHeight: PDF_BODY_LINE_HEIGHT,
            })
            y -= 6
          })
        }
        for (let optionIndex = 0; !PDF_ONE_OPTION_PER_LINE && optionsFitTwoColumns(options) && optionIndex < options.length; optionIndex += 2) {
          const leftOption = `${String.fromCharCode(65 + optionIndex)}. ${options[optionIndex]}`
          const rightOption = options[optionIndex + 1] ? `${String.fromCharCode(66 + optionIndex)}. ${options[optionIndex + 1]}` : ''
          const leftLines = wrapPdfTextToWidth(leftOption, leftOptionWidth, PDF_BODY_FONT_SIZE)
          const rightLines = rightOption ? wrapPdfTextToWidth(rightOption, rightOptionWidth, PDF_BODY_FONT_SIZE) : []
          const rowLineCount = Math.max(leftLines.length, rightLines.length, 1)
          ensureSpace((rowLineCount * PDF_BODY_LINE_HEIGHT) + 8)
          leftLines.forEach((line, lineIndex) => {
            addText({ text: line, x: optionsX + (lineIndex ? 12 : 0), y: y - (lineIndex * PDF_BODY_LINE_HEIGHT), size: PDF_BODY_FONT_SIZE })
          })
          rightLines.forEach((line, lineIndex) => {
            addText({ text: line, x: rightOptionsX + (lineIndex ? 12 : 0), y: y - (lineIndex * PDF_BODY_LINE_HEIGHT), size: PDF_BODY_FONT_SIZE })
          })
          y -= (rowLineCount * PDF_BODY_LINE_HEIGHT) + 4
        }
      } else {
        const sections = Array.isArray(item.descriptiveSections) ? item.descriptiveSections : []
        y -= sections.length ? 6 : 0
        sections.forEach((section, sectionIndex) => {
          const sectionLabel = getPdfSubQuestionLabel(sectionIndex)
          const sectionMarks = !(section.children ?? []).length ? parseMarksValue(section.marks) : 0
          addLabelledParagraph({
            label: sectionLabel,
            text: stripHtml(section.questionText) || '',
            labelRight: subLabelRight,
            textX: subTextX,
            marksLabel: sectionMarks ? `[${formatMarksValue(sectionMarks)} ${formatMarkWord(sectionMarks)}]` : '',
          })
          y -= (section.children ?? []).length ? 4 : 0
          ;(section.children ?? []).forEach((child, childIndex) => {
            const childMarks = parseMarksValue(child.marks)
            addLabelledParagraph({
              label: getPdfInnerQuestionLabel(childIndex),
              text: stripHtml(child.questionText) || '',
              labelRight: innerLabelRight,
              textX: innerTextX,
              marksLabel: childMarks ? `[${formatMarksValue(childMarks)} ${formatMarkWord(childMarks)}]` : '',
            })
            y -= 4
          })
          if (sectionIndex < sections.length - 1) y -= 5
        })
      }
      y -= isDescriptive ? 16 : 14
    })
  })

  if (!orderedKeys.length) {
    addText({ text: 'No questions available.', x: margin, y, size: 13 })
  }

  finishPage()

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    `2 0 obj\n<< /Type /Pages /Kids [${pages.map((_, index) => `${3 + index * 2} 0 R`).join(' ')}] /Count ${pages.length} >>\nendobj\n`,
  ]

  const fontStartObjectNumber = 3 + pages.length * 2
  const imageStartObjectNumber = fontStartObjectNumber + 3
  const imageResource = pdfImages.length
    ? ` /XObject << ${pdfImages.map((image, index) => `/${image.name} ${imageStartObjectNumber + index} 0 R`).join(' ')} >>`
    : ''

  const pageNumberSize = 10

  pages.forEach((pageContent, index) => {
    const pageObjectNumber = 3 + index * 2
    const streamObjectNumber = pageObjectNumber + 1
    const pageNumberText = `Page ${index + 1} of ${pages.length}`
    const pageNumberContent = `BT /F1 ${pageNumberSize} Tf ${(pageWidth - margin - approximateTextWidth(pageNumberText, pageNumberSize)).toFixed(2)} 32.00 Td (${escapePdfText(pageNumberText)}) Tj ET`
    // Footer: page number only (no assessment name on the left).
    const fullPageContent = `${pageContent}\n${pageNumberContent}`
    objects.push(`${pageObjectNumber} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 ${fontStartObjectNumber} 0 R /F2 ${fontStartObjectNumber + 1} 0 R /F3 ${fontStartObjectNumber + 2} 0 R >>${imageResource} >> /Contents ${streamObjectNumber} 0 R >>\nendobj\n`)
    objects.push(`${streamObjectNumber} 0 obj\n<< /Length ${fullPageContent.length} >>\nstream\n${fullPageContent}\nendstream\nendobj\n`)
  })
  objects.push(`${fontStartObjectNumber} 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman >>\nendobj\n`)
  objects.push(`${fontStartObjectNumber + 1} 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold >>\nendobj\n`)
  objects.push(`${fontStartObjectNumber + 2} 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Times-Italic >>\nendobj\n`)
  pdfImages.forEach((image, index) => {
    objects.push(`${imageStartObjectNumber + index} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${image.width} /Height ${image.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.data.length} >>\nstream\n${image.data}\nendstream\nendobj\n`)
  })

  const header = '%PDF-1.4\n'
  const offsets = []
  let body = header
  objects.forEach((object) => {
    offsets.push(body.length)
    body += object
  })
  const xrefOffset = body.length
  const xrefRows = offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n `).join('\n')

  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${xrefRows}\ntrailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`
  return Uint8Array.from(body, (character) => character.charCodeAt(0) & 0xff)
}

export const downloadQuestionPaperPdf = async (assessment, options = {}) => {
  const pdf = await buildQuestionPaperPdf(assessment, options)
  const blob = new Blob([pdf], { type: 'application/pdf' })
  const url = URL.createObjectURL(blob)
  const fileName = `${sanitizeFileName(`${assessment?.assessmentName || 'Assessment'} Question Paper`)}.pdf`
  const pdfWindow = window.open(url, '_blank', 'noopener,noreferrer')

  if (pdfWindow) {
    setTimeout(() => URL.revokeObjectURL(url), 60000)
    return
  }

  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
