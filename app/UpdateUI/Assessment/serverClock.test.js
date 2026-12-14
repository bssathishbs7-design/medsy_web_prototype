import fs from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'

const source = fs.readFileSync(new URL('../../helper/apicalls/components/assessment.js', import.meta.url), 'utf8')
const start = source.indexOf('const SERVER_CLOCK_OFFSET_KEY')
const end = source.indexOf('const waitMs')
const body = source.slice(start, end)
  .replace('export function rememberServerNow', 'function rememberServerNow')
  .replace('export function serverNowMs', 'function serverNowMs')
const { rememberServerNow, serverNowMs } = new Function(`${body}; return { rememberServerNow, serverNowMs }`)()

test('a device clock jump does not move the exam clock', () => {
  rememberServerNow('2026-12-08T10:00:00.000Z')
  const before = serverNowMs()
  const real = Date.now
  Date.now = () => real() + 10 * 60 * 1000
  try {
    const after = serverNowMs()
    assert.ok(Math.abs(after - before) < 1000)
    assert.ok(Math.abs(before - Date.parse('2026-12-08T10:00:00.000Z')) < 1000)
  } finally {
    Date.now = real
  }
})
