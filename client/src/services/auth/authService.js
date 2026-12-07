import axios from 'axios';
import { getToken, setToken, setUser, clearAuth } from './storageService';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
      clearAuth();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export async function login(email, password) {
  try {
    const { data } = await api.post('/auth/login', {
      email,
      password,
      portal: 'client',
    });
    const payload = data?.data || data;
    if (payload?.token) {
      setToken(payload.token);
    }
    if (payload?.user) {
      setUser(payload.user);
    }
    return { success: true, data: payload };
  } catch (error) {
    const message =
      error.response?.data?.message || 'Login failed. Please try again.';
    return { success: false, error: message };
  }
}

export async function register({ name, email, phone = '', password }) {
  try {
    const { data } = await api.post('/auth/register', { name, email, phone, password });
    const payload = data?.data || data;
    if (payload?.token) {
      setToken(payload.token);
    }
    if (payload?.user) {
      setUser(payload.user);
    }
    return { success: true, data: payload };
  } catch (error) {
    const message =
      error.response?.data?.message || 'Registration failed. Please try again.';
    return { success: false, error: message };
  }
}

export async function logout() {
  try {
    await api.post('/auth/logout');
  } catch {
    // proceed with local cleanup even if server call fails
  } finally {
    clearAuth();
  }
}

export async function getCurrentUser() {
  try {
    const { data } = await api.get('/auth/me');
    if (data.user) {
      setUser(data.user);
    }
    return { success: true, data: data.user || data };
  } catch (error) {
    const message =
      error.response?.data?.message || 'Failed to fetch user profile.';
    return { success: false, error: message };
  }
}

export async function requestPasswordReset(email) {
  try {
    const { data } = await api.post('/auth/forgot-password', {
      identifier: String(email || '').trim().toLowerCase(),
      portal: 'client',
    });
    return { success: true, data: data?.data || data };
  } catch (error) {
    const message = error.response?.data?.message || 'Could not send reset code.';
    return { success: false, error: message };
  }
}

export async function confirmPasswordReset({ email, otpCode, newPassword }) {
  try {
    const { data } = await api.post('/auth/reset-password', {
      identifier: String(email || '').trim().toLowerCase(),
      otpCode: String(otpCode || '').trim(),
      newPassword,
      portal: 'client',
    });
    return { success: true, data: data?.data || data };
  } catch (error) {
    const message = error.response?.data?.message || 'Could not reset password.';
    return { success: false, error: message };
  }
}

export { api };
