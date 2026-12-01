import bcrypt from 'bcryptjs'
import User from '../models/User.js'
import StudentProfile from '../models/StudentProfile.js'
import Department from '../models/Department.js'
import { isDatabaseConnected } from '../config/db.js'
import { store, findUserByEmail, createId } from '../store.js'
import { createMfaChallengeToken, createToken, verifyMfaChallengeToken } from '../middleware/auth.js'
import { decryptTotpSecret, verifyTotp } from '../utils/totp.js'
import { createEmailOtp, LOGIN_EMAIL_OTP_TTL_MS, verifyEmailOtp } from '../utils/emailOtp.js'
import { sendMfaEmailCode } from '../services/securityEmailService.js'
import { AppError, successResponse } from '../utils/apiResponse.js'
import { toSafeUser } from '../utils/safeUser.js'

async function sendLoginMfaEmailCode(user) {
  const otp = createEmailOtp(Date.now(), LOGIN_EMAIL_OTP_TTL_MS)
  await sendMfaEmailCode({
    email: user.email,
    name: user.name,
    code: otp.code,
    purpose: 'login',
    expiresInMinutes: LOGIN_EMAIL_OTP_TTL_MS / 60000
  })
  user.mfaEmailCodeHash = otp.hash
  user.mfaEmailCodeExpiresAt = otp.expiresAt
  if (typeof user.save === 'function') await user.save()
}

export async function register(req, res, next) {
  try {
    const { name, email, password, phone, rollNumber, departmentCode, branch, graduationBatch } = req.body

    if (!isDatabaseConnected()) {
      const existing = findUserByEmail(email)
      if (existing) {
        throw new AppError('An account with this email address already exists.', 409)
      }
      const salt = await bcrypt.genSalt(10)
      const passwordHash = await bcrypt.hash(password, salt)
      const userId = createId('user')

      const newUser = {
        _id: userId,
        id: userId,
        name: name.trim(),
        email: email.toLowerCase().trim(),
        passwordHash,
        role: 'student',
        phone: phone?.trim() || '',
        rollNumber: rollNumber || `STU-${Date.now().toString().slice(-6)}`,
        department: { _id: 'dept-cse', name: 'Computer Science', code: departmentCode || 'CSE' },
        branch: branch || 'General',
        graduationBatch: Number(graduationBatch) || 2027,
        cgpa: 0,
        activeBacklogs: 0,
        historicalBacklogs: 0,
        isAcademicVerified: false,
        skills: [],
        programmingLanguages: [],
        projects: [],
        readinessScore: 25,
        isActive: true
      }

      store.users.push(newUser)
      const token = createToken(newUser)
      const safeUser = toSafeUser(newUser)

      return successResponse(res, { user: safeUser, profile: safeUser, token }, 'Registration successful', 201)
    }

    // Database Connected Mode
    const existingUser = await User.findOne({ email: email.toLowerCase().trim() })
    if (existingUser) {
      throw new AppError('An account with this email address already exists.', 409)
    }

    let departmentId = null
    if (departmentCode) {
      const dept = await Department.findOne({ code: departmentCode.toUpperCase().trim() })
      if (dept) departmentId = dept._id
    }
    if (!departmentId) {
      const fallbackDept = await Department.findOne()
      if (fallbackDept) departmentId = fallbackDept._id
    }

    const salt = await bcrypt.genSalt(10)
    const passwordHash = await bcrypt.hash(password, salt)

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      role: 'student',
      phone: phone?.trim() || '',
      isActive: true
    })

    const studentProfile = await StudentProfile.create({
      user: user._id,
      rollNumber: rollNumber ? rollNumber.toUpperCase().trim() : `STU-${Date.now().toString().slice(-6)}`,
      department: departmentId,
      branch: branch || 'General',
      graduationBatch: Number(graduationBatch) || new Date().getFullYear() + 1,
      cgpa: 0,
      activeBacklogs: 0,
      historicalBacklogs: 0,
      isAcademicVerified: false
    })

    const token = createToken(user)
    const safeUser = toSafeUser(user)

    return successResponse(res, { user: safeUser, profile: studentProfile, token }, 'Registration successful', 201)
  } catch (err) {
    next(err)
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      throw new AppError('Email and password are required.', 400)
    }

    if (!isDatabaseConnected()) {
      const user = findUserByEmail(email)
      if (!user) {
        throw new AppError('Invalid email or password.', 401)
      }
      if (user.isActive === false) {
        throw new AppError('Your account has been deactivated. Please contact the administrator.', 403)
      }
      const isMatch = await bcrypt.compare(password, user.passwordHash)
      if (!isMatch) {
        throw new AppError('Invalid email or password.', 401)
      }

      if (user.mfaEnabled) {
        const mfaMethod = user.mfaMethod || 'authenticator'
        if (mfaMethod === 'email') await sendLoginMfaEmailCode(user)
        return successResponse(res, {
          requiresMfa: true,
          challengeToken: createMfaChallengeToken(user),
          mfaMethod
        }, 'Multi-factor authentication required')
      }

      const token = createToken(user)
      const safeUser = toSafeUser(user)

      return successResponse(res, { user: safeUser, profile: safeUser, token }, 'Login successful')
    }

    // Database Connected Mode
    const user = await User.findOne({ email: email.toLowerCase().trim() })
      .select('+passwordHash +mfaSecret +mfaEmailCodeHash +mfaEmailCodeExpiresAt')
    if (!user) {
      throw new AppError('Invalid email or password.', 401)
    }
    if (!user.isActive) {
      throw new AppError('Your account has been deactivated. Please contact the administrator.', 403)
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash)
    if (!isMatch) {
      throw new AppError('Invalid email or password.', 401)
    }

    if (user.mfaEnabled) {
      const mfaMethod = user.mfaMethod || 'authenticator'
      if (mfaMethod === 'email') await sendLoginMfaEmailCode(user)
      return successResponse(res, {
        requiresMfa: true,
        challengeToken: createMfaChallengeToken(user),
        mfaMethod
      }, 'Multi-factor authentication required')
    }

    user.lastLoginAt = new Date()
    await user.save()

    const token = createToken(user)
    const safeUser = toSafeUser(user)

    let studentProfile = null
    if (user.role === 'student') {
      studentProfile = await StudentProfile.findOne({ user: user._id }).populate('department')
    }

    return successResponse(res, { user: safeUser, profile: studentProfile, token }, 'Login successful')
  } catch (err) {
    next(err)
  }
}

export async function verifyMfaLogin(req, res, next) {
  try {
    let decoded
    try {
      decoded = verifyMfaChallengeToken(req.body.challengeToken)
    } catch {
      throw new AppError('The authentication challenge is invalid or expired. Sign in again.', 401)
    }

    let user
    if (isDatabaseConnected()) {
      user = await User.findById(decoded.sub)
        .select('+mfaSecret +mfaEmailCodeHash +mfaEmailCodeExpiresAt')
    } else {
      user = store.users.find((item) => (item._id || item.id) === decoded.sub)
    }
    if (!user || !user.mfaEnabled) {
      throw new AppError('Multi-factor authentication is not enabled for this account.', 401)
    }

    if ((user.mfaMethod || 'authenticator') === 'email') {
      if (!verifyEmailOtp(
        req.body.code,
        user.mfaEmailCodeHash,
        user.mfaEmailCodeExpiresAt
      )) {
        throw new AppError('The email verification code is incorrect or expired.', 401)
      }
      user.mfaEmailCodeHash = undefined
      user.mfaEmailCodeExpiresAt = undefined
    } else {
      if (!user.mfaSecret) {
        throw new AppError('Multi-factor authentication is temporarily unavailable.', 500)
      }
      let secret
      try {
        secret = decryptTotpSecret(user.mfaSecret)
      } catch {
        throw new AppError('Multi-factor authentication is temporarily unavailable.', 500)
      }
      if (!verifyTotp(secret, req.body.code)) throw new AppError('The verification code is incorrect.', 401)
    }

    if (isDatabaseConnected()) {
      user.lastLoginAt = new Date()
      await user.save()
    }

    const token = createToken(user)
    const safeUser = toSafeUser(user)

    let profile = safeUser
    if (isDatabaseConnected() && user.role === 'student') {
      profile = await StudentProfile.findOne({ user: user._id }).populate('department')
    }
    return successResponse(res, { user: safeUser, profile, token }, 'Login successful')
  } catch (err) {
    next(err)
  }
}

export async function getMe(req, res, next) {
  try {
    const user = toSafeUser(req.user)

    let profile = user
    if (isDatabaseConnected() && user.role === 'student') {
      profile = await StudentProfile.findOne({ user: user._id }).populate('department')
    }

    return successResponse(res, { user, profile })
  } catch (err) {
    next(err)
  }
}

export async function logout(_req, res) {
  return successResponse(res, null, 'Logged out successfully')
}

export default { register, login, verifyMfaLogin, getMe, logout }
