import { dataStore } from '../../models/dataStore.js';
import { sendError } from '../../utils/apiResponse.js';

import { resolveEmployeeIdFromRequest as resolveEmployeeId } from '../auth/auth.controller.js';

export const getDepartmentAttendance = (req, res) => {
  const data = dataStore.getDepartmentContext(resolveEmployeeId(req));
  const assignedDepartment = dataStore.getHeadDepartment(req.account);
  return res.json({ ...data, assignedDepartmentName: assignedDepartment?.name ?? null });
};

export const getDepartmentTeam = (req, res) => {
  const data = dataStore.getDepartmentContext(resolveEmployeeId(req));
  return res.json({ department: data.department, employees: data.employees });
};

export const getDepartmentEmployeeOptions = async (req, res) => {
  const data = await dataStore.getDepartmentEmployeeOptions(resolveEmployeeId(req));
  return res.json(data);
};

export const getDepartmentEnquiries = (req, res) => {
  const department = dataStore.getHeadDepartment(req.account);
  if (!department) return sendError(res, 'You are not assigned as a team leader.', 403);

  const enquiries = dataStore.getEnquiries().filter((enquiry) =>
    dataStore.isDepartmentEnquiry(enquiry, department, req.account.id)
  );
  return res.json({ department: { id: String(department.id), name: department.name }, enquiries });
};

export const createDepartmentEmployee = async (req, res) => {
  const { fullName, email } = req.body || {};
  if (!fullName || !email) {
    return sendError(res, 'Full name and email are required.', 400);
  }
  if (typeof req.body.temporaryPassword !== 'string' || req.body.temporaryPassword.length < 8 || Buffer.byteLength(req.body.temporaryPassword) > 72) {
    return sendError(res, 'Enter a temporary password of at least 8 characters and at most 72 bytes.', 400);
  }
  const employee = await dataStore.change((connection) => {
    const current = dataStore.getEmployeeById(req.account.id);
    if (!current || dataStore.mapToEmployeeUser(current).role !== 'DEPARTMENT_HEAD') return null;
    return dataStore.createDepartmentEmployee(current.id, req.body, connection);
  });
  if (!employee) return sendError(res, 'Team leader access is required.', 403);
  return res.status(201).json({ employee });
};

export const getDepartmentLeaveRequests = (req, res) => {
  const data = dataStore.getTeamLeaderLeaveRequests(resolveEmployeeId(req));
  return res.json(data);
};

export const updateDepartmentLeaveStatus = async (req, res) => {
  const { status, decisionReason = req.body?.notes } = req.body || {};
  if (typeof status !== 'string' || !['APPROVED', 'REJECTED'].includes(status.toUpperCase())) {
    return sendError(res, 'Valid status (APPROVED or REJECTED) is required.', 400);
  }
  if (decisionReason != null && typeof decisionReason !== 'string') {
    return sendError(res, 'Decision reason must be text.', 400);
  }
  const updated = await dataStore.change(() =>
    dataStore.updateEmployeeLeaveByTeamLeader(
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
