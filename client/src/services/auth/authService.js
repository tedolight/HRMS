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
    if (error.response?.status === 401) {
      clearAuth();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export async function login(email, password) {
  try {
    const { data } = await api.post('/auth/login', { email, password });
    if (data.token) {
      setToken(data.token);
    }
    if (data.user) {
      setUser(data.user);
    }
    return { success: true, data };
  } catch (error) {
    const message =
      error.response?.data?.message || 'Login failed. Please try again.';
    return { success: false, error: message };
  }
}

export async function register(name, email, password) {
  try {
    const { data } = await api.post('/auth/register', { name, email, password });
    if (data.token) {
      setToken(data.token);
    }
    if (data.user) {
      setUser(data.user);
    }
    return { success: true, data };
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

export { api };
