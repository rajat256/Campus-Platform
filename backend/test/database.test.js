import test from 'node:test'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'
import User from '../src/models/User.js'
import StudentProfile from '../src/models/StudentProfile.js'
import Application from '../src/models/Application.js'
import AttendanceSession from '../src/models/AttendanceSession.js'
import Company from '../src/models/Company.js'
import InterviewRound from '../src/models/InterviewRound.js'
import PreparationProgress from '../src/models/PreparationProgress.js'
import { isDatabaseConnected } from '../src/config/db.js'

function hasUniqueIndex(model, expectedKeys) {
  return model.schema.indexes().some(([keys, options]) => (
    options.unique === true &&
    JSON.stringify(Object.keys(keys).sort()) === JSON.stringify([...expectedKeys].sort())
  ))
}

test('database outages do not silently select the in-memory store when MongoDB is configured', () => {
  const previousUri = process.env.MONGODB_URI
  const previousMongoAlias = process.env.MONGO_URI
  const previousEnvironment = process.env.NODE_ENV

  try {
    process.env.NODE_ENV = 'test'
    process.env.MONGO_URI = 'mongodb://127.0.0.1:27017/campusconnect-test'
    delete process.env.MONGODB_URI
    if (mongoose.connection.readyState !== 1) {
      assert.throws(
        () => isDatabaseConnected(),
        (error) => error.statusCode === 503 && error.message === 'Database temporarily unavailable.'
      )
    }

    delete process.env.MONGODB_URI
    delete process.env.MONGO_URI
    assert.equal(isDatabaseConnected(), false)
  } finally {
    if (previousUri === undefined) delete process.env.MONGODB_URI
    else process.env.MONGODB_URI = previousUri

    if (previousMongoAlias === undefined) delete process.env.MONGO_URI
    else process.env.MONGO_URI = previousMongoAlias

    if (previousEnvironment === undefined) delete process.env.NODE_ENV
    else process.env.NODE_ENV = previousEnvironment
  }
})

test('models retain uniqueness indexes for account and relationship constraints', () => {
  assert.equal(hasUniqueIndex(User, ['email']), true)
  assert.equal(hasUniqueIndex(StudentProfile, ['user']), true)
  assert.equal(hasUniqueIndex(StudentProfile, ['rollNumber']), true)
  assert.equal(hasUniqueIndex(Application, ['student', 'drive']), true)
  assert.equal(hasUniqueIndex(AttendanceSession, ['codeHash']), true)
  assert.equal(hasUniqueIndex(Company, ['name']), true)
  assert.equal(hasUniqueIndex(InterviewRound, ['drive', 'roundNumber']), true)
  assert.equal(hasUniqueIndex(PreparationProgress, ['student', 'resource']), true)
})
