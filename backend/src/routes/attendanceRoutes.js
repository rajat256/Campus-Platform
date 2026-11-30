import { Router } from 'express'
import {
  listOpenSessions,
  listAttendanceHistory,
  checkIn,
  createSession
} from '../controllers/attendanceController.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { body } from 'express-validator'
import { allowOnlyBodyFields, validateRequest } from '../middleware/validate.js'

const router = Router()
router.use(requireAuth)

router.get('/sessions', requireRole('student', 'placement_officer', 'admin'), listOpenSessions)
router.get('/history', requireRole('student'), listAttendanceHistory)
router.post(
  '/check-in',
  requireRole('student'),
  allowOnlyBodyFields(['sessionCode', 'uniqueNumber']),
  [
    body('sessionCode').isString().trim().isLength({ min: 6, max: 12 }).withMessage('A valid session code is required'),
    body('uniqueNumber').isString().trim().isLength({ min: 2, max: 40 }).withMessage('A valid unique number is required'),
    validateRequest
  ],
  checkIn
)
router.post(
  '/sessions',
  requireRole('placement_officer', 'admin'),
  allowOnlyBodyFields(['title', 'sessionDate', 'closesAt']),
  [
    body('title').isString().trim().isLength({ min: 1, max: 120 }).withMessage('Session title must be between 1 and 120 characters'),
    body('sessionDate').isISO8601().withMessage('A valid session date is required'),
    body('closesAt').isISO8601().withMessage('A valid closing date is required'),
    validateRequest
  ],
  createSession
)

export default router
