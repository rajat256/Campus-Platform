import { Router } from 'express'
import {
  listOpenSessions,
  listAttendanceHistory,
  checkIn,
  createSession
} from '../controllers/attendanceController.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()
router.use(requireAuth)

router.get('/sessions', requireRole('student', 'placement_officer', 'admin'), listOpenSessions)
router.get('/history', requireRole('student'), listAttendanceHistory)
router.post('/check-in', requireRole('student'), checkIn)
router.post('/sessions', requireRole('placement_officer', 'admin'), createSession)

export default router
