const dashboardService   = require('../services/dashboardService');
const { success, error } = require('../utils/response');

/**
 * GET /dashboard
 */
const getDashboard = async (req, res, next) => {
  try {
    const data = await dashboardService.getDashboard();
    return success(res, data);
  } catch (err) {
    next(err);
  }
};

module.exports = { getDashboard };
