import nodemailer from 'nodemailer'
import { AppError } from '../utils/apiResponse.js'

export async function sendMfaEmailCode({ email, name, code, purpose, expiresInMinutes = 10 }) {
  const host = process.env.SMTP_HOST?.trim()
  const user = process.env.SMTP_USER?.trim()
  const password = process.env.SMTP_PASS
  if (!host || !user || !password) {
    throw new AppError('Email verification is not configured. Contact the administrator.', 503)
  }

  const action = purpose === 'login'
    ? 'sign in to your account'
    : purpose === 'disable'
      ? 'disable multi-factor authentication'
      : 'verify your multi-factor authentication setup'
  const transporter = nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_SECURE || 'false') === 'true',
    auth: { user, pass: password }
  })

  await transporter.sendMail({
    from: process.env.SMTP_FROM?.trim() || user,
    to: email,
    subject: 'Your CampusConnect verification code',
    text: `Hello ${name || 'there'},\n\nYour code to ${action} is ${code}. It expires in ${expiresInMinutes} minutes. If you did not request this code, you can ignore this email.`
  })
}
