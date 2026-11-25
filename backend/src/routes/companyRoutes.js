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
import { validateRequest } from '../middleware/validate.js'

const router = Router()

router.use(requireAuth)

router.get('/', getCompanies)
router.get('/:id', getCompanyById)

router.post(
  '/',
  requireRole('placement_officer', 'admin'),
  [
    body('name').trim().notEmpty().withMessage('Company name is required'),
    validateRequest
  ],
  createCompany
)

router.put('/:id', requireRole('placement_officer', 'admin'), updateCompany)
router.delete('/:id', requireRole('placement_officer', 'admin'), deleteCompany)

export default router
