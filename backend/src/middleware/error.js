export function notFoundHandler(request, response) {
  response.status(404).json({
    success: false,
    error: `Route not found: ${request.method} ${request.originalUrl}`,
    message: `Route not found: ${request.method} ${request.originalUrl}`
  })
}

export function errorHandler(error, _request, response, _next) {
  console.error('API Error:', error)

  const statusCode = error.statusCode || error.status || 500
  const message = error.message || 'Unexpected server error'

  if (error.name === 'ValidationError') {
    return response.status(400).json({ success: false, error: message, message })
  }

  if (error.code === 11000) {
    return response.status(409).json({
      success: false,
      error: 'A record with the same unique value already exists',
      message: 'A record with the same unique value already exists'
    })
  }

  if (error.name === 'MongooseError' && error.message.includes('buffering timed out')) {
    return response.status(503).json({
      success: false,
      error: 'Database connection is offline. Please configure MONGODB_URI in backend/.env',
      message: 'Database connection is offline. Please configure MONGODB_URI in backend/.env'
    })
  }

  return response.status(statusCode).json({
    success: false,
    error: message,
    message
  })
}

export default { notFoundHandler, errorHandler }
