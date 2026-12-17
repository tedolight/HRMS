import axios from 'axios';
import { useHeadStore } from '../../store/index.js';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = window.localStorage.getItem('hrms_head_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const { response } = error;
    if (!response) {
      if (!axios.isCancel(error)) {
        error.message = 'Unable to reach the service. Check your connection and try again.';
      }
      return Promise.reject(error);
    }
    const failure = response.data?.error;
    error.message =
      failure?.message ||
      response.data?.message ||
      'The service could not complete your request. Please try again.';
    if (response.status === 401 && error.config?.url !== '/auth/login') {
      useHeadStore.getState().signOutState();
    }
    return Promise.reject(error);
  }
);

export default api;
