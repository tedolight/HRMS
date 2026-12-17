import { dataStore } from '../../models/dataStore.js';
import { sendError } from '../../utils/apiResponse.js';

const resolveEmployeeId = (req) => req.account.id;

export const getHeadDepartmentDashboard = (req, res) => {
  return res.json(dataStore.getHeadDepartmentDashboard());
};

export const getHeadDepartmentTeamLeaders = (req, res) => {
  return res.json({ teamLeaders: dataStore.getHeadDepartmentTeamLeaders() });
};

export const getHeadDepartmentLeaveRequests = (req, res) => {
  return res.json({ requests: dataStore.getHeadDepartmentLeaveRequests() });
};

export const updateHeadDepartmentLeaveStatus = async (req, res) => {
  const { status, decisionReason = req.body?.notes } = req.body || {};
  if (typeof status !== 'string' || !['APPROVED', 'REJECTED'].includes(status.toUpperCase())) {
    return sendError(res, 'Valid status (APPROVED or REJECTED) is required.', 400);
  }
  if (decisionReason != null && typeof decisionReason !== 'string') {
    return sendError(res, 'Decision reason must be text.', 400);
  }
  const updated = await dataStore.change(() =>
    dataStore.updateTeamLeaderLeaveByHeadDepartment(
      resolveEmployeeId(req),
      req.params.id,
      status,
      decisionReason?.trim() || ''
    )
  );
  if (!updated) {
    return sendError(res, `Leave request "${req.params.id}" not found.`, 404);
  }
  return res.json({ request: updated });
};
