import { dataStore } from '../../models/dataStore.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

export const getLeaveRequests = (req, res) => {
  const { status } = req.query;
  const requests = dataStore.getLeaveRequests(status);
  return sendSuccess(res, { count: requests.length, requests }, 'Leave requests retrieved.');
};

export const createLeaveRequest = async (req, res) => {
  const { employeeId, startDate, endDate, daysRequested, reason } = req.body;
  if (!employeeId || !startDate || !endDate) {
    return sendError(res, 'employeeId, startDate, and endDate are required.', 400);
  }

  const employee = dataStore.getEmployeeById(employeeId);
  const newReq = await dataStore.change(() => dataStore.addLeaveRequest({
    employeeId,
    employeeName: employee ? employee.name : 'Employee',
    department: employee ? employee.department : 'General',
    startDate,
    endDate,
    daysRequested,
    reason,
  }));

  return sendSuccess(res, newReq, 'Leave request created.', 201);
};

export const updateLeaveStatus = async (req, res) => {
  const { status, decisionReason = req.body.notes } = req.body;
  if (typeof status !== 'string' || !['APPROVED', 'REJECTED', 'PENDING'].includes(status.toUpperCase())) {
    return sendError(res, 'Valid status (APPROVED, REJECTED, PENDING) is required.', 400);
  }

  if (decisionReason != null && typeof decisionReason !== 'string') {
    return sendError(res, 'Decision reason must be text.', 400);
  }
  const updated = await dataStore.change(() =>
    dataStore.updateTeamLeaderLeaveByAdmin(
      req.params.id,
      status,
      decisionReason?.trim() || '',
      req.account
    )
  );
  if (!updated) {
    return sendError(res, `Leave request "${req.params.id}" not found.`, 404);
  }
  return sendSuccess(res, updated, `Leave request marked as ${status}.`);
};

export const getLeaveSettings = (req, res) => {
  const settings = dataStore.getLeaveSettings();
  return sendSuccess(res, settings, 'Leave settings retrieved.');
};

export const updateLeaveSettings = async (req, res) => {
  const settings = await dataStore.change(() => dataStore.updateLeaveSettings(req.body));
  return sendSuccess(res, settings, 'Leave settings updated.');
};

