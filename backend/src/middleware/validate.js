import { validationResult } from 'express-validator';

export function validateJsonObject(req, res, next) {
  const body = req.body
  if (body !== undefined && (body === null || typeof body !== 'object' || Array.isArray(body))) {
    return res.status(400).json({
      success: false,
      error: 'Request body must be a JSON object.',
      message: 'Request body must be a JSON object.'
    })
  }
  return next()
}

export function validateRequest(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: result.array().map(({ location, path, param, msg }) => ({
        location,
        field: path || param,
        message: msg
      }))
    });
  }
  return next();
}

export function allowOnlyBodyFields(fields) {
  const allowedFields = new Set(fields)
  return (req, res, next) => {
    const bodyFields = Object.keys(req.body || {})
    if (bodyFields.some((field) => !allowedFields.has(field))) {
      return res.status(400).json({
        success: false,
        error: 'Request contains unsupported fields.',
        message: 'Request contains unsupported fields.'
      })
    }
    if (bodyFields.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Request body must include at least one supported field.',
        message: 'Request body must include at least one supported field.'
      })
    }
    return next()
  }
}
