import { dataStore } from '../../models/dataStore.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

export const getDepartments = (req, res) => {
  const departments = dataStore.getDepartments();
  const enriched = departments.map((d) => ({
    ...d,
    employeeCount: dataStore.getDepartmentEmployees(d).length,
  }));

  return sendSuccess(res, enriched, 'Departments retrieved successfully.');
};

export const getDepartmentById = (req, res) => {
  const dept = dataStore.getDepartmentById(req.params.id);
  if (!dept) {
    return sendError(res, `Department "${req.params.id}" not found.`, 404);
  }
  const staff = dataStore.getDepartmentEmployees(dept);
  return sendSuccess(res, { ...dept, staff }, 'Department profile retrieved.');
};

export const createDepartment = async (req, res) => {
  const { name, code, description, headId, status, functions, programmes } = req.body;
  if (typeof name !== 'string' || !name.trim()) {
    return sendError(res, 'Department name is required.', 400);
  }

  const dept = await dataStore.change(() => dataStore.addDepartment({ name, code, description, headId, status, functions, programmes }));
  return sendSuccess(res, dept, 'Department created successfully.', 201);
};

export const updateDepartment = async (req, res) => {
  const updated = await dataStore.change(() => dataStore.updateDepartment(req.params.id, req.body));
  if (!updated) {
    return sendError(res, `Department "${req.params.id}" not found.`, 404);
  }
  const { department, workforceChanges } = updated;
  return sendSuccess(res, department, 'Department updated successfully.', 200, { workforceChanges });
};

export const deleteDepartment = async (req, res) => {
  const deleted = await dataStore.change(() => dataStore.deleteDepartment(req.params.id));
  if (!deleted) {
    return sendError(res, `Department "${req.params.id}" not found.`, 404);
  }
  return sendSuccess(res, null, 'Department deleted successfully.');
};

