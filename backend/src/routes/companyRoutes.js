import { Router } from 'express'
import { body } from 'express-validator'
import {
  getCompanies,
  getCompanyById,
  createCompany,
  updateCompany,
  deleteCompany
} from '../controllers/companyController.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { allowOnlyBodyFields, validateRequest } from '../middleware/validate.js'

const router = Router()

router.use(requireAuth)

router.get('/', getCompanies)
router.get('/:id', getCompanyById)

router.post(
  '/',
  requireRole('placement_officer', 'admin'),
  allowOnlyBodyFields(['name', 'description', 'website', 'industry', 'headquarters', 'tier', 'contacts']),
  [
    body('name').isString().trim().isLength({ min: 1, max: 160 }).withMessage('Company name must be between 1 and 160 characters'),
    body('description').optional().isString().isLength({ max: 5000 }).withMessage('Description cannot exceed 5000 characters'),
    body('website').optional({ checkFalsy: true }).isURL({ protocols: ['http', 'https'], require_protocol: true }).withMessage('Website must use HTTP or HTTPS'),
    body('industry').optional().isString().isLength({ max: 120 }).withMessage('Industry cannot exceed 120 characters'),
    body('headquarters').optional().isString().isLength({ max: 160 }).withMessage('Headquarters cannot exceed 160 characters'),
    body('tier').optional().isIn(['Tier 1', 'Tier 2', 'Tier 3', 'Dream', 'Super Dream']).withMessage('Invalid company tier'),
    body('contacts').optional().isArray({ max: 100 }).withMessage('Contacts must be an array of at most 100 entries'),
    body('contacts.*.name').if(body('contacts').exists()).isString().trim().notEmpty().withMessage('Each contact must have a name'),
    body('contacts.*.email').if(body('contacts').exists()).isEmail().withMessage('Each contact must have a valid email address'),
    body('contacts.*.phone').optional().isString().isLength({ max: 40 }).withMessage('Contact phone cannot exceed 40 characters'),
    body('contacts.*.designation').optional().isString().isLength({ max: 120 }).withMessage('Contact designation cannot exceed 120 characters'),
    validateRequest
  ],
  createCompany
)

router.put(
  '/:id',
  requireRole('placement_officer', 'admin'),
  allowOnlyBodyFields(['name', 'description', 'website', 'industry', 'headquarters', 'tier', 'contacts']),
  [
    body('name').optional().isString().trim().isLength({ min: 1, max: 160 }).withMessage('Company name must be between 1 and 160 characters'),
    body('description').optional().isString().isLength({ max: 5000 }).withMessage('Description cannot exceed 5000 characters'),
    body('website').optional({ checkFalsy: true }).isURL({ protocols: ['http', 'https'], require_protocol: true }).withMessage('Website must use HTTP or HTTPS'),
    body('industry').optional().isString().isLength({ max: 120 }).withMessage('Industry cannot exceed 120 characters'),
    body('headquarters').optional().isString().isLength({ max: 160 }).withMessage('Headquarters cannot exceed 160 characters'),
    body('tier').optional().isIn(['Tier 1', 'Tier 2', 'Tier 3', 'Dream', 'Super Dream']).withMessage('Invalid company tier'),
    body('contacts').optional().isArray({ max: 100 }).withMessage('Contacts must be an array of at most 100 entries'),
    body('contacts.*.name').if(body('contacts').exists()).isString().trim().notEmpty().withMessage('Each contact must have a name'),
    body('contacts.*.email').if(body('contacts').exists()).isEmail().withMessage('Each contact must have a valid email address'),
    body('contacts.*.phone').optional().isString().isLength({ max: 40 }).withMessage('Contact phone cannot exceed 40 characters'),
    body('contacts.*.designation').optional().isString().isLength({ max: 120 }).withMessage('Contact designation cannot exceed 120 characters'),
    validateRequest
  ],
  updateCompany
)
router.delete('/:id', requireRole('placement_officer', 'admin'), deleteCompany)

export default router
