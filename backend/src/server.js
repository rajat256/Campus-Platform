import './config/loadEnvironment.js'
import { createServer } from 'node:http'
import { Server as SocketServer } from 'socket.io'
import app from './app.js'
import { connectDatabase, disconnectDatabase } from './config/db.js'
import { initializeSocket } from './sockets/socketManager.js'
import { startDeadlineReminderJob } from './jobs/deadlineReminderJob.js'
import { getClientOrigin } from './config/environment.js'

const port = Number(process.env.PORT || 5000)
const httpServer = createServer(app)

const io = new SocketServer(httpServer, {
  cors: {
    origin: getClientOrigin() || 'http://localhost:5173',
    credentials: false
  }
})

// Initialize Socket.io lifecycle
initializeSocket(io)
app.set('io', io)

let deadlineReminderTask
let shutdownStarted = false
const configuredShutdownTimeoutMs = Number(process.env.SHUTDOWN_TIMEOUT_MS)
const shutdownTimeoutMs = Number.isSafeInteger(configuredShutdownTimeoutMs) && configuredShutdownTimeoutMs > 0
  ? configuredShutdownTimeoutMs
  : 10000

export async function shutdown(reason, exitCode = 0) {
  if (shutdownStarted) return
  shutdownStarted = true
  console.info(JSON.stringify({ event: 'shutdown_started', reason }))

  const forceExitTimer = setTimeout(() => {
    console.error('Graceful shutdown timed out.')
    process.exit(1)
  }, shutdownTimeoutMs)

  try {
    deadlineReminderTask?.stop()
    await new Promise((resolve) => io.close(resolve))
    await disconnectDatabase()
    process.exitCode = exitCode
  } catch (error) {
    console.error(JSON.stringify({
      event: 'shutdown_failed',
      errorName: error.name || 'Error'
    }))
    process.exitCode = 1
  } finally {
    clearTimeout(forceExitTimer)
  }
}

httpServer.on('error', (error) => {
  console.error(JSON.stringify({
    event: 'http_server_error',
    code: error.code || 'UNKNOWN',
    errorName: error.name || 'Error'
  }))
  void shutdown('http_server_error', 1)
})

process.once('SIGINT', () => {
  void shutdown('SIGINT')
})
process.once('SIGTERM', () => {
  void shutdown('SIGTERM')
})

process.on('unhandledRejection', (reason) => {
  console.error(JSON.stringify({
    event: 'unhandled_rejection',
    errorName: reason instanceof Error ? reason.name : typeof reason
  }))
  void shutdown('unhandled_rejection', 1)
})

process.on('uncaughtException', (error) => {
  console.error(JSON.stringify({
    event: 'uncaught_exception',
    errorName: error.name || 'Error',
    stack: error.stack
  }))
  void shutdown('uncaught_exception', 1)
})

async function startServer() {
  const connected = await connectDatabase()
  if (shutdownStarted) {
    if (connected) await disconnectDatabase()
    return
  }
  if (!connected && process.env.NODE_ENV === 'production') {
    throw new Error('Production requires an active database connection.')
  }
  if (connected) deadlineReminderTask = startDeadlineReminderJob(io)

  httpServer.listen(port, () => {
    console.info(`CampusConnect API listening on port ${port}`)
  })
}

startServer().catch((error) => {
  console.error(JSON.stringify({
    event: 'startup_failed',
    errorName: error.name || 'Error',
    stack: error.stack
  }))
  void shutdown('startup_failed', 1)
})

export { httpServer, app, io }
