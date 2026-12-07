import { EmployeeModel } from '../../models/employee/employee.model.js';
import { LeaveModel } from '../../models/leave/leave.model.js';
import { AttendanceModel } from '../../models/attendance/attendance.model.js';
import { UserModel } from '../../models/auth/user.model.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';
import { isStrongPassword } from '../../utils/sanitize.js';

export const getEmployees = async (req, res) => {
  try {
    const { q, department, status, grade } = req.query;
    const employees = await EmployeeModel.getAll({ q, department, status, grade });
    return sendSuccess(res, { total: employees.length, employees }, 'Employees retrieved successfully.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to list employees.', 500);
  }
};

export const getEmployeeById = async (req, res) => {
  try {
    const employee = await EmployeeModel.getById(req.params.id);
    if (!employee) {
      return sendError(res, `Employee with ID "${req.params.id}" not found.`, 404);
    }
    const [allLeave, attendance] = await Promise.all([
      LeaveModel.getAll(),
      AttendanceModel.getLogs({ employeeId: employee.id }),
    ]);
    const leave = allLeave.filter((l) => l.employeeId === employee.id);
    return sendSuccess(res, { employee, leave, attendance }, 'Employee details retrieved.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to fetch employee.', 500);
  }
};

export const createEmployee = async (req, res) => {
  try {
    const { name, email, department } = req.body || {};
    if (!name || !email || !department) {
      return sendError(res, 'Name, email, and department are mandatory.', 400);
    }
    const newEmp = await EmployeeModel.create(req.body);
    return sendSuccess(res, newEmp, 'Employee added successfully.', 201);
  } catch (err) {
    return sendError(res, err.message || 'Unable to create employee.', err.statusCode || 400);
  }
};

export const updateEmployee = async (req, res) => {
  try {
    const updated = await EmployeeModel.update(req.params.id, req.body);
    if (!updated) {
      return sendError(res, `Employee "${req.params.id}" not found.`, 404);
    }
    return sendSuccess(res, updated, 'Employee updated successfully.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to update employee.', err.statusCode || 400);
  }
};

export const deleteEmployee = async (req, res) => {
  try {
    const deleted = await EmployeeModel.delete(req.params.id);
    if (!deleted) {
      return sendError(res, `Employee "${req.params.id}" not found.`, 404);
    }
    return sendSuccess(res, null, 'Employee removed successfully.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to delete employee.', 500);
  }
};

export const importEmployees = async (req, res) => {
  try {
    const { employees } = req.body || {};
    if (!Array.isArray(employees) || employees.length === 0) {
      return sendError(res, 'A non-empty array of employee objects is required.', 400);
    }
    const imported = await EmployeeModel.importBatch(employees);
    return sendSuccess(
      res,
      { importedCount: imported.length, employees: imported },
      'Batch employees imported successfully.',
      201
    );
  } catch (err) {
    return sendError(res, err.message || 'Batch import failed.', err.statusCode || 400);
  }
};

export const resetEmployeePassword = async (req, res) => {
  try {
    const { temporaryPassword } = req.body || {};
    if (temporaryPassword && !isStrongPassword(temporaryPassword)) {
      return sendError(
        res,
        'Temporary password must be at least 8 characters long and include both a letter and a number.',
        400
      );
    }
    const result = await UserModel.adminResetEmployeePassword(req.params.id, temporaryPassword);
    if (!result) {
      return sendError(res, `Employee "${req.params.id}" not found.`, 404);
    }
    return sendSuccess(
      res,
      result,
      'Temporary password issued. Employee will be required to change it on next login.'
    );
  } catch (err) {
    return sendError(res, err.message || 'Unable to reset employee password.', 500);
  }
};
