import assert from 'node:assert/strict'
import test from 'node:test'
import { verifyMfaLogin } from '../src/controllers/authController.js'
import { createMfaChallengeToken } from '../src/middleware/auth.js'
import { store } from '../src/store.js'
import { createEmailOtp } from '../src/utils/emailOtp.js'

function createResponse() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code
      return this
    },
    json(body) {
      this.body = body
      return this
    }
  }
}

test('email MFA login consumes a valid one-time code and returns a safe session', async () => {
  const previousUsers = store.users
  const otp = createEmailOtp()
  const user = {
    _id: 'user-email-mfa-test',
    id: 'user-email-mfa-test',
    name: 'Email MFA Student',
    email: 'email-mfa@example.edu',
    role: 'student',
    mfaEnabled: true,
    mfaMethod: 'email',
    mfaEmailCodeHash: otp.hash,
    mfaEmailCodeExpiresAt: otp.expiresAt
  }
  store.users = [user]

  try {
    const response = createResponse()
    await verifyMfaLogin({
      body: {
        challengeToken: createMfaChallengeToken(user),
        code: otp.code
      }
    }, response, (error) => { throw error })

    assert.equal(response.statusCode, 200)
    assert.ok(response.body.data.token)
    assert.equal(user.mfaEmailCodeHash, undefined)
    assert.doesNotMatch(JSON.stringify(response.body), new RegExp(otp.hash))
  } finally {
    store.users = previousUsers
  }
})
