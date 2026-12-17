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

export async function loadDepartmentEnquiries(signal) {
  const { data } = await api.get('/employee/department/enquiries', { signal });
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

export async function loadDepartmentLeaveRequests(signal) {
  const { data } = await api.get(withEmployeeQuery('/employee/department/leave-requests'), { signal });
  return data;
}

export async function decideDepartmentLeaveRequest(id, status, decisionReason = '') {
  const { data } = await api.patch(`/employee/department/leave-requests/${encodeURIComponent(id)}/status`, {
    status,
    decisionReason,
  });
  return data.request;
}
