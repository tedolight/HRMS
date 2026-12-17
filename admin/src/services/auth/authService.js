import api from '../api/api';
import useAdminStore from '../../store';

export const authService = {
  async login(credentials) {
    const { data } = await api.post('/admin/auth/login', credentials);
    useAdminStore.getState().setAdminUser(data.user);
    return data.user;
  },

  async logout() {
    await api.post('/admin/auth/logout');
    useAdminStore.getState().setAdminUser(null);
  },

  async currentUser() {
    const { data } = await api.get('/admin/auth/me');
    return data;
  },

  isAuthenticated() {
    return Boolean(useAdminStore.getState().adminUser);
  },
};

export default authService;
