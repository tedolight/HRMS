import { dataStore } from '../../database/dataStore.js';
import { sendError } from '../../utils/apiResponse.js';

function resolveEmployeeId(req) {
  return req.query.employeeId || req.user?.id || '2121';
}

export const getDepartmentAttendance = (req, res) => {
  const data = dataStore.getDepartmentContext(resolveEmployeeId(req));
  return res.json(data);
};

export const getDepartmentTeam = (req, res) => {
  const data = dataStore.getDepartmentContext(resolveEmployeeId(req));
  return res.json({ department: data.department, employees: data.employees });
};

export const getDepartmentEmployeeOptions = (req, res) => {
  const data = dataStore.getDepartmentEmployeeOptions(resolveEmployeeId(req));
  return res.json(data);
};

export const createDepartmentEmployee = (req, res) => {
  const { fullName, email } = req.body || {};
  if (!fullName || !email) {
    return sendError(res, 'Full name and email are required.', 400);
  }
  const employee = dataStore.createDepartmentEmployee(resolveEmployeeId(req), req.body);
  return res.status(201).json({ employee });
};
