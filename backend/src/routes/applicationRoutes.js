import { Router } from 'express'
import { body } from 'express-validator'
import {
  getApplications,
  getApplicationById,
  updateApplicationStatus,
  bulkShortlist,
  exportApplicationsCSV
} from '../controllers/applicationController.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { validateRequest } from '../middleware/validate.js'

const router = Router()

// Officer / Admin candidate application management
router.use(requireAuth, requireRole('placement_officer', 'recruiter', 'admin'))

router.get('/', getApplications)
router.get('/export', exportApplicationsCSV)
router.get('/:id', getApplicationById)

router.patch(
  '/:id/status',
  [
    body('status').isIn([
      'applied',
      'under_review',
      'shortlisted',
      'assessment_scheduled',
      'technical_interview',
      'hr_interview',
      'selected',
      'rejected',
      'withdrawn'
    ]).withMessage('Invalid application status'),
    body('remarks').optional().isString().isLength({ max: 2000 }).withMessage('Remarks cannot exceed 2000 characters'),
    validateRequest
  ],
  updateApplicationStatus
)

router.post(
  '/bulk-shortlist',
  [
    body('applicationIds').isArray({ min: 1, max: 500 }).withMessage('Between 1 and 500 application IDs are required'),
    body('applicationIds.*').isString().notEmpty().withMessage('Each application ID must be a non-empty string'),
    body('driveId').isString().notEmpty().withMessage('Drive ID is required'),
    body('remarks').optional().isString().isLength({ max: 2000 }).withMessage('Remarks cannot exceed 2000 characters'),
    validateRequest
  ],
  bulkShortlist
)

export default router
