import assert from 'node:assert/strict'
import test from 'node:test'
import { getClientOrigin, getMongoUri } from '../src/config/environment.js'

const variableNames = ['MONGODB_URI', 'MONGO_URI', 'CLIENT_ORIGIN', 'CLIENT_URL']

function withEnvironment(values, callback) {
  const previous = Object.fromEntries(variableNames.map((name) => [name, process.env[name]]))
  for (const name of variableNames) delete process.env[name]
  Object.assign(process.env, values)

  try {
    callback()
  } finally {
    for (const name of variableNames) {
      if (previous[name] === undefined) delete process.env[name]
      else process.env[name] = previous[name]
    }
  }
}

test('environment settings support example names and prefer existing names when both are set', () => {
  withEnvironment({
    MONGO_URI: ' mongodb://example/db ',
    CLIENT_URL: ' https://campus.example.edu '
  }, () => {
    assert.equal(getMongoUri(), 'mongodb://example/db')
    assert.equal(getClientOrigin(), 'https://campus.example.edu')
  })

  withEnvironment({
    MONGODB_URI: 'mongodb://existing/db',
    MONGO_URI: 'mongodb://example/db',
    CLIENT_ORIGIN: 'https://existing.example.edu',
    CLIENT_URL: 'https://campus.example.edu'
  }, () => {
    assert.equal(getMongoUri(), 'mongodb://existing/db')
    assert.equal(getClientOrigin(), 'https://existing.example.edu')
  })
})
