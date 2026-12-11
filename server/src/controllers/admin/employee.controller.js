import { dataStore } from '../../database/dataStore.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

export const getEmployees = (req, res) => {
  const { q, department, status, grade } = req.query;
  const employees = dataStore.getEmployees({ q, department, status, grade });
  return sendSuccess(res, { total: employees.length, employees }, 'Employees retrieved successfully.');
};

export const getEmployeeById = (req, res) => {
  const employee = dataStore.getEmployeeById(req.params.id);
  if (!employee) {
    return sendError(res, `Employee with ID "${req.params.id}" not found.`, 404);
  }
  const leave = (dataStore.getLeaveRequests() || []).filter((l) => l.employeeId === employee.id);
  const attendance = (dataStore.getAttendanceLogs() || []).filter((a) => a.employeeId === employee.id);

  return sendSuccess(res, { employee, leave, attendance }, 'Employee details retrieved.');
};

export const createEmployee = (req, res) => {
  const { name, email, department, grade, basicSalary, status, hiredDate, qualification, role, portalRole, password, temporaryPassword, mustChangePassword } = req.body;
  if (!name || !email || !department) {
    return sendError(res, 'Name, email, and department are mandatory.', 400);
  }

  const newEmp = dataStore.addEmployee({
    name,
    email,
    department,
    grade,
    basicSalary,
    status,
    hiredDate,
    qualification,
    role,
    portalRole,
    password,
    temporaryPassword,
    mustChangePassword,
  });

  return sendSuccess(res, newEmp, 'Employee added successfully.', 201);
};

export const updateEmployee = (req, res) => {
  const updated = dataStore.updateEmployee(req.params.id, req.body);
  if (!updated) {
    return sendError(res, `Employee "${req.params.id}" not found.`, 404);
  }
  return sendSuccess(res, updated, 'Employee updated successfully.');
};

export const deleteEmployee = (req, res) => {
  const deleted = dataStore.deleteEmployee(req.params.id);
  if (!deleted) {
    return sendError(res, `Employee "${req.params.id}" not found.`, 404);
  }
  return sendSuccess(res, null, 'Employee removed successfully.');
};

export const importEmployees = (req, res) => {
  const { employees } = req.body;
  if (!Array.isArray(employees) || employees.length === 0) {
    return sendError(res, 'A non-empty array of employee objects is required.', 400);
  }

  const imported = dataStore.importEmployees(employees);
  return sendSuccess(res, { importedCount: imported.length, employees: imported }, 'Batch employees imported successfully.', 201);
};

