import axios from 'axios';
import useAdminStore from '../../store';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('hrms_admin_token') || sessionStorage.getItem('hrms_admin_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message || error.message || 'An unexpected error occurred';
    if (error.response?.status === 401) {
      localStorage.removeItem('hrms_admin_token');
      sessionStorage.removeItem('hrms_admin_token');
      useAdminStore.getState().setAdminUser(null);
    }
    return Promise.reject(new Error(message));
  }
);

export default api;
