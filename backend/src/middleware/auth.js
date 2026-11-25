import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { isDatabaseConnected } from '../config/db.js'
import { store } from '../store.js'

const JWT_SECRET = process.env.JWT_SECRET || 'campusconnect-secret-key-production-development-2026'

export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, error: 'Authentication required', message: 'Authentication required' })
    }

    const token = authHeader.split(' ')[1]
    if (!token) {
      return res.status(401).json({ success: false, error: 'Token missing', message: 'Token missing' })
    }

    const decoded = jwt.verify(token, JWT_SECRET)
    if (!decoded || !decoded.sub) {
      return res.status(401).json({ success: false, error: 'Invalid token payload', message: 'Invalid token payload' })
    }

    let user = null
    if (isDatabaseConnected()) {
      user = await User.findById(decoded.sub)
    } else {
      user = store.users.find((u) => (u._id || u.id) === decoded.sub)
    }

    if (!user || user.isActive === false) {
      return res.status(401).json({ success: false, error: 'User not found or inactive', message: 'User not found or inactive' })
    }

    req.user = user
    return next()
  } catch (error) {
    return res.status(401).json({ success: false, error: 'Invalid or expired token', message: 'Invalid or expired token' })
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
