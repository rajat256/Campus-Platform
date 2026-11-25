import 'dotenv/config'
import { createServer } from 'node:http'
import { Server as SocketServer } from 'socket.io'
import app from './app.js'
import { connectDatabase } from './config/db.js'
import { initializeSocket } from './sockets/socketManager.js'
import { startDeadlineReminderJob } from './jobs/deadlineReminderJob.js'

const port = Number(process.env.PORT || 5000)
const httpServer = createServer(app)

const io = new SocketServer(httpServer, {
  cors: {
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials: true
  }
})

// Initialize Socket.io lifecycle
initializeSocket(io)
app.set('io', io)

// Graceful error handler for port collisions
httpServer.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`\n❌ Error: Port ${port} is already in use by another process.`)
    console.error(`   To free port ${port} in PowerShell, run:`)
    console.error(`   Stop-Process -Id (Get-NetTCPConnection -LocalPort ${port}).OwningProcess -Force\n`)
    process.exit(1)
  } else {
    console.error('Server error:', error)
  }
})

// Clean socket shutdown on exit
process.on('SIGINT', () => {
  httpServer.close(() => process.exit(0))
})
process.on('SIGTERM', () => {
  httpServer.close(() => process.exit(0))
})

// Listen immediately so health check and routes bind instantly
httpServer.listen(port, () => {
  console.log(`🚀 CampusConnect API listening on http://localhost:${port}`)

  connectDatabase()
    .then(connected => {
      if (connected) {
        console.log('📦 Connected to MongoDB Atlas / persistent database')
        startDeadlineReminderJob(io)
      } else {
        console.warn('⚠️  MongoDB URI not connected; ready for MongoDB Atlas connection')
      }
    })
    .catch(error => {
      console.warn('Database initialization warning:', error.message)
    })
})

export { httpServer, app, io }
