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
    body('status').notEmpty().withMessage('Application status is required'),
    validateRequest
  ],
  updateApplicationStatus
)

router.post(
  '/bulk-shortlist',
  [
    body('applicationIds').isArray({ min: 1 }).withMessage('Array of application IDs required'),
    validateRequest
  ],
  bulkShortlist
)

export default router
