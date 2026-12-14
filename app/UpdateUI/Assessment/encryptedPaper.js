/** AES-256-GCM paper from the lobby. The decrypted questions stay in memory only. */

const STORAGE_PREFIX = "medsy-encrypted-paper:"

const bytesFromBase64 = (value) => {
  const binary = atob(String(value || ""))
  const out = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index += 1) out[index] = binary.charCodeAt(index)
  return out
}

export const rememberEncryptedPaper = (assessmentId, packed) => {
  if (!assessmentId || !packed?.ciphertext || !packed?.nonce) return
  try {
    sessionStorage.setItem(`${STORAGE_PREFIX}${assessmentId}`, JSON.stringify({
      ciphertext: packed.ciphertext,
      nonce: packed.nonce,
      paperVersion: packed.paperVersion || "",
    }))
  } catch {
    /* a full session must not block the lobby */
  }
}

export const readEncryptedPaper = (assessmentId) => {
  if (!assessmentId) return null
  try {
    const raw = sessionStorage.getItem(`${STORAGE_PREFIX}${assessmentId}`)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export async function decryptQuestionRows(paperKey, packed) {
  const key = await crypto.subtle.importKey(
    "raw",
    bytesFromBase64(paperKey),
    "AES-GCM",
    false,
    ["decrypt"],
  )
  const clear = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: bytesFromBase64(packed.nonce) },
    key,
    bytesFromBase64(packed.ciphertext),
  )
  const rows = JSON.parse(new TextDecoder().decode(clear))
  return Array.isArray(rows) ? rows : []
}
