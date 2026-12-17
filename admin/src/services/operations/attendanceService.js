import api from '../api/api';
import useAdminStore from '../../store';

export const attendanceService = {
  getAll: async () => {
    try {
      return await api.get('/admin/attendance');
    } catch {
      return useAdminStore.getState().attendanceRecords;
    }
  },

  record: async (record) => {
    try {
      return await api.post('/admin/attendance', record);
    } catch {
      useAdminStore.getState().recordAttendance(record);
      return record;
    }
  },

  update: async (id, updated) => {
    try {
      return await api.put(`/admin/attendance/${id}`, updated);
    } catch {
      useAdminStore.getState().updateAttendance(id, updated);
      return { id, ...updated };
    }
  },
};

export default attendanceService;
