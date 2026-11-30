import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath, pathToFileURL } from 'node:url'
import test from 'node:test'

const backendDirectory = fileURLToPath(new URL('..', import.meta.url))
const appModule = pathToFileURL(fileURLToPath(new URL('../src/app.js', import.meta.url))).href

test('production API rejects requests that do not arrive over trusted HTTPS', () => {
  const script = `
    const { default: app } = await import(${JSON.stringify(appModule)})
    const server = app.listen(0, '127.0.0.1', async () => {
      try {
        const response = await fetch('http://127.0.0.1:' + server.address().port + '/api/health')
        console.log(JSON.stringify({ status: response.status, code: (await response.json()).code }))
      } finally {
        server.closeAllConnections()
        server.close()
      }
    })
  `
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', script], {
    cwd: backendDirectory,
    env: {
      PATH: process.env.PATH,
      SystemRoot: process.env.SystemRoot,
      NODE_ENV: 'production',
      TRUST_PROXY_HOPS: '1',
      CLIENT_ORIGIN: 'https://campus.example.edu',
      JWT_SECRET: 'j'.repeat(32),
      MFA_ENCRYPTION_KEY: 'm'.repeat(32)
    },
    encoding: 'utf8',
    timeout: 10000
  })

  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /"status":426,"code":"HTTPS_REQUIRED"/)
})
