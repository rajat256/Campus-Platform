const SENSITIVE_USER_FIELDS = [
  'passwordHash',
  'passwordResetToken',
  'passwordResetExpires',
  'mfaSecret',
  'pendingMfaSecret',
  'pendingMfaMethod',
  'pendingMfaEmailCodeHash',
  'pendingMfaEmailCodeExpiresAt',
  'mfaEmailCodeHash',
  'mfaEmailCodeExpiresAt'
]

export function toSafeUser(user) {
  if (!user || typeof user !== 'object') return user

  const safeUser = typeof user.toObject === 'function' ? user.toObject() : { ...user }
  for (const field of SENSITIVE_USER_FIELDS) {
    delete safeUser[field]
  }
  return safeUser
}
