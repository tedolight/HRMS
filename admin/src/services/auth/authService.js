import api from '../api/api';
import useAdminStore from '../../store';

export const authService = {
  login: async (credentials) => {
    const response = await api.post('/admin/auth/login', credentials);
    const payload = response?.data || response;
    const token = payload?.token;
    const user = payload?.user;

    if (!token || !user) {
      throw new Error(response?.message || 'Invalid authentication response from server.');
    }

    localStorage.setItem('hrms_admin_token', token);
    useAdminStore.getState().setAdminUser(user);
    return { success: true, token, user };
  },

  logout: async () => {
    localStorage.removeItem('hrms_admin_token');
    sessionStorage.removeItem('hrms_admin_token');
    useAdminStore.getState().setAdminUser(null);
    try {
      await fetch(`${(import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/$/, '')}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch {
      // Ignore network errors on logout
    }
  },

  getCurrentUser: () => {
    return useAdminStore.getState().adminUser;
  },

  isAuthenticated: () => {
    const token = localStorage.getItem('hrms_admin_token') || sessionStorage.getItem('hrms_admin_token');
    return Boolean(token && token !== 'mock_jwt_token_demo');
  },

  requestPasswordReset: async (email) => {
    const response = await api.post('/auth/forgot-password', {
      identifier: String(email || '').trim().toLowerCase(),
      portal: 'admin',
    });
    return response?.data || response;
  },

  confirmPasswordReset: async ({ email, otpCode, newPassword }) => {
    const response = await api.post('/auth/reset-password', {
      identifier: String(email || '').trim().toLowerCase(),
      otpCode: String(otpCode || '').trim(),
      newPassword,
      portal: 'admin',
    });
    return response?.data || response;
  },
};

export default authService;
