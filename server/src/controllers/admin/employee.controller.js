import { dataStore, publicEmployee } from '../../models/dataStore.js';
import { listJobGrades } from '../../models/employee/grade.model.js';
import { upsertHeadUser } from '../../models/head/headUser.model.js';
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

  return sendSuccess(res, { employee: publicEmployee(employee), leave, attendance }, 'Employee details retrieved.');
};

export const createEmployee = async (req, res) => {
  const { name, email, department, grade, basicSalary, status, hiredDate, qualification } = req.body;
  if (!name || !email || !department) {
    return sendError(res, 'Name, email, and department are mandatory.', 400);
  }

  const jobGrades = await listJobGrades();
  if (!jobGrades.length) {
    return sendError(res, 'Create at least one civil job grade before registering an employee.', 400);
  }
  const matchedGrade = jobGrades.find((g) => g.name === grade);
  if (!matchedGrade) {
    return sendError(res, 'Select a valid civil job grade.', 400);
  }
  const resolvedSalary = Number(matchedGrade.salary) > 0 ? Number(matchedGrade.salary) : Number(basicSalary);
  if (!Number.isFinite(resolvedSalary) || resolvedSalary <= 0) {
    return sendError(res, 'Job grade salary must be greater than ETB 0.', 400);
  }

  const { employee, leadershipChanges } = await dataStore.change(() => dataStore.addEmployee({
    id: req.body.id,
    gender: req.body.gender,
    birthDate: req.body.birthDate,
    employmentType: req.body.employmentType,
    portalRole: req.body.portalRole,
    temporaryPassword: req.body.temporaryPassword,
    name,
    email,
    department,
    grade: matchedGrade.name,
    basicSalary: resolvedSalary,
    status,
    hiredDate,
    qualification,
  }));

  if (employee?.role === 'HEAD_DEPARTMENT') {
    await upsertHeadUser(employee);
  }

  return sendSuccess(res, publicEmployee(employee), 'Employee added successfully.', 201,
    leadershipChanges && { leadershipChanges });
};

export const updateEmployee = async (req, res) => {
  const updated = await dataStore.change(() => dataStore.updateEmployee(req.params.id, req.body));
  if (!updated) {
    return sendError(res, `Employee "${req.params.id}" not found.`, 404);
  }
  const { employee, leadershipChanges } = updated;
  if (employee?.role === 'HEAD_DEPARTMENT') {
    await upsertHeadUser(employee);
  }
  return sendSuccess(res, publicEmployee(employee), 'Employee updated successfully.', 200,
    leadershipChanges && { leadershipChanges });
};

export const deleteEmployee = async (req, res) => {
  const deleted = await dataStore.change(() => dataStore.deleteEmployee(req.params.id));
  if (!deleted) {
    return sendError(res, `Employee "${req.params.id}" not found.`, 404);
  }
  return sendSuccess(res, null, 'Employee removed successfully.');
};

export const importEmployees = async (req, res) => {
  const { employees } = req.body;
  if (!Array.isArray(employees) || employees.length === 0) {
    return sendError(res, 'A non-empty array of employee objects is required.', 400);
  }

  const imported = await dataStore.change(() => dataStore.importEmployees(employees));
  return sendSuccess(res, { importedCount: imported.length, employees: imported }, 'Batch employees imported successfully.', 201);
};

