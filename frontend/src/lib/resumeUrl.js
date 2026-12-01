import { getSafeExternalUrl } from './safeUrl.js'

const supportedMimeTypes = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
])

function parseResumeDataUrl(resumeUrl) {
  if (typeof resumeUrl !== 'string') return null
  const match = /^data:([^;,]+);base64,([a-z\d+/=\s]+)$/i.exec(resumeUrl)
  if (!match) return null

  const mimeType = match[1].toLowerCase()
  if (!supportedMimeTypes.has(mimeType)) return null

  const base64 = match[2].replace(/\s/g, '')
  const validBase64 = /^(?:[a-z\d+/]{4})*(?:[a-z\d+/]{2}==|[a-z\d+/]{3}=)?$/i.test(base64)
  return validBase64 ? { mimeType, base64 } : null
}

export function createResumeViewUrl(resumeUrl) {
  if (typeof resumeUrl !== 'string') return ''
  if (!resumeUrl.startsWith('data:')) return getSafeExternalUrl(resumeUrl)

  const parsed = parseResumeDataUrl(resumeUrl)
  if (!parsed) return ''
  const binary = atob(parsed.base64)
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0))
  return URL.createObjectURL(new Blob([bytes], { type: parsed.mimeType }))
}

export function isSupportedResumeUrl(resumeUrl) {
  if (typeof resumeUrl !== 'string') return false
  if (resumeUrl.startsWith('data:')) return Boolean(parseResumeDataUrl(resumeUrl))
  return Boolean(getSafeExternalUrl(resumeUrl))
}
