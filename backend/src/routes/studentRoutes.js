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
import { body } from 'express-validator'
import { allowOnlyBodyFields, validateRequest } from '../middleware/validate.js'

const router = Router()

// All student routes strictly require 'student' role
router.use(requireAuth, requireRole('student'))

router.get('/profile', getProfile)
router.put(
  '/profile',
  allowOnlyBodyFields([
    'name', 'phone', 'collegeName', 'currentSemester', 'cgpa', 'activeBacklogs',
    'historicalBacklogs', 'departmentCode', 'branch', 'graduationBatch', 'skills',
    'programmingLanguages', 'projects', 'certifications', 'experience',
    'githubUrl', 'linkedinUrl', 'portfolioUrl', 'careerPreferences'
  ]),
  [
    body('name').optional().isString().trim().isLength({ min: 2, max: 120 }).withMessage('Name must be between 2 and 120 characters'),
    body('phone').optional().isString().isLength({ max: 40 }).withMessage('Phone cannot exceed 40 characters'),
    body('collegeName').optional().isString().isLength({ max: 160 }).withMessage('College name cannot exceed 160 characters'),
    body('currentSemester').optional().isInt({ min: 1, max: 12 }).withMessage('Current semester must be between 1 and 12'),
    body('cgpa').optional().isFloat({ min: 0, max: 10 }).withMessage('CGPA must be between 0 and 10'),
    body('activeBacklogs').optional().isInt({ min: 0, max: 100 }).withMessage('Active backlogs must be non-negative'),
    body('historicalBacklogs').optional().isInt({ min: 0, max: 100 }).withMessage('Historical backlogs must be non-negative'),
    body('graduationBatch').optional().isInt({ min: 2000, max: 2200 }).withMessage('Graduation batch must be a valid year'),
    body('departmentCode').optional().isString().isLength({ max: 12 }).withMessage('Department code cannot exceed 12 characters'),
    body('branch').optional().isString().isLength({ max: 120 }).withMessage('Branch cannot exceed 120 characters'),
    body('skills').optional().isArray({ max: 100 }).withMessage('Skills must be an array of at most 100 entries'),
    body('skills.*').optional().isString().isLength({ max: 100 }).withMessage('Each skill cannot exceed 100 characters'),
    body('programmingLanguages').optional().isArray({ max: 100 }).withMessage('Programming languages must be an array of at most 100 entries'),
    body('programmingLanguages.*').optional().isString().isLength({ max: 100 }).withMessage('Each programming language cannot exceed 100 characters'),
    body('projects').optional().isArray({ max: 50 }).withMessage('Projects must be an array of at most 50 entries'),
    body('projects.*.liveUrl').optional({ checkFalsy: true }).isURL({ protocols: ['http', 'https'], require_protocol: true }).withMessage('Project URLs must use HTTP or HTTPS'),
    body('projects.*.githubUrl').optional({ checkFalsy: true }).isURL({ protocols: ['http', 'https'], require_protocol: true }).withMessage('Project URLs must use HTTP or HTTPS'),
    body('projects.*.link').optional({ checkFalsy: true }).isURL({ protocols: ['http', 'https'], require_protocol: true }).withMessage('Project URLs must use HTTP or HTTPS'),
    body('certifications').optional().isArray({ max: 100 }).withMessage('Certifications must be an array of at most 100 entries'),
    body('experience').optional().isArray({ max: 100 }).withMessage('Experience must be an array of at most 100 entries'),
    body('githubUrl').optional({ checkFalsy: true }).isURL({ protocols: ['http', 'https'], require_protocol: true }).withMessage('GitHub URL must use HTTP or HTTPS'),
    body('linkedinUrl').optional({ checkFalsy: true }).isURL({ protocols: ['http', 'https'], require_protocol: true }).withMessage('LinkedIn URL must use HTTP or HTTPS'),
    body('portfolioUrl').optional({ checkFalsy: true }).isURL({ protocols: ['http', 'https'], require_protocol: true }).withMessage('Portfolio URL must use HTTP or HTTPS'),
    body('careerPreferences').optional().isObject().withMessage('Career preferences must be an object'),
    validateRequest
  ],
  updateProfile
)
router.post('/profile/resume', uploadResume.single('resume'), uploadResumeFile)
router.post('/profile/cover-letter', uploadCoverLetterDocument.single('coverLetter'), uploadCoverLetter)

router.get('/dashboard', getDashboard)
router.get('/opportunities', getOpportunities)
router.get('/opportunities/:id/eligibility', checkDriveEligibility)

router.get('/applications', getApplications)
router.post(
  '/applications',
  [
    body('driveId').isString().trim().notEmpty().withMessage('Drive ID is required'),
    body('coverNote').optional().isString().isLength({ max: 4000 }).withMessage('Cover note cannot exceed 4000 characters'),
    validateRequest
  ],
  submitApplication
)
router.patch(
  '/applications/:id/withdraw',
  [
    body('reason').optional().isString().isLength({ max: 1000 }).withMessage('Withdrawal reason cannot exceed 1000 characters'),
    validateRequest
  ],
  withdrawApplication
)

export default router
