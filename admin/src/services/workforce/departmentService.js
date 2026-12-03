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

  create: async (deptData) => {
    try {
      return await api.post('/admin/departments', deptData);
    } catch {
      useAdminStore.getState().addDepartment(deptData);
      return deptData;
    }
  },

  update: async (id, updatedData) => {
    try {
      return await api.put(`/admin/departments/${id}`, updatedData);
    } catch {
      useAdminStore.getState().updateDepartment(id, updatedData);
      return { id, ...updatedData };
    }
  },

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
