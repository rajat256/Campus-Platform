import { rateLimit } from 'express-rate-limit'

function rateLimitResponse(_req, res) {
  res.status(429).json({
    success: false,
    error: 'Too many requests. Please try again later.',
    message: 'Too many requests. Please try again later.'
  })
}

export const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: rateLimitResponse
})

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: rateLimitResponse
})
