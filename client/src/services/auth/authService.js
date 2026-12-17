import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  withCredentials: true,
  timeout: 15000,
});

async function request(method, path, body) {
  try {
    const { data } = await api.request({ method, url: '/client/auth/' + path, data: body });
    return data.data;
  } catch (error) {
    const message = error.response?.data?.message || 'Unable to reach the server. Please try again.';
    throw Object.assign(new Error(message), { status: error.response?.status });
  }
}

export const login = (email, password) => request('post', 'login', { email, password });
export const register = ({ name, email, phone, password }) => request('post', 'register', { name, email, phone, password });
export const logout = () => request('post', 'logout');
export const getCurrentUser = () => request('get', 'me');
