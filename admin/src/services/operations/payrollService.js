import api from '../api/api';
import useAdminStore from '../../store';

export const payrollService = {
  getAll: async () => {
    try {
      return await api.get('/admin/payroll');
    } catch {
      return useAdminStore.getState().payrollRecords;
    }
  },

  getDeductions: async () => {
    try {
      return await api.get('/admin/payroll/policy');
    } catch {
      return useAdminStore.getState().deductions;
    }
  },

  processItem: async (id) => {
    try {
      return await api.post(`/admin/payroll/runs/${id}/forward`);
    } catch {
      useAdminStore.getState().processPayrollItem(id);
      return { success: true, id };
    }
  },

  addDeduction: async (deduction) => {
    try {
      return await api.post('/admin/payroll/deductions', deduction);
    } catch {
      useAdminStore.getState().addDeduction(deduction);
      return deduction;
    }
  },

  deleteDeduction: async (id) => {
    try {
      return await api.delete(`/admin/payroll/deductions/${id}`);
    } catch {
      useAdminStore.getState().deleteDeduction(id);
      return { success: true, id };
    }
  },
};

export default payrollService;
