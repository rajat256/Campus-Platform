import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import test from 'node:test'

const backendDirectory = fileURLToPath(new URL('..', import.meta.url))
const seedScript = fileURLToPath(new URL('../src/seed.js', import.meta.url))
const testMongoUri = 'mongodb://127.0.0.1:27017/seed-safety-test'

function runSeed(environment, args = []) {
  return spawnSync(process.execPath, [seedScript, ...args], {
    cwd: backendDirectory,
    env: {
      PATH: process.env.PATH,
      SystemRoot: process.env.SystemRoot,
      MONGODB_URI: testMongoUri,
      ...environment
    },
    encoding: 'utf8',
    timeout: 5000
  })
}

test('demo seed refuses to run in production even with the destructive confirmation flag', () => {
  const result = runSeed({ NODE_ENV: 'production' }, ['--allow-destructive'])
  const output = `${result.stdout}${result.stderr}`

  assert.equal(result.status, 1)
  assert.match(output, /SEED_DISABLED_IN_PRODUCTION/)
  assert.doesNotMatch(output, /seed-safety-test/)
})

test('demo seed requires explicit confirmation before deleting collections', () => {
  const result = runSeed({ NODE_ENV: 'development' })
  const output = `${result.stdout}${result.stderr}`

  assert.equal(result.status, 1)
  assert.match(output, /SEED_CONFIRMATION_REQUIRED/)
  assert.doesNotMatch(output, /seed-safety-test/)
})
