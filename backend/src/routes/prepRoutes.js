import { Router } from 'express'
import {
  getResources,
  createResource,
  getProgress,
  updateProgress
} from '../controllers/prepController.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { body } from 'express-validator'
import { allowOnlyBodyFields, validateRequest } from '../middleware/validate.js'

const router = Router()

router.use(requireAuth)

router.get('/resources', getResources)
router.post(
  '/resources',
  requireRole('placement_officer', 'admin'),
  allowOnlyBodyFields(['title', 'category', 'topic', 'difficulty', 'contentType', 'externalUrl', 'markdownContent', 'tags', 'estimatedMinutes']),
  [
    body('title').isString().trim().isLength({ min: 1, max: 160 }).withMessage('Resource title must be between 1 and 160 characters'),
    body('category').isIn(['dsa', 'javascript', 'react', 'node', 'express', 'mongodb', 'dbms', 'os', 'cn', 'oops', 'aptitude', 'hr', 'system_design'])
      .withMessage('Invalid resource category'),
    body('topic').optional().isString().isLength({ max: 160 }).withMessage('Topic cannot exceed 160 characters'),
    body('difficulty').optional().isIn(['Easy', 'Medium', 'Hard']).withMessage('Invalid difficulty'),
    body('contentType').optional().isIn(['article', 'video', 'practice_questions', 'cheat_sheet']).withMessage('Invalid content type'),
    body('externalUrl').optional({ checkFalsy: true }).isURL({ protocols: ['http', 'https'], require_protocol: true }).withMessage('Resource URL must use HTTP or HTTPS'),
    body('markdownContent').optional().isString().isLength({ max: 50000 }).withMessage('Resource content cannot exceed 50000 characters'),
    body('tags').optional().isArray({ max: 100 }).withMessage('Tags must be an array of at most 100 entries'),
    body('tags.*').optional().isString().isLength({ max: 100 }).withMessage('Tags cannot exceed 100 characters'),
    body('estimatedMinutes').optional().isInt({ min: 1, max: 600 }).withMessage('Estimated time must be between 1 and 600 minutes'),
    validateRequest
  ],
  createResource
)

router.get('/progress', requireRole('student'), getProgress)
router.put(
  '/progress',
  requireRole('student'),
  allowOnlyBodyFields(['resourceId', 'status']),
  [
    body('resourceId').isString().trim().notEmpty().withMessage('Resource ID is required'),
    body('status').isIn(['not_started', 'in_progress', 'completed']).withMessage('Invalid progress status'),
    validateRequest
  ],
  updateProgress
)

export default router
