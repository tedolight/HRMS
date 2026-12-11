import { dataStore } from '../../database/dataStore.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

export const getDepartments = (req, res) => {
  const departments = dataStore.getDepartments();
  const employees = dataStore.getEmployees();

  const enriched = departments.map((d) => ({
    ...d,
    employeeCount: employees.filter((e) => e.department === d.name).length,
  }));

  return sendSuccess(res, enriched, 'Departments retrieved successfully.');
};

export const getDepartmentById = (req, res) => {
  const dept = dataStore.getDepartmentById(req.params.id);
  if (!dept) {
    return sendError(res, `Department "${req.params.id}" not found.`, 404);
  }
  const staff = dataStore.getEmployees({ department: dept.name });
  return sendSuccess(res, { ...dept, staff }, 'Department profile retrieved.');
};

export const createDepartment = (req, res) => {
  const { name, code, description, headId, status, functions, programmes } = req.body;
  if (!name) {
    return sendError(res, 'Department name is required.', 400);
  }

  const dept = dataStore.addDepartment({ name, code, description, headId, status, functions, programmes });
  return sendSuccess(res, dept, 'Department created successfully.', 201);
};

export const updateDepartment = (req, res) => {
  const updated = dataStore.updateDepartment(req.params.id, req.body);
  if (!updated) {
    return sendError(res, `Department "${req.params.id}" not found.`, 404);
  }
  return sendSuccess(res, updated, 'Department updated successfully.');
};

export const deleteDepartment = (req, res) => {
  const deleted = dataStore.deleteDepartment(req.params.id);
  if (!deleted) {
    return sendError(res, `Department "${req.params.id}" not found.`, 404);
  }
  return sendSuccess(res, null, 'Department deleted successfully.');
};

