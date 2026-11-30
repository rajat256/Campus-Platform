import { Router } from 'express'
import { body } from 'express-validator'
import { register, login, getMe, logout, verifyMfaLogin } from '../controllers/authController.js'
import { requireAuth } from '../middleware/auth.js'
import { allowOnlyBodyFields, validateRequest } from '../middleware/validate.js'
import { authRateLimiter } from '../middleware/rateLimit.js'

const router = Router()

router.post(
  '/register',
  authRateLimiter,
  allowOnlyBodyFields(['name', 'email', 'password', 'phone', 'rollNumber', 'departmentCode', 'branch', 'graduationBatch']),
  [
    body('name').isString().trim().isLength({ min: 2, max: 120 }).withMessage('Name must be between 2 and 120 characters'),
    body('email').isString().isEmail().normalizeEmail().withMessage('A valid email address is required'),
    body('password').isString().bail().isLength({ min: 8, max: 128 })
      .bail()
      .custom((value) => Buffer.byteLength(value, 'utf8') <= 72)
      .withMessage('Password cannot exceed 72 UTF-8 bytes'),
    body('phone').optional().isString().isLength({ max: 40 }).withMessage('Phone cannot exceed 40 characters'),
    body('rollNumber').optional().isString().trim().isLength({ max: 40 }).withMessage('Roll number cannot exceed 40 characters'),
    body('departmentCode').optional().isString().trim().isLength({ max: 12 }).withMessage('Department code cannot exceed 12 characters'),
    body('branch').optional().isString().isLength({ max: 120 }).withMessage('Branch cannot exceed 120 characters'),
    body('graduationBatch').optional().isInt({ min: 2000, max: 2200 }).withMessage('Graduation batch must be a valid year'),
    validateRequest
  ],
  register
)

router.post(
  '/login',
  authRateLimiter,
  allowOnlyBodyFields(['email', 'password']),
  [
    body('email').isString().isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').isString().bail().isLength({ min: 1, max: 128 }).withMessage('Password must be at most 128 characters'),
    validateRequest
  ],
  login
)

router.get('/me', requireAuth, getMe)
router.post(
  '/mfa/verify',
  authRateLimiter,
  allowOnlyBodyFields(['challengeToken', 'code']),
  [
    body('challengeToken').isString().notEmpty().withMessage('Authentication challenge is required'),
    body('code').isString().matches(/^\d{6}$/).withMessage('A 6-digit authentication code is required'),
    validateRequest
  ],
  verifyMfaLogin
)
router.post('/logout', requireAuth, logout)

export default router
