import { DepartmentModel } from '../../models/department/department.model.js';
import { AdminDashboardService } from '../../services/admin/dashboard.service.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

export const getDepartments = async (_req, res) => {
  try {
    const departments = await DepartmentModel.getAll();
    return sendSuccess(res, departments, `Retrieved ${departments.length} directorates.`);
  } catch (error) {
    return sendError(res, error.message, 500);
  }
};

export const getDepartmentById = async (req, res) => {
  try {
    const { id } = req.params;
    const dept = await DepartmentModel.getById(id);
    if (!dept) {
      return sendError(res, `Department with ID "${id}" was not found.`, 404);
    }
    return sendSuccess(res, dept, 'Department details retrieved successfully.');
  } catch (error) {
    return sendError(res, error.message, 500);
  }
};

export const getPortalOverview = async (_req, res) => {
  try {
    const overview = await AdminDashboardService.getClientOverview();
    return sendSuccess(res, overview, 'Portal summary indicators retrieved successfully.');
  } catch (error) {
    return sendError(res, error.message, 500);
  }
};
