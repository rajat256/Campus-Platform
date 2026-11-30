import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath, pathToFileURL } from 'node:url'
import test from 'node:test'

const backendDirectory = fileURLToPath(new URL('..', import.meta.url))
const secretsModule = fileURLToPath(new URL('../src/config/secrets.js', import.meta.url))

function importSecrets(environment) {
  return spawnSync(process.execPath, ['--input-type=module', '-e', `import('${pathToFileURL(secretsModule).href}')`], {
    cwd: backendDirectory,
    env: {
      PATH: process.env.PATH,
      SystemRoot: process.env.SystemRoot,
      NODE_ENV: 'production',
      JWT_SECRET: 'j'.repeat(32),
      ...environment
    },
    encoding: 'utf8',
    timeout: 5000
  })
}

test('production requires a separate strong MFA encryption key', () => {
  const result = importSecrets({})
  assert.notEqual(result.status, 0)
  assert.match(result.stderr, /MFA_ENCRYPTION_KEY of at least 32 bytes/)

  const placeholder = importSecrets({ MFA_ENCRYPTION_KEY: 'replace-'.padEnd(32, 'x') })
  assert.notEqual(placeholder.status, 0)
  assert.match(placeholder.stderr, /MFA_ENCRYPTION_KEY of at least 32 bytes/)
})
