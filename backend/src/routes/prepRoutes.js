import { Router } from 'express'
import {
  getResources,
  createResource,
  getProgress,
  updateProgress
} from '../controllers/prepController.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()

router.use(requireAuth)

router.get('/resources', getResources)
router.post('/resources', requireRole('placement_officer', 'admin'), createResource)

router.get('/progress', requireRole('student'), getProgress)
router.put('/progress', requireRole('student'), updateProgress)

export default router
