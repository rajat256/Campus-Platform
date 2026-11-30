export function notFoundHandler(request, response) {
  response.status(404).json({
    success: false,
    code: 'NOT_FOUND',
    error: 'API route not found.',
    message: 'API route not found.'
  })
}

function getStatusCode(error) {
  if (error.code === 11000) return 409
  if (error.code === 'LIMIT_FILE_SIZE' || error.type === 'entity.too.large') return 413
  if (error.name === 'MulterError' || error.name === 'ValidationError' || error.name === 'CastError') return 400
  if (error.type === 'entity.parse.failed') return 400
  if (error.name === 'MongooseError' && error.message.includes('buffering timed out')) return 503

  const statusCode = Number(error.statusCode || error.status)
  return Number.isInteger(statusCode) && statusCode >= 400 && statusCode <= 599
    ? statusCode
    : 500
}

export function errorHandler(error, request, response, next) {
  if (response.headersSent) return next(error)

  const statusCode = getStatusCode(error)
  let message = statusCode < 500 ? error.message || 'Request failed.' : 'Internal server error.'

  if (error.type === 'entity.parse.failed') {
    message = 'Malformed JSON request body.'
  } else if (error.code === 'LIMIT_FILE_SIZE' || error.type === 'entity.too.large') {
    message = 'The uploaded request is too large.'
  } else if (error.name === 'MulterError') {
    message = 'Invalid file upload.'
  } else if (error.name === 'ValidationError') {
    message = 'Request validation failed.'
  } else if (error.name === 'CastError') {
    message = 'Invalid resource identifier.'
  } else if (error.code === 11000) {
    message = 'A record with the same unique value already exists.'
  } else if (statusCode === 503) {
    message = 'Service temporarily unavailable.'
  }

  if (statusCode >= 500) {
    console.error(JSON.stringify({
      event: 'api_error',
      requestId: request.requestId,
      method: request.method,
      path: request.originalUrl?.split('?')[0] || request.path,
      status: statusCode,
      errorName: error.name || 'Error',
      stack: error.stack
    }))
  }

  return response.status(statusCode).json({
    success: false,
    code: statusCode >= 500 ? 'INTERNAL_SERVER_ERROR' : error.code || 'REQUEST_ERROR',
    error: message,
    message
  })
}

export default { notFoundHandler, errorHandler }
