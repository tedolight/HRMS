import { AdminDashboardService } from '../../services/admin/dashboard.service.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

export const getDashboardSummary = async (_req, res) => {
  try {
    const summary = await AdminDashboardService.getSummary();
    return sendSuccess(res, summary, 'Admin dashboard summary retrieved successfully.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to retrieve dashboard summary.', 500);
  }
};
