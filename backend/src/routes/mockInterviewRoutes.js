import { Router } from 'express'
import {
  createMockInterview,
  listManagedMockInterviews,
  listMockInterviewStudents,
  updateMockInterview
} from '../controllers/studentExtrasController.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { body } from 'express-validator'
import { validateRequest } from '../middleware/validate.js'

const router = Router()
router.use(requireAuth, requireRole('placement_officer', 'faculty_mentor', 'admin'))

router.get('/', listManagedMockInterviews)
router.get('/students', listMockInterviewStudents)
router.post(
  '/',
  [
    body('studentId').isString().trim().notEmpty().withMessage('Student ID is required'),
    body('title').isString().trim().isLength({ min: 1, max: 120 }).withMessage('Interview title must be between 1 and 120 characters'),
    body('scheduledAt').isISO8601().withMessage('A valid interview date is required'),
    validateRequest
  ],
  createMockInterview
)
router.patch(
  '/:id',
  [
    body('score').optional().isFloat({ min: 0, max: 100 }).withMessage('Score must be between 0 and 100'),
    body('feedback').optional().isString().isLength({ max: 3000 }).withMessage('Feedback cannot exceed 3000 characters'),
    body('status').optional().isIn(['pending', 'completed', 'cancelled']).withMessage('Invalid interview status'),
    validateRequest
  ],
  updateMockInterview
)

export default router
