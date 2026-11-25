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

export function successResponse(res, data, message = 'Success', statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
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

  const totalPages = Math.ceil(totalItems / limitPerPage);
  const hasNextPage = currentPage < totalPages;
  const hasPrevPage = currentPage > 1;

  return res.status(200).json({
    success: true,
    message,
    data,
    pagination: {
      page: currentPage,
      limit: limitPerPage,
      total: totalItems,
      totalPages,
      hasNextPage,
      hasPrevPage,
    },
  });
}

export default {
  AppError,
  successResponse,
  errorResponse,
  paginatedResponse,
};
