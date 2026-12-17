import api from './api/api.js';

export async function loadDashboard(signal) {
  const { data } = await api.get('/employee/head-department/dashboard', { signal });
  return data;
}

export async function loadTeamLeaders(signal) {
  const { data } = await api.get('/employee/head-department/team-leaders', { signal });
  return data;
}

export async function loadLeaveRequests(signal) {
  const { data } = await api.get('/employee/head-department/leave-requests', { signal });
  return data;
}

export async function decideLeaveRequest(id, status, decisionReason = '') {
  const { data } = await api.patch(
    `/employee/head-department/leave-requests/${encodeURIComponent(id)}/status`,
    { status, decisionReason }
  );
  return data.request;
}

export async function loadProfile(signal) {
  const { data } = await api.get('/employee/profile', { signal });
  return data.profile || data;
}

export async function updateProfilePhoto(dataUrl) {
  const { data } = await api.put('/employee/profile/photo', { dataUrl });
  return data.profile || data;
}

export async function deleteProfilePhoto() {
  const { data } = await api.delete('/employee/profile/photo');
  return data.profile || data;
}

export async function loadNotifications(signal) {
  const { data } = await api.get('/employee/notifications', { signal });
  return Array.isArray(data) ? data : (data?.notifications || []);
}

export async function markNotificationRead(id) {
  const { data } = await api.put(`/employee/notifications/${encodeURIComponent(id)}/read`);
  return data.notification || data;
}
