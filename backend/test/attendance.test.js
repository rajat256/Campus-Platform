import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { checkIn, createSession } from '../src/controllers/attendanceController.js'
import { store } from '../src/store.js'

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

test('attendance session creation generates an eight-digit code and stores only its hash', async () => {
  const previousSessions = store.attendanceSessions
  store.attendanceSessions = []
  const response = createResponse()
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

test('attendance session creation rejects an expiry before the scheduled start', async () => {
  const response = createResponse()
  const now = Date.now()
  let receivedError

  await createSession({
    body: {
      title: 'Placement workshop',
      sessionDate: new Date(now + 2 * 60 * 60 * 1000).toISOString(),
      closesAt: new Date(now + 60 * 60 * 1000).toISOString()
    },
    user: { _id: 'test-officer' }
  }, response, (error) => { receivedError = error })

  assert.equal(receivedError.statusCode, 400)
  assert.equal(receivedError.message, 'The code expiry must be after the session start time.')
})

test('attendance code is rejected before the scheduled session start', async () => {
  const previousSessions = store.attendanceSessions
  const code = '12345678'
  const now = Date.now()
  store.attendanceSessions = [{
    _id: 'test-session',
    title: 'Placement workshop',
    sessionDate: new Date(now + 60 * 1000).toISOString(),
    closesAt: new Date(now + 60 * 60 * 1000).toISOString(),
    codeHash: createHash('sha256').update(code).digest('hex'),
    attendance: []
  }]
  let receivedError

  try {
    await checkIn({
      body: { sessionCode: code, uniqueNumber: 'CSE2024001' },
      user: { _id: 'user-arjun' }
    }, createResponse(), (error) => { receivedError = error })

    assert.equal(receivedError.statusCode, 400)
    assert.equal(receivedError.message, 'This attendance session has not started yet.')
  } finally {
    store.attendanceSessions = previousSessions
  }
})
