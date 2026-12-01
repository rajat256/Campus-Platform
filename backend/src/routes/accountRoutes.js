import { Router } from 'express'
import {
  beginMfaSetup,
  changePassword,
  disableMfa,
  enableMfa,
  getSecuritySettings,
  sendMfaDisableCode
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
    body('currentPassword').isString().bail().isLength({ min: 1, max: 128 }).withMessage('Current password is required and must be at most 128 characters'),
    body('newPassword').isString().bail().isLength({ min: 8, max: 128 })
      .bail()
      .custom((value) => Buffer.byteLength(value, 'utf8') <= 72)
      .withMessage('New password cannot exceed 72 UTF-8 bytes'),
    validateRequest
  ],
  changePassword
)
router.post(
  '/mfa/setup',
  requireAuth,
  authRateLimiter,
  allowOnlyBodyFields(['method']),
  [
    body('method').optional().isIn(['authenticator', 'email']).withMessage('Invalid multi-factor authentication method'),
    validateRequest
  ],
  beginMfaSetup
)
router.post('/mfa/email-code', requireAuth, authRateLimiter, sendMfaDisableCode)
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
    body('currentPassword').isString().bail().isLength({ min: 1, max: 128 }).withMessage('Current password is required and must be at most 128 characters'),
    body('code').isString().matches(/^\d{6}$/).withMessage('A 6-digit authentication code is required'),
    validateRequest
  ],
  disableMfa
)
export default router
