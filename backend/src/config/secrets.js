import { randomBytes } from 'node:crypto'

const configuredSecret = process.env.JWT_SECRET?.trim()
const configuredMfaEncryptionKey = process.env.MFA_ENCRYPTION_KEY?.trim()
const isPlaceholderSecret = configuredSecret?.toLowerCase().startsWith('replace-') || false
const isPlaceholderMfaEncryptionKey = configuredMfaEncryptionKey?.toLowerCase().startsWith('replace-') || false
const isProduction = process.env.NODE_ENV === 'production'

if (isProduction && (
  !configuredSecret ||
  isPlaceholderSecret ||
  Buffer.byteLength(configuredSecret) < 32
)) {
  throw new Error('Production requires a JWT_SECRET of at least 32 bytes.')
}

if (isProduction && (
  !configuredMfaEncryptionKey ||
  isPlaceholderMfaEncryptionKey ||
  Buffer.byteLength(configuredMfaEncryptionKey) < 32
)) {
  throw new Error('Production requires an MFA_ENCRYPTION_KEY of at least 32 bytes.')
}

export const JWT_SECRET = configuredSecret && !isPlaceholderSecret
  ? configuredSecret
  : randomBytes(32).toString('hex')

export const MFA_ENCRYPTION_KEY = configuredMfaEncryptionKey || JWT_SECRET
