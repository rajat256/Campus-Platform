import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'

export function createTotpSecret() {
  const bytes = randomBytes(20)
  let bits = ''
  for (const byte of bytes) bits += byte.toString(2).padStart(8, '0')

  let secret = ''
  for (let i = 0; i < bits.length; i += 5) {
    secret += BASE32_ALPHABET[parseInt(bits.slice(i, i + 5).padEnd(5, '0'), 2)]
  }
  return secret
}

function decodeBase32(secret) {
  const normalized = secret.replace(/[\s=-]/g, '').toUpperCase()
  let bits = ''
  for (const char of normalized) {
    const value = BASE32_ALPHABET.indexOf(char)
    if (value < 0) throw new Error('Invalid TOTP secret')
    bits += value.toString(2).padStart(5, '0')
  }

  const bytes = []
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    bytes.push(parseInt(bits.slice(i, i + 8), 2))
  }
  return Buffer.from(bytes)
}

export function verifyTotp(secret, token, timestamp = Date.now()) {
  if (!/^\d{6}$/.test(String(token))) return false

  const key = decodeBase32(secret)
  const counter = Math.floor(timestamp / 30000)
  const supplied = Buffer.from(String(token))

  for (let offset = -1; offset <= 1; offset += 1) {
    const message = Buffer.alloc(8)
    message.writeBigUInt64BE(BigInt(counter + offset))
    const digest = createHmac('sha1', key).update(message).digest()
    const index = digest[digest.length - 1] & 0x0f
    const code = ((digest.readUInt32BE(index) & 0x7fffffff) % 1000000)
      .toString()
      .padStart(6, '0')
    const expected = Buffer.from(code)
    if (supplied.length === expected.length && timingSafeEqual(supplied, expected)) return true
  }

  return false
}

function encryptionKey() {
  const secret = process.env.MFA_ENCRYPTION_KEY || process.env.JWT_SECRET || 'campusconnect-secret-key-production-development-2026'
  return createHash('sha256').update(secret).digest()
}

export function encryptTotpSecret(secret) {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', encryptionKey(), iv)
  const encrypted = Buffer.concat([cipher.update(secret, 'utf8'), cipher.final()])
  return [iv.toString('hex'), cipher.getAuthTag().toString('hex'), encrypted.toString('hex')].join(':')
}

export function decryptTotpSecret(encryptedSecret) {
  const [iv, authTag, encrypted] = encryptedSecret.split(':')
  const decipher = createDecipheriv('aes-256-gcm', encryptionKey(), Buffer.from(iv, 'hex'))
  decipher.setAuthTag(Buffer.from(authTag, 'hex'))
  return Buffer.concat([
    decipher.update(Buffer.from(encrypted, 'hex')),
    decipher.final()
  ]).toString('utf8')
}
