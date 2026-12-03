import { dataStore } from '../../database/dataStore.js';
import { sendSuccess } from '../../utils/apiResponse.js';

export const getDashboardSummary = (req, res) => {
  const summary = dataStore.getAdminDashboardSummary();
  return sendSuccess(res, summary, 'Admin dashboard summary retrieved successfully.');
};

