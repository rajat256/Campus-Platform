import { Router } from 'express'
import {
  beginMfaSetup,
  changePassword,
  disableMfa,
  enableMfa,
  getSecuritySettings
} from '../controllers/accountController.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()
router.get('/security', requireAuth, getSecuritySettings)
router.post('/password', requireAuth, changePassword)
router.post('/mfa/setup', requireAuth, beginMfaSetup)
router.post('/mfa/enable', requireAuth, enableMfa)
router.post('/mfa/disable', requireAuth, disableMfa)
export default router
