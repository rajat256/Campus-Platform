import { Router } from 'express'
import { body } from 'express-validator'
import { register, login, getMe, logout, verifyMfaLogin } from '../controllers/authController.js'
import { requireAuth } from '../middleware/auth.js'
import { validateRequest } from '../middleware/validate.js'

const router = Router()

router.post(
  '/register',
  [
    body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Name must be between 2 and 120 characters'),
    body('email').isEmail().normalizeEmail().withMessage('A valid email address is required'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters long'),
    validateRequest
  ],
  register
)

router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
    validateRequest
  ],
  login
)

router.get('/me', requireAuth, getMe)
router.post('/mfa/verify', verifyMfaLogin)
router.post('/logout', requireAuth, logout)

export default router
