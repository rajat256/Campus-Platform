import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import { findUserByEmail, publicUser, store } from './store.js'

const secret = process.env.JWT_SECRET || 'campusconnect-local-development-secret'

export function createToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, secret, { expiresIn: '7d' })
}

export function requireAuth(request, response, next) {
  const header = request.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    return response.status(401).json({ error: 'Authentication required' })
  }

  try {
    const payload = jwt.verify(header.slice(7), secret)
    const user = store.users.find((candidate) => candidate.id === payload.sub)
    if (!user) return response.status(401).json({ error: 'User no longer exists' })
    request.user = user
    return next()
  } catch {
    return response.status(401).json({ error: 'Invalid or expired token' })
  }
}

export function requireRole(...roles) {
  return (request, response, next) => {
    if (!request.user || !roles.includes(request.user.role)) {
      return response.status(403).json({ error: 'You do not have permission to perform this action' })
    }
    return next()
  }
}

export async function registerUser({ name, email, password, branch }) {
  if (!name || !email || !password || !branch) {
    const error = new Error('Name, email, password, and branch are required')
    error.status = 400
    throw error
  }
  if (password.length < 8) {
    const error = new Error('Password must be at least 8 characters')
    error.status = 400
    throw error
  }
  if (findUserByEmail(email)) {
    const error = new Error('An account with this email already exists')
    error.status = 409
    throw error
  }
  const user = {
    id: `user-${Date.now()}`,
    name,
    email: email.toLowerCase(),
    passwordHash: await bcrypt.hash(password, 10),
    role: 'student',
    branch,
    cgpa: null,
    backlogs: null,
    skills: [],
  }
  store.users.push(user)
  return { user: publicUser(user), token: createToken(user) }
}

export async function loginUser({ email, password }) {
  const user = findUserByEmail(email || '')
  if (!user || !(await bcrypt.compare(password || '', user.passwordHash))) {
    const error = new Error('Invalid email or password')
    error.status = 401
    throw error
  }
  return { user: publicUser(user), token: createToken(user) }
}
