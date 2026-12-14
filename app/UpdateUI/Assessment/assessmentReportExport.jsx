/** Choose a report destination before asynchronous generation loses user activation.
 * @param {string} fileName Suggested filename, including its extension.
 * @param {string} mimeType Report MIME type.
 * @param {() => Promise<Blob>} generate Generate the complete report after selection.
 * @returns {Promise<void>} Cancellation leaves the existing report untouched.
 */
async function saveReportFile(fileName, mimeType, generate) {
  let handle
  if (typeof window.showSaveFilePicker === 'function') {
    try {
      handle = await window.showSaveFilePicker({
        suggestedName: fileName,
        types: [{ description: mimeType === 'application/pdf' ? 'PDF report' : 'Excel workbook',
          accept: { [mimeType]: [fileName.endsWith('.pdf') ? '.pdf' : '.xlsx'] } }],
      })
    } catch (error) {
      if (error.name === 'AbortError') return
      throw error
    }
  }
  const blob = await generate()
  if (handle) {
    const writable = await handle.createWritable()
    try {
      await writable.write(blob)
      await writable.close()
    } catch (error) {
      await writable.abort().catch(() => {})
      throw error
    }
    return
  }
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.hidden = true
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60000)
}

/** Package 2x-resolution report canvases into a downloadable PDF. */
export function canvasReportPdf(pages, width, height) {
  const jpegPages = pages.map(canvas => Uint8Array.from(atob(canvas.toDataURL('image/jpeg', .95).split(',')[1]), c => c.charCodeAt(0)))
  const encoder = new TextEncoder(), chunks = [], offsets = [0]
  let length = 0
  const append = value => { const bytes = typeof value === 'string' ? encoder.encode(value) : value; chunks.push(bytes); length += bytes.length }
  const object = (id, body, bytes) => { offsets[id] = length; append(`${id} 0 obj\n${body}`); if (bytes) { append('\nstream\n'); append(bytes); append('\nendstream') } append('\nendobj\n') }
  append('%PDF-1.4\n')
  object(1, '<< /Type /Catalog /Pages 2 0 R >>')
  object(2, `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] >>`)
  jpegPages.forEach((bytes, i) => {
    const id = 3 + i * 3
    object(id, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Resources << /XObject << /Image ${id + 1} 0 R >> >> /Contents ${id + 2} 0 R >>`)
    object(id + 1, `<< /Type /XObject /Subtype /Image /Width ${width * 2} /Height ${height * 2} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>`, bytes)
    const command = `q ${width} 0 0 ${height} 0 0 cm /Image Do Q`
    object(id + 2, `<< /Length ${command.length} >>`, encoder.encode(command))
  })
  const xref = length
  append(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`)
  offsets.slice(1).forEach(offset => append(`${String(offset).padStart(10, '0')} 00000 n \n`))
  append(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`)
  return new Blob(chunks, { type: 'application/pdf' })
}


/** Render the complete student result with readable, paginated question reviews.
 * @param {Object} report Same data contract as buildStudentResultReport.
 * @returns {Promise<Blob>}
 */
export async function createStudentResultPdf(report) {
  await document.fonts.ready
  const width = 612, height = 792, margin = 40, content = width - margin * 2, bottom = 744
  const pages = []
  // Fixed light print palette from Medsy; independent of the active screen theme.
  const ink = '#333333', forest = '#0F6844', mist = '#F5F5F5', white = '#FFFFFF'
  let ctx, y, continuation = ''
  const font = (size = 11, bold = false) => { ctx.font = `${bold ? 700 : 400} ${size}px Inter, Arial` }
  const lines = (value, available, size = 11, bold = false) => {
    font(size, bold)
    const result = []
    for (const paragraph of String(value ?? '').split('\n')) {
      let line = ''
      for (const word of paragraph.split(/\s+/)) {
        if (line && ctx.measureText(`${line} ${word}`).width > available) { result.push(line); line = '' }
        for (const char of (line ? ' ' : '') + word) {
          if (ctx.measureText(line + char).width > available) { result.push(line); line = '' }
          line += char
        }
      }
      result.push(line)
    }
    return result
  }
  const page = (continued = true) => {
    const canvas = document.createElement('canvas')
    canvas.width = width * 2; canvas.height = height * 2
    ctx = canvas.getContext('2d'); ctx.scale(2, 2)
    ctx.fillStyle = white; ctx.fillRect(0, 0, width, height)
    pages.push(canvas)
    font(11, true); ctx.fillStyle = forest; ctx.fillText('Student result report', margin, 28)
    ctx.fillRect(margin, 36, content, 1)
    y = 56
    if (continued && continuation) {
      for (const line of lines(`${continuation} · continued`, content, 11, true)) {
        ctx.fillText(line, margin, y); y += 16
      }
      y += 8
    }
  }
  const ensure = amount => { if (y + amount > bottom) page() }
  const text = (value, { size = 11, bold = false, colour = ink, indent = 0, gap = 8 } = {}) => {
    const wrapped = lines(value, content - indent, size, bold)
    for (const line of wrapped) {
      ensure(size + 5); font(size, bold); ctx.fillStyle = colour
      ctx.fillText(line, margin + indent, y + size); y += size + 5
    }
    y += gap
  }
  const band = title => {
    const wrapped = lines(title, content - 24, 12, true)
    ensure(wrapped.length * 17 + 44)
    ctx.fillStyle = mist; ctx.fillRect(margin, y, content, wrapped.length * 17 + 16)
    ctx.fillStyle = forest; font(12, true)
    wrapped.forEach((line, index) => ctx.fillText(line, margin + 12, y + 20 + index * 17))
    y += wrapped.length * 17 + 28
  }
  page()
  text(report.assessmentName, { size: 20, bold: true, colour: forest })
  text(`${report.studentName}  |  Student ID: ${report.studentId}`, { bold: true })
  text(`${report.score ?? 'Pending'} / ${report.maximum} marks   ·   ${report.percentage == null ? 'Pending' : `${Number(report.percentage).toFixed(2)}%`}`, { size: 22, bold: true })
  text(`Outcome: ${report.outcome}`, { bold: true })
  text(`${report.questions.length} questions. Subquestion marks are included in each question total.`)
  const groups = new Map()
  report.questions.forEach((question, index) => {
    const section = question.section || 'Questions'
    if (!groups.has(section)) groups.set(section, [])
    groups.get(section).push({ ...question, number: index + 1 })
  })
  band('Section summary')
  for (const [section, questions] of groups) {
    const awarded = questions.some(q => q.marks == null) ? null : questions.reduce((sum, q) => sum + Number(q.marks), 0)
    const maximum = questions.reduce((sum, q) => sum + Number(q.maximum || 0), 0)
    ensure(lines(section, content, 11, true).length * 16 + 44)
    text(section, { bold: true, gap: 0 })
    text(`${questions.length} questions  ·  ${awarded == null ? 'Pending' : Number(awarded.toFixed(2))} / ${maximum} marks  ·  ${awarded == null ? 'Pending' : maximum ? (awarded / maximum * 100).toFixed(2) + '%' : 'Not applicable'}`)
  }
  for (const [section, questions] of groups) {
    continuation = section
    page(false)
    band(section)
    for (const question of questions) {
      continuation = section
      const blockHeight = 24 + lines(question.title, content, 11, true).length * 16 + 8
        + lines(`${question.status}  ·  ${question.threshold}`, content).length * 16 + 8
        + (question.details || []).reduce((total, [label, value]) => total
          + lines(label, content, 11, true).length * 16
          + lines(value || 'Not provided', content - 12).length * 16 + 8, 0) + 20
      // Keep ordinary questions together. Only answers longer than a page split.
      if (blockHeight < bottom - 112) ensure(blockHeight)
      else ensure(112)
      continuation = `${section} · Question ${question.number}`
      text(`Question ${question.number}   ·   ${question.marks ?? 'Pending'} / ${question.maximum} marks`, { bold: true, colour: forest })
      text(question.title, { bold: true })
      text(`${question.status}  ·  ${question.threshold}`)
      for (const [label, value] of question.details || []) {
        ensure(52)
        text(label, { bold: true, gap: 0 })
        text(value || 'Not provided', { indent: 12 })
      }
      ensure(12); ctx.fillStyle = forest; ctx.fillRect(margin, y, content, .5); y += 20
    }
  }
  if (report.coverage?.length) {
    continuation = 'Assessment question coverage'; page(false); band('Assessment question coverage')
    text('These counts describe the exam content, not student performance.')
    for (const [category, tag, count] of report.coverage) text(`${category} · ${tag}: ${count} questions`)
  }
  pages.forEach((canvas, index) => {
    const footer = canvas.getContext('2d')
    footer.font = '11px Inter, Arial'; footer.fillStyle = ink
    footer.fillText(`Student ID: ${report.studentId}`, margin, height - 24)
    const label = `Page ${index + 1} of ${pages.length}`
    footer.fillText(label, width - margin - footer.measureText(label).width, height - 24)
  })
  return canvasReportPdf(pages, width, height)
}

/** Build the complete review from saved unit scores and the existing question/answer readers.
 * @param {Object} options Stored analytics, full paper groups and read-only question callbacks.
 * @returns {Object} Renderer data; null marks remain pending.
 */
export function buildStudentReport({ name, student, analytics, groups, readParts, readUnit, readText, readKey, readAnswerKey, readOptions, readSelection, readAnswer, fallbackTotal, outcome, coverage = [] }) {
  const plain = value => {
    if (value == null) return ''
    if (typeof value === 'object') value = value.html ?? value.text ?? value.answer ?? ''
    const element = document.createElement('div'); element.innerHTML = String(value)
    return element.textContent || ''
  }
  const questions = groups.flatMap(group => group.questions.map((question, index) => {
    const base = readKey(question, index)
    const parts = readParts(question, index)
    const details = []
    const units = parts.map(part => {
      const stored = analytics?.units?.find(unit => String(unit.unitId) === String(part.key))
      const unit = stored || readUnit(part.key) || {}
      const raw = stored ? stored.obtained : unit.marks
      const marks = raw == null || raw === '' || !Number.isFinite(Number(raw)) ? null : Number(raw)
      const maximum = stored?.max ?? unit.max_marks ?? part.maxMarks
      if (parts.length > 1 || part.key !== base) details.push(['Subquestion', plain(readText(part.item))], ['Marks', `${marks ?? 'Pending'} / ${maximum}`])
      const answer = readAnswer(part.key)
      if (answer != null) details.push(['Student answer', plain(answer) || 'No written answer provided.'])
      const key = readAnswerKey(part.item)
      if (key) details.push(['Answer key', plain(key)])
      return { marks, maximum, achieved: stored?.achieved ?? unit.thresholdAchieved, attempted: stored?.attempted, status: unit.status }
    })
    const options = readOptions(question) || []
    if (options.length) {
      options.forEach((option, optionIndex) => details.push([`Option ${String.fromCharCode(65 + optionIndex)}`, plain(option)]))
      const selection = readSelection(question, index)
      details.push(['Student answer', Number.isInteger(selection) && options[selection] != null ? `${String.fromCharCode(65 + selection)} - ${plain(options[selection])}` : 'No recorded selection available.'])
    }
    const pending = !units.length || units.some(unit => unit.marks == null)
    const marks = pending ? null : units.reduce((sum, unit) => sum + unit.marks, 0)
    const maximum = units.reduce((sum, unit) => sum + (Number(unit.maximum) || 0), 0)
    return { section: group.title || group.key, title: plain(readText(question)), marks, maximum,
      status: pending ? 'Pending' : units.every(unit => unit.attempted === false || unit.status === 'not-attempted') ? 'Not attempted' : maximum > 0 && marks >= maximum ? 'Correct' : marks > 0 ? 'Partially correct' : 'Incorrect',
      threshold: units.some(unit => unit.achieved == null) ? 'Threshold unavailable' : units.every(unit => unit.achieved) ? 'Threshold met' : 'Below threshold', details }
  }))
  const total = analytics?.total || fallbackTotal || {}
  return { assessmentName: name, studentName: student?.name || '-', studentId: student?.userId || student?.id || '-',
    score: total.obtained, maximum: total.max, percentage: total.obtained != null && Number(total.max) > 0 ? Number(total.obtained) / Number(total.max) * 100 : total.percentage,
    outcome: outcome || 'Pending', questions, coverage }
}

/** Save the paginated result directly; no print dialog or DOM capture. */
export async function downloadStudentReport(report) {
  const fileName = `${`${report.assessmentName}-${report.studentId}`.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-result.pdf`
  await saveReportFile(fileName, 'application/pdf', () => createStudentResultPdf(report))
}
