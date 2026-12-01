import assert from 'node:assert/strict'
import test from 'node:test'
import {
  createEmailOtp,
  EMAIL_OTP_TTL_MS,
  LOGIN_EMAIL_OTP_TTL_MS,
  verifyEmailOtp
} from '../src/utils/emailOtp.js'

test('email OTPs accept only the matching code before expiry', () => {
  const now = Date.now()
  const otp = createEmailOtp(now)
  const wrongCode = String((Number(otp.code) + 1) % 1000000).padStart(6, '0')

  assert.match(otp.code, /^\d{6}$/)
  assert.equal(verifyEmailOtp(otp.code, otp.hash, otp.expiresAt, now + 1000), true)
  assert.equal(verifyEmailOtp(wrongCode, otp.hash, otp.expiresAt, now + 1000), false)
  assert.equal(verifyEmailOtp(otp.code, otp.hash, otp.expiresAt, now + EMAIL_OTP_TTL_MS), false)
  const loginOtp = createEmailOtp(now, LOGIN_EMAIL_OTP_TTL_MS)
  assert.equal(verifyEmailOtp(loginOtp.code, loginOtp.hash, loginOtp.expiresAt, now + LOGIN_EMAIL_OTP_TTL_MS - 1), true)
  assert.equal(verifyEmailOtp(loginOtp.code, loginOtp.hash, loginOtp.expiresAt, now + LOGIN_EMAIL_OTP_TTL_MS), false)
  assert.equal(verifyEmailOtp('bad', otp.hash, otp.expiresAt, now), false)
})
