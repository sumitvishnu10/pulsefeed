import multer from 'multer'

export function notFoundHandler(req, res) {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  })
}

export function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500
  let message = err.message || 'Internal Server Error'

  if (err instanceof multer.MulterError) {
    statusCode = 400
    message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Image size must be 5 MB or less'
        : err.message
  } else if (err.name === 'ValidationError') {
    statusCode = 400
    const firstError = Object.values(err.errors || {})[0]
    message = firstError?.message || 'Validation failed'
  } else if (err.name === 'CastError') {
    statusCode = 400
    message = 'Invalid resource identifier'
  } else if (err.code === 11000) {
    statusCode = 409
    const duplicateField = Object.keys(err.keyPattern || err.keyValue || {})[0]
    message = duplicateField
      ? `${duplicateField.charAt(0).toUpperCase() + duplicateField.slice(1)} is already in use`
      : 'Duplicate value already exists'
  } else if (
    err.name === 'JsonWebTokenError' ||
    err.name === 'TokenExpiredError'
  ) {
    statusCode = 401
    message = 'Invalid or expired authentication token'
  }

  if (statusCode >= 500) {
    console.error('[Error]', err)
  }

  res.status(statusCode).json({ message })
}
