import { Router } from 'express'
import {
  createMockInterview,
  listManagedMockInterviews,
  listMockInterviewStudents,
  updateMockInterview
} from '../controllers/studentExtrasController.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()
router.use(requireAuth, requireRole('placement_officer', 'faculty_mentor', 'admin'))

router.get('/', listManagedMockInterviews)
router.get('/students', listMockInterviewStudents)
router.post('/', createMockInterview)
router.patch('/:id', updateMockInterview)

export default router
