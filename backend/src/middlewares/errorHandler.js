/**
 * Express global error handler.
 * Catches anything passed to next(err).
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  console.error('[ERROR]', err.message, err.stack);

  // Postgres unique violation
  if (err.code === '23505') {
    return res.status(409).json({ success: false, error: 'Duplicate entry.' });
  }

  // Postgres foreign key violation
  if (err.code === '23503') {
    return res.status(400).json({ success: false, error: 'Referenced record does not exist.' });
  }

  // Postgres check / not-null violation
  if (err.code === '23502' || err.code === '23514') {
    return res.status(400).json({ success: false, error: 'Invalid data provided.' });
  }

  const statusCode = err.statusCode || 500;
  const message    = err.expose ? err.message : 'Internal server error.';
  res.status(statusCode).json({ success: false, error: message });
};

module.exports = { errorHandler };
