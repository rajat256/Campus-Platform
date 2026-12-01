import bcrypt from 'bcryptjs'
import User from '../models/User.js'
import { isDatabaseConnected } from '../config/db.js'
import { store } from '../store.js'
import { AppError, successResponse } from '../utils/apiResponse.js'
import {
  createTotpSecret,
  decryptTotpSecret,
  encryptTotpSecret,
  verifyTotp
} from '../utils/totp.js'
import { createEmailOtp, verifyEmailOtp } from '../utils/emailOtp.js'
import { sendMfaEmailCode } from '../services/securityEmailService.js'

async function findUser(userId, fields = '') {
  if (!isDatabaseConnected()) {
    const user = store.users.find((item) => (item._id || item.id) === userId)
    if (!user) throw new AppError('Account not found.', 404)
    return user
  }

  const user = await User.findById(userId).select(fields)
  if (!user) throw new AppError('Account not found.', 404)
  return user
}

function getUserId(req) {
  return req.user._id || req.user.id
}

async function saveUser(user) {
  if (typeof user.save === 'function') {
    await user.save()
  }
}

export async function getSecuritySettings(req, res, next) {
  try {
    const user = await findUser(getUserId(req))
    return successResponse(res, {
      mfaEnabled: Boolean(user.mfaEnabled),
      mfaMethod: user.mfaMethod || 'authenticator',
      email: user.email
    })
  } catch (err) {
    next(err)
  }
}

export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body
    if (
      typeof currentPassword !== 'string' ||
      currentPassword.length === 0 ||
      typeof newPassword !== 'string' ||
      newPassword.length < 8 ||
      Buffer.byteLength(newPassword, 'utf8') > 72
    ) {
      throw new AppError('Enter your current password and a new password of 8 to 72 UTF-8 bytes.', 400)
    }

    const user = await findUser(getUserId(req), '+passwordHash')
    if (!await bcrypt.compare(currentPassword, user.passwordHash)) {
      throw new AppError('Current password is incorrect.', 401)
    }
    user.passwordHash = await bcrypt.hash(newPassword, 10)
    await saveUser(user)
    return successResponse(res, null, 'Password changed successfully')
  } catch (err) {
    next(err)
  }
}

export async function beginMfaSetup(req, res, next) {
  try {
    const method = req.body?.method || 'authenticator'
    const user = await findUser(
      getUserId(req),
      '+pendingMfaSecret +pendingMfaMethod +pendingMfaEmailCodeHash +pendingMfaEmailCodeExpiresAt'
    )
    if (user.mfaEnabled) throw new AppError('Multi-factor authentication is already enabled.', 409)

    if (method === 'email') {
      const otp = createEmailOtp()
      await sendMfaEmailCode({
        email: user.email,
        name: user.name,
        code: otp.code,
        purpose: 'setup'
      })
      user.pendingMfaMethod = 'email'
      user.pendingMfaSecret = undefined
      user.pendingMfaEmailCodeHash = otp.hash
      user.pendingMfaEmailCodeExpiresAt = otp.expiresAt
      await saveUser(user)
      return successResponse(res, { mfaMethod: 'email' }, 'A verification code was sent to your email')
    }

    const secret = createTotpSecret()
    user.pendingMfaSecret = encryptTotpSecret(secret)
    user.pendingMfaMethod = 'authenticator'
    user.pendingMfaEmailCodeHash = undefined
    user.pendingMfaEmailCodeExpiresAt = undefined
    await saveUser(user)
    const label = encodeURIComponent(`${user.email} (CampusConnect)`)
    const issuer = encodeURIComponent('CampusConnect')
    return successResponse(res, {
      secret,
      otpauthUrl: `otpauth://totp/${label}?secret=${secret}&issuer=${issuer}&algorithm=SHA1&digits=6&period=30`
    }, 'Scan the secret with an authenticator app, then verify the code')
  } catch (err) {
    next(err)
  }
}

export async function enableMfa(req, res, next) {
  try {
    const user = await findUser(
      getUserId(req),
      '+pendingMfaSecret +pendingMfaMethod +pendingMfaEmailCodeHash +pendingMfaEmailCodeExpiresAt +mfaSecret'
    )
    if (user.mfaEnabled) throw new AppError('Multi-factor authentication is already enabled.', 409)

    if (user.pendingMfaMethod === 'email') {
      if (!verifyEmailOtp(req.body.code, user.pendingMfaEmailCodeHash, user.pendingMfaEmailCodeExpiresAt)) {
        throw new AppError('The email verification code is incorrect or expired.', 400)
      }
    } else {
      if (!user.pendingMfaSecret) throw new AppError('Start multi-factor setup before verifying a code.', 400)
      let secret
      try {
        secret = decryptTotpSecret(user.pendingMfaSecret)
      } catch {
        throw new AppError('Multi-factor setup could not be verified. Start setup again.', 400)
      }
      if (!verifyTotp(secret, req.body.code)) throw new AppError('The verification code is incorrect.', 400)
    }

    user.mfaMethod = user.pendingMfaMethod === 'email' ? 'email' : 'authenticator'
    user.mfaSecret = user.mfaMethod === 'authenticator' ? user.pendingMfaSecret : undefined
    user.pendingMfaSecret = undefined
    user.pendingMfaMethod = undefined
    user.pendingMfaEmailCodeHash = undefined
    user.pendingMfaEmailCodeExpiresAt = undefined
    user.mfaEmailCodeHash = undefined
    user.mfaEmailCodeExpiresAt = undefined
    user.mfaEnabled = true
    await saveUser(user)
    return successResponse(res, { mfaEnabled: true, mfaMethod: user.mfaMethod }, 'Multi-factor authentication enabled')
  } catch (err) {
    next(err)
  }
}

export async function sendMfaDisableCode(req, res, next) {
  try {
    const user = await findUser(getUserId(req), '+mfaEmailCodeHash +mfaEmailCodeExpiresAt')
    if (!user.mfaEnabled || user.mfaMethod !== 'email') {
      throw new AppError('Email-based multi-factor authentication is not enabled.', 409)
    }

    const otp = createEmailOtp()
    await sendMfaEmailCode({
      email: user.email,
      name: user.name,
      code: otp.code,
      purpose: 'disable'
    })
    user.mfaEmailCodeHash = otp.hash
    user.mfaEmailCodeExpiresAt = otp.expiresAt
    await saveUser(user)
    return successResponse(res, null, 'A verification code was sent to your email')
  } catch (err) {
    next(err)
  }
}

export async function disableMfa(req, res, next) {
  try {
    const { currentPassword, code } = req.body
    const user = await findUser(
      getUserId(req),
      '+passwordHash +mfaSecret +mfaEmailCodeHash +mfaEmailCodeExpiresAt'
    )
    if (!user.mfaEnabled) throw new AppError('Multi-factor authentication is not enabled.', 409)
    if (!await bcrypt.compare(String(currentPassword || ''), user.passwordHash)) {
      throw new AppError('Current password is incorrect.', 401)
    }

    if (user.mfaMethod === 'email') {
      if (!verifyEmailOtp(code, user.mfaEmailCodeHash, user.mfaEmailCodeExpiresAt)) {
        throw new AppError('The email verification code is incorrect or expired.', 401)
      }
    } else {
      if (!user.mfaSecret) throw new AppError('Multi-factor authentication is temporarily unavailable.', 500)
      let secret
      try {
        secret = decryptTotpSecret(user.mfaSecret)
      } catch {
        throw new AppError('Multi-factor authentication is temporarily unavailable.', 500)
      }
      if (!verifyTotp(secret, code)) throw new AppError('The verification code is incorrect.', 401)
    }

    user.mfaEnabled = false
    user.mfaMethod = 'authenticator'
    user.mfaSecret = undefined
    user.pendingMfaSecret = undefined
    user.pendingMfaMethod = undefined
    user.pendingMfaEmailCodeHash = undefined
    user.pendingMfaEmailCodeExpiresAt = undefined
    user.mfaEmailCodeHash = undefined
    user.mfaEmailCodeExpiresAt = undefined
    await saveUser(user)
    return successResponse(res, { mfaEnabled: false }, 'Multi-factor authentication disabled')
  } catch (err) {
    next(err)
  }
}
