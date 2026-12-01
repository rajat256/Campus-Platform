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

let frontend
let shutdownStarted = false
let startupTimeout

function pipeOutput(proc, prefix, colorCode, onLine) {
  let pending = ''
  proc.stdout.on('data', (data) => {
    const output = pending + data.toString()
    const segments = output.split('\n')
    pending = segments.pop()
    const lines = segments.map((line) => line.replace(/\r$/, '')).filter(Boolean)
    lines.forEach((line) => {
      console.log(`${colorCode}[${prefix}]\x1b[0m ${line}`)
      onLine?.(line)
    })
  })

  proc.stdout.on('end', () => {
    const line = pending.trim()
    if (line) {
      console.log(`${colorCode}[${prefix}]\x1b[0m ${line}`)
      onLine?.(line)
    }
  })

  proc.stderr.on('data', (data) => {
    const lines = data.toString().split('\n').filter(Boolean)
    lines.forEach((line) => {
      console.error(`\x1b[31m[${prefix} ERR]\x1b[0m ${line}`)
    })
  })
}

function shutdown(exitCode = 0) {
  if (shutdownStarted) return
  shutdownStarted = true
  clearTimeout(startupTimeout)
  console.log('\n\x1b[33m%s\x1b[0m', 'Shutting down CampusConnect servers...')
  backend.kill()
  frontend?.kill()
  process.exit(exitCode)
}

function startFrontend() {
  if (frontend || shutdownStarted) return
  clearTimeout(startupTimeout)

  frontend = spawn(npmCmd, ['run', 'dev'], {
    cwd: path.join(__dirname, 'frontend'),
    stdio: 'pipe',
    shell: true
  })

  pipeOutput(frontend, 'FRONTEND', '\x1b[34m')
  frontend.once('error', (error) => {
    console.error(`\x1b[31m[FRONTEND ERR]\x1b[0m ${error.message}`)
    shutdown(1)
  })
}

pipeOutput(backend, 'BACKEND', '\x1b[32m', (line) => {
  if (/CampusConnect API listening on port \d+/.test(line)) {
    startFrontend()
  }
})

startupTimeout = setTimeout(() => {
  console.error('\x1b[31m[BACKEND ERR]\x1b[0m API did not become ready within 30 seconds.')
  shutdown(1)
}, 30000)

backend.once('error', (error) => {
  console.error(`\x1b[31m[BACKEND ERR]\x1b[0m ${error.message}`)
  shutdown(1)
})

backend.once('exit', (code, signal) => {
  if (shutdownStarted) return
  if (!frontend) {
    console.error(`\x1b[31m[BACKEND ERR]\x1b[0m API exited before becoming ready (code ${code ?? 'unknown'}, signal ${signal ?? 'none'}).`)
    shutdown(1)
  }
})

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
