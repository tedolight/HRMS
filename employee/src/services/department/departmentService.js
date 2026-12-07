import api from '../api/api.js';
import { useEmployeeStore } from '../../store/index.js';

function withEmployeeQuery(path) {
  const empId = useEmployeeStore.getState().user?.id;
  return empId ? `${path}?employeeId=${encodeURIComponent(empId)}` : path;
}

export async function loadDepartmentAttendance(signal) {
  const { data } = await api.get(withEmployeeQuery('/employee/department/attendance'), { signal });
  return data;
}

export async function loadDepartmentTeam(signal) {
  const { data } = await api.get(withEmployeeQuery('/employee/department/team'), { signal });
  return data;
}

export async function loadDepartmentEmployeeOptions(signal) {
  const { data } = await api.get(withEmployeeQuery('/employee/department/employee-options'), { signal });
  return data;
}

export async function createDepartmentEmployee(payload) {
  const { data } = await api.post(withEmployeeQuery('/employee/department/employees'), payload);
  return data.employee;
}

export async function recordDepartmentAttendance(payload) {
  const { data } = await api.post(withEmployeeQuery('/employee/department/attendance'), payload);
  return data;
}

export async function loadDepartmentLeave(status = '', signal = undefined) {
  const base = withEmployeeQuery('/employee/department/leave');
  const url = status ? `${base}${base.includes('?') ? '&' : '?'}status=${encodeURIComponent(status)}` : base;
  const { data } = await api.get(url, { signal });
  return data;
}

export async function updateDepartmentLeaveStatus(id, status, decisionReason = '') {
  const { data } = await api.patch(
    withEmployeeQuery(`/employee/department/leave/${encodeURIComponent(id)}/status`),
    { status, decisionReason }
  );
  return data.request;
}
