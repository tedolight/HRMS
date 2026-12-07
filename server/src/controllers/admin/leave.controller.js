import { LeaveModel } from '../../models/leave/leave.model.js';
import { SettingsModel } from '../../models/attendance/attendanceSetting.model.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

export const getLeaveRequests = async (req, res) => {
  try {
    const { status, role } = req.query;
    const requests = await LeaveModel.getAll({ status, role });
    return sendSuccess(res, { count: requests.length, requests }, 'Leave requests retrieved.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to fetch leave requests.', 500);
  }
};

export const createLeaveRequest = async (req, res) => {
  try {
    const { employeeId, startDate, endDate, daysRequested, reason } = req.body || {};
    if (!employeeId || !startDate || !endDate) {
      return sendError(res, 'employeeId, startDate, and endDate are required.', 400);
    }
    const newReq = await LeaveModel.create({
      employeeId,
      startDate,
      endDate,
      daysRequested,
      reason,
    });
    return sendSuccess(res, newReq, 'Leave request created.', 201);
  } catch (err) {
    return sendError(res, err.message || 'Unable to create leave request.', err.statusCode || 400);
  }
};

export const updateLeaveStatus = async (req, res) => {
  try {
    const { status, decisionReason, notes } = req.body || {};
    if (!status || !['APPROVED', 'REJECTED', 'PENDING'].includes(String(status).toUpperCase())) {
      return sendError(res, 'Valid status (APPROVED, REJECTED, PENDING) is required.', 400);
    }
    const existing = await LeaveModel.resolveLeaveRow(req.params.id);
    if (!existing) {
      return sendError(res, `Leave request "${req.params.id}" not found.`, 404);
    }
    if (existing.employeeRole === 'EMPLOYEE' && existing.hasDepartmentHead) {
      return sendError(
        res,
        'Employee leave requests are approved by their Department Head. HR Admin approves Department Head leave requests.',
        403
      );
    }
    const updated = await LeaveModel.updateStatus(req.params.id, status, decisionReason || notes || '');
    return sendSuccess(res, updated, `Leave request marked as ${status}.`);
  } catch (err) {
    return sendError(res, err.message || 'Unable to update leave status.', err.statusCode || 400);
  }
};

export const getLeaveSettings = async (_req, res) => {
  try {
    const settings = await SettingsModel.getLeaveSettings();
    return sendSuccess(res, settings, 'Leave settings retrieved.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to fetch leave settings.', 500);
  }
};

export const updateLeaveSettings = async (req, res) => {
  try {
    const settings = await SettingsModel.updateLeaveSettings(req.body);
    return sendSuccess(res, settings, 'Leave settings updated.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to update leave settings.', 400);
  }
};
