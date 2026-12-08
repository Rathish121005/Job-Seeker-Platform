/**
 * Handles unmatched API routes with a standardized 404 JSON payload.
 */
const notFound = (req, res, _next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
};

/**
 * Centralized Express error handler.
 * Returns sanitized error messages without leaking stack traces or sensitive fields in production.
 */
const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode || (res.statusCode >= 400 ? res.statusCode : 500);
  let message = err.message || 'Internal server error.';

  // Handle MongoDB duplicate key errors cleanly
  if (err.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(err.keyValue || {})[0] || 'field';
    message =
      duplicateField === 'email'
        ? 'An account with this email address already exists.'
        : `Duplicate value provided for ${duplicateField}.`;
  }

  // Handle Mongoose validation errors
  if (err.name === 'ValidationError') {
    statusCode = 400;
    const firstError = Object.values(err.errors || {})[0];
    message = firstError ? firstError.message : 'Invalid input data.';
  }

  // Handle invalid Mongo ObjectId errors
  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid resource identifier.';
  }

  if (process.env.NODE_ENV !== 'production') {
    console.error(`[Error ${statusCode}]:`, message);
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = {
  notFound,
  errorHandler,
};
