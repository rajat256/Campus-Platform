import { Router } from 'express'
import {
  getProfile,
  updateProfile,
  uploadResumeFile,
  uploadCoverLetter,
  getDashboard,
  getOpportunities,
  checkDriveEligibility,
  getApplications,
  submitApplication,
  withdrawApplication
} from '../controllers/studentController.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { uploadResume, uploadCoverLetter as uploadCoverLetterDocument } from '../middleware/upload.js'

const router = Router()

// All student routes strictly require 'student' role
router.use(requireAuth, requireRole('student'))

router.get('/profile', getProfile)
router.put('/profile', updateProfile)
router.post('/profile/resume', uploadResume.single('resume'), uploadResumeFile)
router.post('/profile/cover-letter', uploadCoverLetterDocument.single('coverLetter'), uploadCoverLetter)

router.get('/dashboard', getDashboard)
router.get('/opportunities', getOpportunities)
router.get('/opportunities/:id/eligibility', checkDriveEligibility)

router.get('/applications', getApplications)
router.post('/applications', submitApplication)
router.patch('/applications/:id/withdraw', withdrawApplication)

export default router
