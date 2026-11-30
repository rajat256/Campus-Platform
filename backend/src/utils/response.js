export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

export function parsePaginationParams(
  query = {},
  { defaultLimit = 10, maxLimit = 100, maxSkip = 100000 } = {}
) {
  const parsePositiveInteger = (value, fallback, field) => {
    if (value === undefined) return fallback
    if (
      (typeof value !== 'string' && typeof value !== 'number') ||
      !/^\d+$/.test(String(value)) ||
      !Number.isSafeInteger(Number(value)) ||
      Number(value) < 1
    ) {
      throw new AppError(`${field} must be a positive whole number.`, 400)
    }
    return Number(value)
  }

  const page = parsePositiveInteger(query.page, 1, 'page')
  const limit = parsePositiveInteger(query.limit, defaultLimit, 'limit')
  if (limit > maxLimit) {
    throw new AppError(`limit cannot exceed ${maxLimit}.`, 400)
  }

  const skip = (page - 1) * limit
  if (!Number.isSafeInteger(skip) || skip > maxSkip) {
    throw new AppError(`page cannot exceed the supported offset of ${maxSkip}.`, 400)
  }

  return { page, limit, skip }
}

export function successResponse(res, data, message = 'Success', statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

export function createPaginationMetadata(page, limit, total) {
  const totalItems = Math.max(0, Number(total) || 0)
  const totalPages = Math.ceil(totalItems / limit)
  return {
    page,
    limit,
    total: totalItems,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1
  }
}

export function errorResponse(res, message = 'Internal server error', statusCode = 500, errors = null) {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
}

export function paginatedResponse(res, data, page = 1, limit = 10, total = 0, message = 'Success') {
  const currentPage = Math.max(1, parseInt(page, 10) || 1);
  const limitPerPage = Math.max(1, parseInt(limit, 10) || 10);
  const totalItems = Math.max(0, parseInt(total, 10) || 0);

  return res.status(200).json({
    success: true,
    message,
    data,
    pagination: createPaginationMetadata(currentPage, limitPerPage, totalItems),
  });
}

export default {
  AppError,
  createPaginationMetadata,
  parsePaginationParams,
  successResponse,
  errorResponse,
  paginatedResponse,
};
