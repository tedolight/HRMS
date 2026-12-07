import api from '../api/api';
import useAdminStore from '../../store';

export const leaveService = {
  getAll: async () => {
    try {
      return await api.get('/admin/leave/requests');
    } catch {
      return useAdminStore.getState().leaveRequests;
    }
  },

  submit: async (leaveData) => {
    try {
      return await api.post('/admin/leave/requests', leaveData);
    } catch {
      useAdminStore.getState().addLeaveRequest(leaveData);
      return leaveData;
    }
  },

  updateStatus: async (id, status, notes = '') => {
    try {
      return await api.patch(`/admin/leave/requests/${id}/status`, { status, notes });
    } catch {
      useAdminStore.getState().updateLeaveStatus(id, status, notes);
      return { success: true, id, status, notes };
    }
  },
};

export default leaveService;
