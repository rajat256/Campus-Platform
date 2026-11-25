import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'

import authRoutes from './routes/authRoutes.js'
import studentRoutes from './routes/studentRoutes.js'
import companyRoutes from './routes/companyRoutes.js'
import driveRoutes from './routes/driveRoutes.js'
import applicationRoutes from './routes/applicationRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import notificationRoutes from './routes/notificationRoutes.js'
import prepRoutes from './routes/prepRoutes.js'
import roundRoutes from './routes/roundRoutes.js'
import studentExtrasRoutes from './routes/studentExtrasRoutes.js'
import attendanceRoutes from './routes/attendanceRoutes.js'
import mockInterviewRoutes from './routes/mockInterviewRoutes.js'
import accountRoutes from './routes/accountRoutes.js'
import { notFoundHandler, errorHandler } from './middleware/error.js'

const app = express()

// Security Headers & Cross-Origin Configuration
app.use(helmet())
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  credentials: true
}))
app.use(cookieParser())
app.use(express.json({ limit: '5mb' }))
app.use(express.urlencoded({ extended: true, limit: '5mb' }))

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    service: 'campusconnect-api',
    status: 'healthy',
    timestamp: new Date().toISOString()
  })
})

// Route Mounting
app.use('/api/auth', authRoutes)
app.use('/api/students', studentRoutes)
app.use('/api/companies', companyRoutes)
app.use('/api/drives', driveRoutes)
app.use('/api/applications', applicationRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/preparation', prepRoutes)
app.use('/api/rounds', roundRoutes)
app.use('/api/students', studentExtrasRoutes)
app.use('/api/attendance', attendanceRoutes)
app.use('/api/mock-interviews', mockInterviewRoutes)
app.use('/api/account', accountRoutes)

// Centralized error and 404 handling
app.use(notFoundHandler)
app.use(errorHandler)

export default app
