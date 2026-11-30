import { AppError } from './response.js'

export function parseQueryValue(value, { field = 'filter', maxLength = 100 } = {}) {
  if (value === undefined) return undefined
  if (typeof value !== 'string') {
    throw new AppError(`${field} must be a single text value.`, 400)
  }

  const normalized = value.trim()
  if (normalized.length > maxLength) {
    throw new AppError(`${field} cannot exceed ${maxLength} characters.`, 400)
  }
  return normalized
}

export function parseSearchTerm(value, options = {}) {
  return parseQueryValue(value, { field: 'search', ...options }) || ''
}

export function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
