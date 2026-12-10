export function notFound(req, res) {
  res.status(404).json({ message: 'Resource not found.' });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  const status = Number.isInteger(error.status) ? error.status : 500;
  if (process.env.NODE_ENV !== 'production') console.error(error);
  res.status(status).json({ message: status >= 500 && process.env.NODE_ENV === 'production' ? 'Something went wrong.' : error.message || 'Request failed.' });
}
