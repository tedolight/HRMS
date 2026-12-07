import { resolveEmployeeIdFromRequest } from '../auth/auth.controller.js';
import { RewardModel } from '../../models/employee/reward.model.js';
import { sendError } from '../../utils/apiResponse.js';

export const getRewards = async (req, res) => {
  try {
    const employeeId = resolveEmployeeIdFromRequest(req);
    const data = await RewardModel.getEmployeeRewards(employeeId);
    return res.json(data);
  } catch (err) {
    return sendError(res, err.message || 'Unable to load rewards.', err.statusCode || 500);
  }
};
