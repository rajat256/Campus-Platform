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
import { body } from 'express-validator'
import { allowOnlyBodyFields, validateRequest } from '../middleware/validate.js'

const router = Router()
router.use(requireAuth, requireRole('student'))

router.get('/internships', listInternships)
const internshipFields = [
  'company', 'role', 'location', 'startDate', 'endDate', 'stipend', 'isCurrent',
  'hasPpo', 'description', 'supervisorName', 'supervisorFeedback', 'completionStatus'
]
const internshipValidators = [
  body('company').isString().trim().isLength({ min: 1, max: 120 }).withMessage('Company must be between 1 and 120 characters'),
  body('role').isString().trim().isLength({ min: 1, max: 120 }).withMessage('Role must be between 1 and 120 characters'),
  body('location').optional().isString().isLength({ max: 200 }).withMessage('Location cannot exceed 200 characters'),
  body('startDate').isISO8601().withMessage('A valid start date is required'),
  body('endDate').optional({ checkFalsy: true }).isISO8601().withMessage('End date must be valid'),
  body('stipend').optional({ nullable: true, checkFalsy: true }).isFloat({ min: 0 }).withMessage('Stipend must be non-negative'),
  body('isCurrent').optional().isBoolean({ strict: true }).withMessage('isCurrent must be a boolean'),
  body('hasPpo').optional().isBoolean({ strict: true }).withMessage('hasPpo must be a boolean'),
  body('description').optional().isString().isLength({ max: 5000 }).withMessage('Description cannot exceed 5000 characters'),
  body('supervisorName').optional().isString().isLength({ max: 120 }).withMessage('Supervisor name cannot exceed 120 characters'),
  body('supervisorFeedback').optional().isString().isLength({ max: 5000 }).withMessage('Supervisor feedback cannot exceed 5000 characters'),
  body('completionStatus').optional().isIn(['ongoing', 'completed', 'approved']).withMessage('Invalid completion status'),
  validateRequest
]
router.post('/internships', allowOnlyBodyFields(internshipFields), internshipValidators, createInternship)
router.put('/internships/:id', allowOnlyBodyFields(internshipFields), internshipValidators, updateInternship)
router.delete('/internships/:id', deleteInternship)

router.get('/certificates', listCertificates)
const certificateFields = ['title', 'issuer', 'issueDate', 'credentialId', 'credentialUrl']
const certificateValidators = [
  body('title').isString().trim().isLength({ min: 1, max: 160 }).withMessage('Certificate title must be between 1 and 160 characters'),
  body('issuer').isString().trim().isLength({ min: 1, max: 160 }).withMessage('Issuer must be between 1 and 160 characters'),
  body('issueDate').optional({ checkFalsy: true }).isISO8601().withMessage('Issue date must be valid'),
  body('credentialId').optional().isString().isLength({ max: 160 }).withMessage('Credential ID cannot exceed 160 characters'),
  body('credentialUrl').optional({ checkFalsy: true }).isURL({ protocols: ['http', 'https'], require_protocol: true }).withMessage('Credential URL must use HTTP or HTTPS'),
  validateRequest
]
router.post('/certificates', allowOnlyBodyFields(certificateFields), certificateValidators, createCertificate)
router.put('/certificates/:id', allowOnlyBodyFields(certificateFields), certificateValidators, updateCertificate)
router.delete('/certificates/:id', deleteCertificate)

router.get('/mock-interviews', listMockInterviews)

export default router
