import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  withCredentials: true,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  response => response.data,
  error => {
    const status = error.response?.status;
    if (status === 401 && !['/admin/auth/login', '/admin/auth/me'].includes(error.config?.url)) {
      window.dispatchEvent(new Event('admin-session-ended'));
    }
    const message = error.response?.data?.message || (error.response
      ? 'The server could not complete the request.'
      : 'Unable to reach the server. Check your connection and try again.');
    return Promise.reject(Object.assign(new Error(message), { status }));
  }
);

export default api;
