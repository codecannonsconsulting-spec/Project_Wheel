/**
 * Send a success response.
 * @param {import('express').Response} res
 * @param {*}      data
 * @param {number} [statusCode=200]
 */
const success = (res, data, statusCode = 200) =>
  res.status(statusCode).json({ success: true, data });

/**
 * Send an error response.
 * @param {import('express').Response} res
 * @param {string} message
 * @param {number} [statusCode=500]
 */
const error = (res, message, statusCode = 500) =>
  res.status(statusCode).json({ success: false, error: message });

module.exports = { success, error };
