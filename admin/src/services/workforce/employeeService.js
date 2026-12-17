import api from '../api/api';
import useAdminStore from '../../store';

export const employeeService = {
  getAll: async () => {
    try {
      const data = await api.get('/admin/employees');
      return data;
    } catch {
      return useAdminStore.getState().employees;
    }
  },

  getById: async (id) => {
    try {
      return await api.get(`/admin/employees/${id}`);
    } catch {
      return useAdminStore.getState().employees.find((e) => e.id === id);
    }
  },

  create: async (employeeData) => {
    return api.post('/admin/employees', employeeData);
  },

  update: async (id, updatedData) => {
    return api.put(`/admin/employees/${encodeURIComponent(id)}`, updatedData);
  },

  delete: async (id) => {
    return api.delete(`/admin/employees/${encodeURIComponent(id)}`);
  },
};

export default employeeService;
