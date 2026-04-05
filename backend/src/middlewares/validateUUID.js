const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const { error } = require('../utils/response');

/**
 * Validate that specified route params are valid v4 UUIDs.
 * Usage: validateUUID('id'), validateUUID('pillarId')
 *
 * @param {...string} params  Names of req.params to validate
 */
const validateUUID = (...params) => (req, res, next) => {
  for (const param of params) {
    if (!UUID_REGEX.test(req.params[param])) {
      return error(res, `Invalid UUID for parameter: ${param}`, 400);
    }
  }
  next();
};

module.exports = { validateUUID };
