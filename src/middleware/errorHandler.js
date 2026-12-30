export function notFoundHandler(req, res) {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.originalUrl} does not exist`,
  })
}

export function errorHandler(err, _req, res, _next) {
  if (err?.type === 'entity.parse.failed' || err instanceof SyntaxError) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Malformed JSON in request body',
    })
  }

  const statusCode = err?.statusCode || 500
  return res.status(statusCode).json({
    error: statusCode >= 500 ? 'Internal Server Error' : 'Request Error',
    message: err?.message || 'An unexpected error occurred',
  })
}
