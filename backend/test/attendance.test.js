import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { createSession } from '../src/controllers/attendanceController.js'
import { store } from '../src/store.js'

test('attendance session creation generates an eight-digit code and stores only its hash', async () => {
  const previousSessions = store.attendanceSessions
  store.attendanceSessions = []
  const response = {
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
  const now = Date.now()

  try {
    await createSession({
      body: {
        title: 'Placement workshop',
        sessionDate: new Date(now).toISOString(),
        closesAt: new Date(now + 60 * 60 * 1000).toISOString()
      },
      user: { _id: 'test-officer' }
    }, response, (error) => { throw error })

    const code = response.body.data.sessionCode
    assert.match(code, /^\d{8}$/)
    assert.equal(response.statusCode, 201)
    assert.equal(
      store.attendanceSessions[0].codeHash,
      createHash('sha256').update(code).digest('hex')
    )
    assert.equal(store.attendanceSessions[0].sessionCode, undefined)
  } finally {
    store.attendanceSessions = previousSessions
  }
})
