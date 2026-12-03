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
    try {
      return await api.post('/admin/employees', employeeData);
    } catch {
      useAdminStore.getState().addEmployee(employeeData);
      return employeeData;
    }
  },

  update: async (id, updatedData) => {
    try {
      return await api.put(`/admin/employees/${id}`, updatedData);
    } catch {
      useAdminStore.getState().updateEmployee(id, updatedData);
      return { id, ...updatedData };
    }
  },

  delete: async (id) => {
    try {
      return await api.delete(`/admin/employees/${id}`);
    } catch {
      useAdminStore.getState().deleteEmployee(id);
      return { success: true, id };
    }
  },
};

export default employeeService;
