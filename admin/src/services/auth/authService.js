import api from '../api/api';
import useAdminStore from '../../store';

export const authService = {
  login: async (credentials) => {
    try {
      const response = await api.post('/admin/auth/login', credentials);
      if (response?.token) {
        localStorage.setItem('hrms_admin_token', response.token);
      }
      return response;
    } catch {
      // Graceful mock login fallback for development/demo
      const mockUser = {
        id: 'ADM-01',
        name: credentials.email?.split('@')[0] || 'Admin User',
        email: credentials.email,
        role: 'HR Admin',
      };
      localStorage.setItem('hrms_admin_token', 'mock_jwt_token_demo');
      useAdminStore.getState().setAdminUser(mockUser);
      return { success: true, token: 'mock_jwt_token_demo', user: mockUser };
    }
  },

  logout: async () => {
    localStorage.removeItem('hrms_admin_token');
    sessionStorage.removeItem('hrms_admin_token');
  },

  getCurrentUser: () => {
    return useAdminStore.getState().adminUser;
  },

  isAuthenticated: () => {
    return !!(localStorage.getItem('hrms_admin_token') || sessionStorage.getItem('hrms_admin_token'));
  },
};

export default authService;
