const env = require('../config/env');

function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `API route not found: ${req.method} ${req.originalUrl}`,
  });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Malformed JSON request payload.',
    });
  }

  if (err?.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      success: false,
      message: 'An account with this email address already exists.',
    });
  }

  console.error('[ServerError]', err.message);

  const statusCode = err.statusCode && err.statusCode >= 400 ? err.statusCode : 500;
  return res.status(statusCode).json({
    success: false,
    message:
      statusCode >= 500 && env.isProduction
        ? 'An unexpected server error occurred. Please try again later.'
        : statusCode >= 500
          ? 'Internal server error. Please check server logs.'
          : err.message,
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
