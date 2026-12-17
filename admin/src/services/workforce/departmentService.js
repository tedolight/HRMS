import api from '../api/api';
import useAdminStore from '../../store';

export const departmentService = {
  getAll: async () => {
    try {
      return await api.get('/admin/departments');
    } catch {
      return useAdminStore.getState().departments;
    }
  },

  create: (deptData) => api.post('/admin/departments', deptData),

  update: (id, updatedData) => api.put(`/admin/departments/${encodeURIComponent(id)}`, updatedData),

  delete: async (id) => {
    try {
      return await api.delete(`/admin/departments/${id}`);
    } catch {
      useAdminStore.getState().deleteDepartment(id);
      return { success: true, id };
    }
  },
};

export default departmentService;
