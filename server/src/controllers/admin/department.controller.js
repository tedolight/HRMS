import { DepartmentModel } from '../../models/department/department.model.js';
import { EmployeeModel } from '../../models/employee/employee.model.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

export const getDepartments = async (_req, res) => {
  try {
    const departments = await DepartmentModel.getAll();
    return sendSuccess(res, departments, 'Departments retrieved successfully.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to fetch departments.', 500);
  }
};

export const getDepartmentById = async (req, res) => {
  try {
    const dept = await DepartmentModel.getById(req.params.id);
    if (!dept) {
      return sendError(res, `Department "${req.params.id}" not found.`, 404);
    }
    const staff = await EmployeeModel.getAll({ department: dept.name });
    return sendSuccess(res, { ...dept, staff }, 'Department profile retrieved.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to fetch department.', 500);
  }
};

export const createDepartment = async (req, res) => {
  try {
    const { name } = req.body || {};
    if (!name) {
      return sendError(res, 'Department name is required.', 400);
    }
    const dept = await DepartmentModel.create(req.body);
    return sendSuccess(res, dept, 'Department created successfully.', 201);
  } catch (err) {
    return sendError(res, err.message || 'Unable to create department.', err.statusCode || 400);
  }
};

export const updateDepartment = async (req, res) => {
  try {
    const updated = await DepartmentModel.update(req.params.id, req.body);
    if (!updated) {
      return sendError(res, `Department "${req.params.id}" not found.`, 404);
    }
    return sendSuccess(res, updated, 'Department updated successfully.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to update department.', err.statusCode || 400);
  }
};

export const deleteDepartment = async (req, res) => {
  try {
    const deleted = await DepartmentModel.delete(req.params.id);
    if (!deleted) {
      return sendError(res, `Department "${req.params.id}" not found.`, 404);
    }
    return sendSuccess(res, null, 'Department deleted successfully.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to delete department.', 500);
  }
};
