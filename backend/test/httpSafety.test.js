import assert from 'node:assert/strict'
import { once } from 'node:events'
import test from 'node:test'
import app from '../src/app.js'
import { errorHandler, notFoundHandler } from '../src/middleware/error.js'
import { validateJsonObject } from '../src/middleware/validate.js'

test('HTTP middleware applies security headers, request IDs, body validation, rate limits, and safe 404s', async () => {
  const server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const baseUrl = `http://127.0.0.1:${server.address().port}`

  try {
    const health = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'http://localhost:5173' }
    })
    assert.equal(health.status, 200)
    assert.ok(health.headers.get('x-request-id'))
    assert.equal(health.headers.get('x-content-type-options'), 'nosniff')
    assert.equal(health.headers.get('x-powered-by'), null)
    assert.equal(health.headers.get('cache-control'), 'no-store')
    assert.match(health.headers.get('content-security-policy') || '', /default-src 'self'/)
    assert.match(health.headers.get('strict-transport-security') || '', /max-age=31536000/)
    assert.equal(health.headers.get('access-control-allow-origin'), 'http://localhost:5173')
    assert.notEqual(health.headers.get('access-control-allow-credentials'), 'true')

    const arrayBody = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '[]'
    })
    assert.equal(arrayBody.status, 400)
    assert.equal((await arrayBody.json()).message, 'Request body must be a JSON object.')

    const malformedBody = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{invalid'
    })
    assert.equal(malformedBody.status, 400)
    assert.equal((await malformedBody.json()).message, 'Malformed JSON request body.')

    const invalidLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'not-an-email', password: 'must-not-be-echoed' })
    })
    assert.equal(invalidLogin.status, 400)
    const validationResponse = await invalidLogin.json()
    assert.doesNotMatch(JSON.stringify(validationResponse), /must-not-be-echoed/)
    assert.ok(validationResponse.errors.some((validationError) => validationError.field === 'email'))

    const injectionLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: { $ne: null }, password: 'must-not-be-echoed' })
    })
    assert.equal(injectionLogin.status, 400)
    assert.doesNotMatch(JSON.stringify(await injectionLogin.json()), /must-not-be-echoed/)

    const oversizedPassword = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Student',
        email: 'test@example.edu',
        password: '😀'.repeat(19)
      })
    })
    assert.equal(oversizedPassword.status, 400)
    assert.match(JSON.stringify(await oversizedPassword.json()), /72 UTF-8 bytes/)

    for (let attempt = 0; attempt < 7; attempt += 1) {
      const response = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'not-an-email', password: '' })
      })
      assert.equal(response.status, 400)
    }

    const limited = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'not-an-email', password: '' })
    })
    assert.equal(limited.status, 429)

    const notFound = await fetch(`${baseUrl}/api/missing?token=must-not-be-echoed`)
    assert.equal(notFound.status, 404)
    assert.equal((await notFound.json()).message, 'API route not found.')
  } finally {
    server.closeAllConnections()
    await new Promise((resolve) => server.close(resolve))
  }
})

test('unexpected server errors do not expose internal messages', () => {
  const originalConsoleError = console.error
  let responseBody
  let responseStatus
  const response = {
    headersSent: false,
    status(code) {
      responseStatus = code
      return this
    },
    json(body) {
      responseBody = body
      return this
    }
  }

  console.error = () => {}
  try {
    errorHandler(
      new Error('database connection string with credentials'),
      { requestId: 'test-request', method: 'GET', path: '/api/private' },
      response,
      assert.fail
    )
  } finally {
    console.error = originalConsoleError
  }

  assert.equal(responseStatus, 500)
  assert.equal(responseBody.message, 'Internal server error.')
  assert.doesNotMatch(JSON.stringify(responseBody), /credentials|connection string/)
})

test('404 responses do not echo query-string contents', () => {
  let responseBody
  let responseStatus
  const response = {
    status(code) {
      responseStatus = code
      return this
    },
    json(body) {
      responseBody = body
      return this
    }
  }

  notFoundHandler({ method: 'GET', originalUrl: '/api/missing?token=secret' }, response)
  assert.equal(responseStatus, 404)
  assert.doesNotMatch(JSON.stringify(responseBody), /secret/)
})

test('request body validator rejects non-object JSON payloads', () => {
  let responseStatus
  let responseBody
  const response = {
    status(code) {
      responseStatus = code
      return this
    },
    json(body) {
      responseBody = body
      return this
    }
  }

  validateJsonObject({ body: ['unexpected'] }, response, assert.fail)
  assert.equal(responseStatus, 400)
  assert.equal(responseBody.success, false)
})
