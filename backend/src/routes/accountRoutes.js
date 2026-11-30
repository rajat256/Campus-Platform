import { Router } from 'express'
import {
  beginMfaSetup,
  changePassword,
  disableMfa,
  enableMfa,
  getSecuritySettings
} from '../controllers/accountController.js'
import { requireAuth } from '../middleware/auth.js'
import { body } from 'express-validator'
import { authRateLimiter } from '../middleware/rateLimit.js'
import { allowOnlyBodyFields, validateRequest } from '../middleware/validate.js'

const router = Router()
router.get('/security', requireAuth, getSecuritySettings)
router.post(
  '/password',
  requireAuth,
  authRateLimiter,
  allowOnlyBodyFields(['currentPassword', 'newPassword']),
  [
    body('currentPassword').isString().notEmpty().withMessage('Current password is required'),
    body('newPassword').isString().isLength({ min: 8, max: 128 }).withMessage('New password must be between 8 and 128 characters'),
    validateRequest
  ],
  changePassword
)
router.post('/mfa/setup', requireAuth, authRateLimiter, beginMfaSetup)
router.post(
  '/mfa/enable',
  requireAuth,
  authRateLimiter,
  allowOnlyBodyFields(['code']),
  [
    body('code').isString().matches(/^\d{6}$/).withMessage('A 6-digit authentication code is required'),
    validateRequest
  ],
  enableMfa
)
router.post(
  '/mfa/disable',
  requireAuth,
  authRateLimiter,
  allowOnlyBodyFields(['currentPassword', 'code']),
  [
    body('currentPassword').isString().notEmpty().withMessage('Current password is required'),
    body('code').isString().matches(/^\d{6}$/).withMessage('A 6-digit authentication code is required'),
    validateRequest
  ],
  disableMfa
)
export default router
