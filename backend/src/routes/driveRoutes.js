import { Router } from 'express'
import { body } from 'express-validator'
import {
  getDrives,
  getDriveById,
  createDrive,
  updateDrive,
  publishDrive,
  closeDrive,
  archiveDrive,
  cancelDrive,
  getEligibleStudents
} from '../controllers/driveController.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { validateRequest } from '../middleware/validate.js'

const router = Router()

router.use(requireAuth)

// Common / discovery
router.get('/', getDrives)
router.get('/:id', getDriveById)

// Placement officer & admin management
router.post(
  '/',
  requireRole('placement_officer', 'recruiter', 'admin'),
  [
    body('company').notEmpty().withMessage('Company ID is required'),
    body('title').trim().notEmpty().withMessage('Job title is required'),
    body('description').trim().notEmpty().withMessage('Drive description is required'),
    body('employmentType').optional().isIn(['Full-time', 'Internship', 'Internship + PPO', 'Contract'])
      .withMessage('Invalid employment type'),
    body('deadline').isISO8601().withMessage('Valid deadline date is required'),
    validateRequest
  ],
  createDrive
)

router.put('/:id', requireRole('placement_officer', 'recruiter', 'admin'), updateDrive)
router.delete('/:id', requireRole('placement_officer', 'recruiter', 'admin'), archiveDrive)
router.patch('/:id/publish', requireRole('placement_officer', 'recruiter', 'admin'), publishDrive)
router.patch('/:id/close', requireRole('placement_officer', 'recruiter', 'admin'), closeDrive)
router.patch('/:id/cancel', requireRole('placement_officer', 'recruiter', 'admin'), cancelDrive)
router.get('/:id/eligible-students', requireRole('placement_officer', 'recruiter', 'admin'), getEligibleStudents)

export default router
