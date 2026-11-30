import assert from 'node:assert/strict'
import test from 'node:test'
import { addCandidatesToRound } from '../src/controllers/roundController.js'
import { listManagedMockInterviews } from '../src/controllers/studentExtrasController.js'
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

function assertUserSecretsAreOmitted(response) {
  assert.doesNotMatch(
    JSON.stringify(response),
    /secret-hash|encrypted-secret|pending-secret|reset-token/
  )
}

test('mock interview responses omit authentication secrets from in-memory students', async () => {
  const previous = {
    nodeEnvironment: process.env.NODE_ENV,
    mongoUri: process.env.MONGODB_URI,
    mongoAlias: process.env.MONGO_URI,
    users: store.users,
    mockInterviews: store.mockInterviews
  }
  const student = {
    _id: 'student-mock-interview-secret-test',
    id: 'student-mock-interview-secret-test',
    name: 'Private Student',
    email: 'private@example.edu',
    passwordHash: 'secret-hash',
    mfaSecret: 'encrypted-secret',
    pendingMfaSecret: 'pending-secret',
    passwordResetToken: 'reset-token'
  }
  process.env.NODE_ENV = 'test'
  delete process.env.MONGODB_URI
  delete process.env.MONGO_URI
  store.users = [student]
  store.mockInterviews = [{ _id: 'interview-secret-test', student: student._id, scheduledAt: new Date() }]

  try {
    const response = createResponse()
    await listManagedMockInterviews({ query: {} }, response, (error) => { throw error })

    assert.equal(response.statusCode, 200)
    assertUserSecretsAreOmitted(response.body)
  } finally {
    store.users = previous.users
    store.mockInterviews = previous.mockInterviews
    if (previous.mongoUri === undefined) delete process.env.MONGODB_URI
    else process.env.MONGODB_URI = previous.mongoUri
    if (previous.mongoAlias === undefined) delete process.env.MONGO_URI
    else process.env.MONGO_URI = previous.mongoAlias
    if (previous.nodeEnvironment === undefined) delete process.env.NODE_ENV
    else process.env.NODE_ENV = previous.nodeEnvironment
  }
})

test('round responses omit authentication secrets from in-memory candidates', async () => {
  const previous = {
    nodeEnvironment: process.env.NODE_ENV,
    mongoUri: process.env.MONGODB_URI,
    mongoAlias: process.env.MONGO_URI,
    rounds: store.rounds,
    applications: store.applications
  }
  process.env.NODE_ENV = 'test'
  delete process.env.MONGODB_URI
  delete process.env.MONGO_URI
  store.rounds = [{ _id: 'round-secret-test', id: 'round-secret-test', candidates: [] }]
  store.applications = [{
    _id: 'application-secret-test',
    id: 'application-secret-test',
    student: {
      _id: 'student-round-secret-test',
      name: 'Private Student',
      email: 'private@example.edu',
      passwordHash: 'secret-hash',
      mfaSecret: 'encrypted-secret',
      pendingMfaSecret: 'pending-secret',
      passwordResetToken: 'reset-token'
    }
  }]

  try {
    const response = createResponse()
    await addCandidatesToRound({
      params: { roundId: 'round-secret-test' },
      body: { applicationIds: ['application-secret-test'] }
    }, response, (error) => { throw error })

    assert.equal(response.statusCode, 200)
    assertUserSecretsAreOmitted(response.body)
  } finally {
    store.rounds = previous.rounds
    store.applications = previous.applications
    if (previous.mongoUri === undefined) delete process.env.MONGODB_URI
    else process.env.MONGODB_URI = previous.mongoUri
    if (previous.mongoAlias === undefined) delete process.env.MONGO_URI
    else process.env.MONGO_URI = previous.mongoAlias
    if (previous.nodeEnvironment === undefined) delete process.env.NODE_ENV
    else process.env.NODE_ENV = previous.nodeEnvironment
  }
})
