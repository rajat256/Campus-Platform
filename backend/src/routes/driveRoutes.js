import { Router } from 'express'
import { body } from 'express-validator'
import {
  getDrives,
  getDriveById,
  createDrive,
  updateDrive,
  publishDrive,
  closeDrive,
  archiveDrive,
  cancelDrive,
  getEligibleStudents
} from '../controllers/driveController.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { allowOnlyBodyFields, validateRequest } from '../middleware/validate.js'

const router = Router()

router.use(requireAuth)

// Common / discovery
router.get('/', getDrives)
router.get('/:id', getDriveById)

// Placement officer & admin management
router.post(
  '/',
  requireRole('placement_officer', 'recruiter', 'admin'),
  allowOnlyBodyFields(['company', 'title', 'description', 'employmentType', 'jobLocation', 'ctc', 'deadline', 'driveDate', 'eligibility', 'selectionProcess']),
  [
    body('company').isString().trim().notEmpty().withMessage('Company ID is required'),
    body('title').isString().trim().isLength({ min: 1, max: 200 }).withMessage('Job title must be between 1 and 200 characters'),
    body('description').isString().trim().isLength({ min: 1, max: 10000 }).withMessage('Drive description must be between 1 and 10000 characters'),
    body('employmentType').optional().isIn(['Full-time', 'Internship', 'Internship + PPO', 'Contract'])
      .withMessage('Invalid employment type'),
    body('jobLocation').optional().isString().isLength({ max: 200 }).withMessage('Job location cannot exceed 200 characters'),
    body('ctc').optional().isObject().withMessage('Compensation must be an object'),
    body('ctc.minLpa').optional().isFloat({ min: 0 }).withMessage('Minimum compensation must be non-negative'),
    body('ctc.maxLpa').optional().isFloat({ min: 0 }).withMessage('Maximum compensation must be non-negative'),
    body('ctc.stipendPerMonth').optional().isFloat({ min: 0 }).withMessage('Stipend must be non-negative'),
    body('ctc.breakdownText').optional().isString().isLength({ max: 2000 }).withMessage('Compensation details cannot exceed 2000 characters'),
    body('eligibility').optional().isObject().withMessage('Eligibility must be an object'),
    body('eligibility.minimumCgpa').optional().isFloat({ min: 0, max: 10 }).withMessage('Minimum CGPA must be between 0 and 10'),
    body('eligibility.maximumBacklogs').optional().isInt({ min: 0, max: 100 }).withMessage('Maximum backlogs must be non-negative'),
    body('eligibility.allowedBranches').optional().isArray({ max: 100 }).withMessage('Allowed branches must be an array'),
    body('eligibility.allowedBranches.*').optional().isString().isLength({ max: 120 }).withMessage('Branch names cannot exceed 120 characters'),
    body('eligibility.departments').optional().isArray({ max: 100 }).withMessage('Departments must be an array'),
    body('eligibility.graduationBatches').optional().isArray({ max: 20 }).withMessage('Graduation batches must be an array'),
    body('eligibility.graduationBatches.*').optional().isInt({ min: 2000, max: 2200 }).withMessage('Graduation batch must be a valid year'),
    body('eligibility.requiredSkills').optional().isArray({ max: 100 }).withMessage('Required skills must be an array'),
    body('eligibility.requiredSkills.*').optional().isString().isLength({ max: 100 }).withMessage('Skills cannot exceed 100 characters'),
    body('eligibility.additionalCriteria').optional().isString().isLength({ max: 2000 }).withMessage('Additional criteria cannot exceed 2000 characters'),
    body('deadline').isISO8601().withMessage('Valid deadline date is required'),
    body('driveDate').optional({ checkFalsy: true }).isISO8601().withMessage('Valid drive date is required'),
    body('selectionProcess').optional().isArray({ max: 20 }).withMessage('Selection process must be an array of at most 20 steps'),
    body('selectionProcess.*.stepNumber').optional().isInt({ min: 1, max: 20 }).withMessage('Selection step number must be between 1 and 20'),
    body('selectionProcess.*.name').optional().isString().isLength({ min: 1, max: 120 }).withMessage('Selection step name must be between 1 and 120 characters'),
    body('selectionProcess.*.description').optional().isString().isLength({ max: 1000 }).withMessage('Selection step description cannot exceed 1000 characters'),
    validateRequest
  ],
  createDrive
)

router.put(
  '/:id',
  requireRole('placement_officer', 'recruiter', 'admin'),
  allowOnlyBodyFields(['company', 'title', 'description', 'employmentType', 'jobLocation', 'ctc', 'deadline', 'driveDate', 'eligibility', 'selectionProcess']),
  [
    body('company').optional().isString().trim().notEmpty().withMessage('Company ID cannot be empty'),
    body('title').optional().isString().trim().isLength({ min: 1, max: 200 }).withMessage('Job title must be between 1 and 200 characters'),
    body('description').optional().isString().trim().isLength({ min: 1, max: 10000 }).withMessage('Drive description must be between 1 and 10000 characters'),
    body('employmentType').optional().isIn(['Full-time', 'Internship', 'Internship + PPO', 'Contract'])
      .withMessage('Invalid employment type'),
    body('jobLocation').optional().isString().isLength({ max: 200 }).withMessage('Job location cannot exceed 200 characters'),
    body('ctc').optional().isObject().withMessage('Compensation must be an object'),
    body('ctc.minLpa').optional().isFloat({ min: 0 }).withMessage('Minimum compensation must be non-negative'),
    body('ctc.maxLpa').optional().isFloat({ min: 0 }).withMessage('Maximum compensation must be non-negative'),
    body('ctc.stipendPerMonth').optional().isFloat({ min: 0 }).withMessage('Stipend must be non-negative'),
    body('ctc.breakdownText').optional().isString().isLength({ max: 2000 }).withMessage('Compensation details cannot exceed 2000 characters'),
    body('eligibility').optional().isObject().withMessage('Eligibility must be an object'),
    body('eligibility.minimumCgpa').optional().isFloat({ min: 0, max: 10 }).withMessage('Minimum CGPA must be between 0 and 10'),
    body('eligibility.maximumBacklogs').optional().isInt({ min: 0, max: 100 }).withMessage('Maximum backlogs must be non-negative'),
    body('eligibility.allowedBranches').optional().isArray({ max: 100 }).withMessage('Allowed branches must be an array'),
    body('eligibility.allowedBranches.*').optional().isString().isLength({ max: 120 }).withMessage('Branch names cannot exceed 120 characters'),
    body('eligibility.departments').optional().isArray({ max: 100 }).withMessage('Departments must be an array'),
    body('eligibility.requiredSkills').optional().isArray({ max: 100 }).withMessage('Required skills must be an array'),
    body('eligibility.requiredSkills.*').optional().isString().isLength({ max: 100 }).withMessage('Skills cannot exceed 100 characters'),
    body('eligibility.graduationBatches').optional().isArray({ max: 20 }).withMessage('Graduation batches must be an array'),
    body('eligibility.graduationBatches.*').optional().isInt({ min: 2000, max: 2200 }).withMessage('Graduation batch must be a valid year'),
    body('eligibility.additionalCriteria').optional().isString().isLength({ max: 2000 }).withMessage('Additional criteria cannot exceed 2000 characters'),
    body('deadline').optional().isISO8601().withMessage('Valid deadline date is required'),
    body('driveDate').optional({ checkFalsy: true }).isISO8601().withMessage('Valid drive date is required'),
    body('selectionProcess').optional().isArray({ max: 20 }).withMessage('Selection process must be an array of at most 20 steps'),
    body('selectionProcess.*.stepNumber').optional().isInt({ min: 1, max: 20 }).withMessage('Selection step number must be between 1 and 20'),
    body('selectionProcess.*.name').optional().isString().isLength({ min: 1, max: 120 }).withMessage('Selection step name must be between 1 and 120 characters'),
    body('selectionProcess.*.description').optional().isString().isLength({ max: 1000 }).withMessage('Selection step description cannot exceed 1000 characters'),
    validateRequest
  ],
  updateDrive
)
router.delete('/:id', requireRole('placement_officer', 'recruiter', 'admin'), archiveDrive)
router.patch('/:id/publish', requireRole('placement_officer', 'recruiter', 'admin'), publishDrive)
router.patch('/:id/close', requireRole('placement_officer', 'recruiter', 'admin'), closeDrive)
router.patch('/:id/cancel', requireRole('placement_officer', 'recruiter', 'admin'), cancelDrive)
router.get('/:id/eligible-students', requireRole('placement_officer', 'recruiter', 'admin'), getEligibleStudents)

export default router
