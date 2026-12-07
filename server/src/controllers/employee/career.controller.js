import { resolveEmployeeIdFromRequest } from '../auth/auth.controller.js';
import { CareerMilestoneModel } from '../../models/employee/careerMilestone.model.js';
import { sendError } from '../../utils/apiResponse.js';

export const getCareer = async (req, res) => {
  try {
    const employeeId = resolveEmployeeIdFromRequest(req);
    const data = await CareerMilestoneModel.getEmployeeCareer(employeeId);
    return res.json(data);
  } catch (err) {
    return sendError(res, err.message || 'Unable to load career milestones.', err.statusCode || 500);
  }
};
