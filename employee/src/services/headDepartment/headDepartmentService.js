import api from '../api/api.js';

export async function loadHeadDepartmentDashboard(signal) {
  const { data } = await api.get('/employee/head-department/dashboard', { signal });
  return data;
}

export async function loadHeadDepartmentTeamLeaders(signal) {
  const { data } = await api.get('/employee/head-department/team-leaders', { signal });
  return data;
}

export async function loadHeadDepartmentLeaveRequests(signal) {
  const { data } = await api.get('/employee/head-department/leave-requests', { signal });
  return data;
}

export async function decideHeadDepartmentLeaveRequest(id, status, decisionReason = '') {
  const { data } = await api.patch(`/employee/head-department/leave-requests/${encodeURIComponent(id)}/status`, {
    status,
    decisionReason,
  });
  return data.request;
}
