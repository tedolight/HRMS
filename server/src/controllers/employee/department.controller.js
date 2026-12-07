import { resolveEmployeeIdFromRequest } from '../auth/auth.controller.js';
import { EmployeeSelfService } from '../../services/employee/dashboard.service.js';
import { LeaveModel } from '../../models/leave/leave.model.js';
import { sendError } from '../../utils/apiResponse.js';

export const getDepartmentAttendance = async (req, res) => {
  try {
    const data = await EmployeeSelfService.getDepartmentContext(resolveEmployeeIdFromRequest(req));
    return res.json(data);
  } catch (err) {
    return sendError(res, err.message || 'Unable to load department attendance.', err.statusCode || 500);
  }
};

export const recordDepartmentAttendance = async (req, res) => {
  try {
    const data = await EmployeeSelfService.recordDepartmentAttendance(
      resolveEmployeeIdFromRequest(req),
      {
        ...req.body,
        checkInIp: req.body?.checkInIp || req.ip || '127.0.0.1',
      }
    );
    return res.status(201).json(data);
  } catch (err) {
    return sendError(res, err.message || 'Unable to save department attendance.', err.statusCode || 400);
  }
};

export const getDepartmentLeave = async (req, res) => {
  try {
    const data = await LeaveModel.getDepartmentLeave(resolveEmployeeIdFromRequest(req), {
      status: req.query?.status,
    });
    return res.json(data);
  } catch (err) {
    return sendError(res, err.message || 'Unable to load department leave requests.', err.statusCode || 500);
  }
};

export const updateDepartmentLeaveStatus = async (req, res) => {
  try {
    const { status, decisionReason, notes } = req.body || {};
    const updated = await LeaveModel.updateDepartmentLeaveStatus(
      resolveEmployeeIdFromRequest(req),
      req.params.id,
      status,
      decisionReason || notes || ''
    );
    if (!updated) {
      return sendError(res, `Leave request "${req.params.id}" not found.`, 404);
    }
    return res.json({ request: updated });
  } catch (err) {
    return sendError(res, err.message || 'Unable to update leave status.', err.statusCode || 400);
  }
};

export const getDepartmentTeam = async (req, res) => {
  try {
    const data = await EmployeeSelfService.getDepartmentContext(resolveEmployeeIdFromRequest(req));
    return res.json({ department: data.department, employees: data.employees });
  } catch (err) {
    return sendError(res, err.message || 'Unable to load department team.', err.statusCode || 500);
  }
};

export const getDepartmentEmployeeOptions = async (req, res) => {
  try {
    const data = await EmployeeSelfService.getDepartmentEmployeeOptions(resolveEmployeeIdFromRequest(req));
    return res.json(data);
  } catch (err) {
    return sendError(res, err.message || 'Unable to load employee options.', err.statusCode || 500);
  }
};

export const createDepartmentEmployee = async (req, res) => {
  try {
    const { fullName, email } = req.body || {};
    if (!fullName || !email) {
      return sendError(res, 'Full name and email are required.', 400);
    }
    const employee = await EmployeeSelfService.createDepartmentEmployee(
      resolveEmployeeIdFromRequest(req),
      req.body
    );
    return res.status(201).json({ employee });
  } catch (err) {
    return sendError(res, err.message || 'Unable to create department employee.', err.statusCode || 400);
  }
};
