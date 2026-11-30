export function getSafeExternalUrl(value) {
  if (typeof value !== 'string' || value.length > 2048) return ''

  try {
    const url = new URL(value)
    if (!['http:', 'https:'].includes(url.protocol) || !url.hostname || url.username || url.password) return ''
    return url.href
  } catch {
    return ''
  }
}
