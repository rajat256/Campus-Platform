import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { isDatabaseConnected } from '../config/db.js'
import { store } from '../store.js'
import { JWT_SECRET } from '../config/secrets.js'
import { toSafeUser } from '../utils/safeUser.js'

export async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization
  const [scheme, token, ...extraParts] = authHeader?.trim().split(/\s+/) || []
  if (scheme !== 'Bearer' || !token || extraParts.length > 0) {
    return res.status(401).json({ success: false, error: 'Authentication required', message: 'Authentication required' })
  }

  let decoded
  try {
    decoded = jwt.verify(token, JWT_SECRET)
  } catch {
    return res.status(401).json({ success: false, error: 'Invalid or expired token', message: 'Invalid or expired token' })
  }

  if (!decoded || typeof decoded !== 'object' || !decoded.sub || decoded.mfaPending) {
    return res.status(401).json({ success: false, error: 'Invalid token payload', message: 'Invalid token payload' })
  }

  try {
    let user
    if (isDatabaseConnected()) {
      user = await User.findById(decoded.sub)
    } else {
      user = store.users.find((u) => (u._id || u.id) === decoded.sub)
    }
    if (!user || user.isActive === false) {
      return res.status(401).json({ success: false, error: 'User not found or inactive', message: 'User not found or inactive' })
    }
    req.user = toSafeUser(user)
    return next()
  } catch (error) {
    return next(error)
  }
}

export function requireRole(...roles) {
  const allowedRoles = roles.flat()
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ success: false, error: 'Forbidden: insufficient permissions', message: 'Forbidden: insufficient permissions' })
    }
    return next()
  }
}

export function createToken(user) {
  return jwt.sign(
    { sub: user._id || user.id, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  )
}

export function createMfaChallengeToken(user) {
  return jwt.sign(
    { sub: user._id || user.id, mfaPending: true },
    JWT_SECRET,
    { expiresIn: '5m' }
  )
}

export function verifyMfaChallengeToken(token) {
  const decoded = jwt.verify(token, JWT_SECRET)
  if (!decoded.mfaPending || !decoded.sub) {
    throw new Error('Invalid multi-factor authentication challenge')
  }
  return decoded
}

export default { requireAuth, requireRole, createToken }
