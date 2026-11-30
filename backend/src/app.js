import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { apiRateLimiter } from './middleware/rateLimit.js'
import requestLogger from './middleware/requestLogger.js'
import { validateJsonObject } from './middleware/validate.js'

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
import { getClientOrigin } from './config/environment.js'

const app = express()
app.disable('x-powered-by')

const trustProxyHops = process.env.TRUST_PROXY_HOPS === undefined
  ? 0
  : Number(process.env.TRUST_PROXY_HOPS)
if (!Number.isInteger(trustProxyHops) || trustProxyHops < 0) {
  throw new Error('TRUST_PROXY_HOPS must be a non-negative integer.')
}
if (process.env.NODE_ENV === 'production' && trustProxyHops < 1) {
  throw new Error('Production requires TRUST_PROXY_HOPS to trust the TLS-terminating reverse proxy.')
}
app.set('trust proxy', trustProxyHops)

const clientOrigin = getClientOrigin() || (
  process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5173'
)
if (!clientOrigin) {
  throw new Error('CLIENT_ORIGIN or CLIENT_URL must be configured in production.')
}

// Security Headers & Cross-Origin Configuration
app.use(requestLogger)
app.use(helmet({
  strictTransportSecurity: { maxAge: 31536000, includeSubDomains: true }
}))
app.use(cors({
  origin: clientOrigin,
  credentials: false,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store')
  if (process.env.NODE_ENV === 'production' && !req.secure) {
    return res.status(426).json({
      success: false,
      code: 'HTTPS_REQUIRED',
      error: 'HTTPS is required.',
      message: 'HTTPS is required.'
    })
  }
  return next()
})
app.use('/api', apiRateLimiter)
app.use(express.json({ limit: '5mb' }))
app.use(express.urlencoded({ extended: true, limit: '5mb' }))
app.use('/api', validateJsonObject)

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
