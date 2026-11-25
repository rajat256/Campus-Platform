import { spawn } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

console.log('\x1b[36m%s\x1b[0m', '═══════════════════════════════════════════════════════════')
console.log('\x1b[35m%s\x1b[0m', '   ✦ Starting CampusConnect Smart Placement Ecosystem ✦    ')
console.log('\x1b[36m%s\x1b[0m', '═══════════════════════════════════════════════════════════\n')

const isWindows = process.platform === 'win32'
const npmCmd = isWindows ? 'npm.cmd' : 'npm'

const backend = spawn(npmCmd, ['run', 'dev'], {
  cwd: path.join(__dirname, 'backend'),
  stdio: 'pipe',
  shell: true
})

const frontend = spawn(npmCmd, ['run', 'dev'], {
  cwd: path.join(__dirname, 'frontend'),
  stdio: 'pipe',
  shell: true
})

function pipeOutput(proc, prefix, colorCode) {
  proc.stdout.on('data', (data) => {
    const lines = data.toString().split('\n').filter(Boolean)
    lines.forEach((line) => {
      console.log(`${colorCode}[${prefix}]\x1b[0m ${line}`)
    })
  })

  proc.stderr.on('data', (data) => {
    const lines = data.toString().split('\n').filter(Boolean)
    lines.forEach((line) => {
      console.error(`\x1b[31m[${prefix} ERR]\x1b[0m ${line}`)
    })
  })
}

pipeOutput(backend, 'BACKEND', '\x1b[32m')
pipeOutput(frontend, 'FRONTEND', '\x1b[34m')

function shutdown() {
  console.log('\n\x1b[33m%s\x1b[0m', 'Shutting down CampusConnect servers...')
  backend.kill()
  frontend.kill()
  process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
