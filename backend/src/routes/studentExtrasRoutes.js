import { Router } from 'express'
import {
  listInternships,
  createInternship,
  updateInternship,
  deleteInternship,
  listCertificates,
  createCertificate,
  updateCertificate,
  deleteCertificate,
  listMockInterviews
} from '../controllers/studentExtrasController.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()
router.use(requireAuth, requireRole('student'))

router.get('/internships', listInternships)
router.post('/internships', createInternship)
router.put('/internships/:id', updateInternship)
router.delete('/internships/:id', deleteInternship)

router.get('/certificates', listCertificates)
router.post('/certificates', createCertificate)
router.put('/certificates/:id', updateCertificate)
router.delete('/certificates/:id', deleteCertificate)

router.get('/mock-interviews', listMockInterviews)

export default router
