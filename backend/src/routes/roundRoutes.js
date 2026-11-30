import { Router } from 'express'
import { body } from 'express-validator'
import {
  getRounds,
  createRound,
  updateRound,
  addCandidatesToRound,
  updateCandidateResult,
  completeRound
} from '../controllers/roundController.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { allowOnlyBodyFields, validateRequest } from '../middleware/validate.js'

const router = Router()

router.use(requireAuth, requireRole('placement_officer', 'recruiter', 'admin'))

router.get('/drive/:driveId', getRounds)

router.post(
  '/',
  allowOnlyBodyFields(['driveId', 'name', 'type', 'venue', 'scheduledDate']),
  [
    body('driveId').isString().trim().notEmpty().withMessage('Drive ID is required'),
    body('name').isString().trim().isLength({ min: 1, max: 120 }).withMessage('Round name must be between 1 and 120 characters'),
    body('venue').optional().isString().isLength({ max: 500 }).withMessage('Venue cannot exceed 500 characters'),
    body('type').optional().isIn(['aptitude', 'coding', 'technical', 'managerial', 'hr', 'group_discussion'])
      .withMessage('Invalid interview round type'),
    body('scheduledDate').isISO8601().withMessage('Valid scheduled date required'),
    validateRequest
  ],
  createRound
)

router.put(
  '/:id',
  allowOnlyBodyFields(['name', 'type', 'scheduledDate', 'venueOrMeetingUrl', 'instructions']),
  [
    body('name').optional().isString().trim().isLength({ min: 1, max: 120 }).withMessage('Round name must be between 1 and 120 characters'),
    body('type').optional().isIn(['aptitude', 'coding', 'technical', 'managerial', 'hr', 'group_discussion'])
      .withMessage('Invalid interview round type'),
    body('scheduledDate').optional().isISO8601().withMessage('Valid scheduled date required'),
    body('venueOrMeetingUrl').optional().isString().isLength({ max: 500 }).withMessage('Venue or meeting URL cannot exceed 500 characters'),
    body('instructions').optional().isString().isLength({ max: 5000 }).withMessage('Instructions cannot exceed 5000 characters'),
    validateRequest
  ],
  updateRound
)
router.post(
  '/:id/candidates',
  allowOnlyBodyFields(['applicationIds']),
  [
    body('applicationIds').isArray({ min: 1, max: 500 }).withMessage('Between 1 and 500 application IDs are required'),
    body('applicationIds.*').isString().notEmpty().withMessage('Each application ID must be a non-empty string'),
    validateRequest
  ],
  addCandidatesToRound
)
router.patch(
  '/:roundId/candidates/:candidateId/result',
  allowOnlyBodyFields(['attendance', 'result', 'score', 'feedback']),
  [
    body('attendance').optional().isIn(['pending', 'present', 'absent']).withMessage('Invalid attendance status'),
    body('result').optional().isIn(['pending', 'qualified', 'eliminated']).withMessage('Invalid candidate result'),
    body('score').optional({ nullable: true }).isFloat({ min: 0, max: 100 }).withMessage('Score must be between 0 and 100'),
    body('feedback').optional().isString().isLength({ max: 3000 }).withMessage('Feedback cannot exceed 3000 characters'),
    validateRequest
  ],
  updateCandidateResult
)
router.patch('/:id/complete', completeRound)

export default router
