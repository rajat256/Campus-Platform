import { createHmac, randomInt, timingSafeEqual } from 'node:crypto'
import { MFA_ENCRYPTION_KEY } from '../config/secrets.js'

export const EMAIL_OTP_TTL_MS = 10 * 60 * 1000
export const LOGIN_EMAIL_OTP_TTL_MS = 5 * 60 * 1000

export function createEmailOtp(now = Date.now(), ttlMs = EMAIL_OTP_TTL_MS) {
  const code = String(randomInt(100000, 1000000))
  const hash = createHmac('sha256', MFA_ENCRYPTION_KEY).update(code).digest('hex')
  return {
    code,
    hash,
    expiresAt: new Date(now + ttlMs)
  }
}

export function verifyEmailOtp(code, hash, expiresAt, now = Date.now()) {
  if (!/^\d{6}$/.test(String(code)) || !/^[a-f\d]{64}$/i.test(String(hash || ''))) return false

  const expiry = new Date(expiresAt).getTime()
  if (!Number.isFinite(expiry) || expiry <= now) return false

  const expected = Buffer.from(hash, 'hex')
  const actual = Buffer.from(
    createHmac('sha256', MFA_ENCRYPTION_KEY).update(String(code)).digest('hex'),
    'hex'
  )
  return expected.length === actual.length && timingSafeEqual(expected, actual)
}
