import { dataStore } from '../../database/dataStore.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

export const getLeaveRequests = (req, res) => {
  const { status } = req.query;
  const requests = dataStore.getLeaveRequests(status);
  return sendSuccess(res, { count: requests.length, requests }, 'Leave requests retrieved.');
};

export const createLeaveRequest = (req, res) => {
  const { employeeId, startDate, endDate, daysRequested, reason } = req.body;
  if (!employeeId || !startDate || !endDate) {
    return sendError(res, 'employeeId, startDate, and endDate are required.', 400);
  }

  const employee = dataStore.getEmployeeById(employeeId);
  const newReq = dataStore.addLeaveRequest({
    employeeId,
    employeeName: employee ? employee.name : 'Employee',
    department: employee ? employee.department : 'General',
    startDate,
    endDate,
    daysRequested,
    reason,
  });

  return sendSuccess(res, newReq, 'Leave request created.', 201);
};

export const updateLeaveStatus = (req, res) => {
  const { status, decisionReason } = req.body;
  if (!status || !['APPROVED', 'REJECTED', 'PENDING'].includes(status.toUpperCase())) {
    return sendError(res, 'Valid status (APPROVED, REJECTED, PENDING) is required.', 400);
  }

  const updated = dataStore.updateLeaveStatus(req.params.id, status, decisionReason);
  if (!updated) {
    return sendError(res, `Leave request "${req.params.id}" not found.`, 404);
  }
  return sendSuccess(res, updated, `Leave request marked as ${status}.`);
};

export const getLeaveSettings = (req, res) => {
  const settings = dataStore.getLeaveSettings();
  return sendSuccess(res, settings, 'Leave settings retrieved.');
};

export const updateLeaveSettings = (req, res) => {
  const settings = dataStore.updateLeaveSettings(req.body);
  return sendSuccess(res, settings, 'Leave settings updated.');
};

