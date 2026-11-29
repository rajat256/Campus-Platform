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
import { validateRequest } from '../middleware/validate.js'

const router = Router()

router.use(requireAuth, requireRole('placement_officer', 'recruiter', 'admin'))

router.get('/drive/:driveId', getRounds)

router.post(
  '/',
  [
    body('driveId').notEmpty().withMessage('Drive ID is required'),
    body('name').trim().notEmpty().withMessage('Round name is required'),
    body('type').optional().isIn(['aptitude', 'coding', 'technical', 'managerial', 'hr', 'group_discussion'])
      .withMessage('Invalid interview round type'),
    body('scheduledDate').isISO8601().withMessage('Valid scheduled date required'),
    validateRequest
  ],
  createRound
)

router.put('/:id', updateRound)
router.post('/:id/candidates', addCandidatesToRound)
router.patch('/:roundId/candidates/:candidateId/result', updateCandidateResult)
router.patch('/:id/complete', completeRound)

export default router
