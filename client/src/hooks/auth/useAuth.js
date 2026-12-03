import { useCallback } from 'react';
import { create } from 'zustand';
import * as authService from '../../services/auth/authService';
import { getUser, getToken } from '../../services/auth/storageService';

const useAuthStore = create((set) => ({
  user: getUser(),
  isAuthenticated: !!getToken(),
  isLoading: false,
  error: null,

  setUser: (user) => set({ user, isAuthenticated: !!user }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  reset: () => set({ user: null, isAuthenticated: false, isLoading: false, error: null }),
}));

export function useAuth() {
  const { user, isAuthenticated, isLoading, error, setUser, setLoading, setError, reset } =
    useAuthStore();

  const login = useCallback(
    async (email, password) => {
      setLoading(true);
      setError(null);
      try {
        const result = await authService.login(email, password);
        if (result.success) {
          setUser(result.data.user);
        } else {
          setError(result.error);
        }
        return result;
      } catch (err) {
        const message = err.message || 'An unexpected error occurred.';
        setError(message);
        return { success: false, error: message };
      } finally {
        setLoading(false);
      }
    },
    [setUser, setLoading, setError]
  );

  const register = useCallback(
    async (name, email, password) => {
      setLoading(true);
      setError(null);
      try {
        const result = await authService.register(name, email, password);
        if (result.success) {
          setUser(result.data.user);
        } else {
          setError(result.error);
        }
        return result;
      } catch (err) {
        const message = err.message || 'An unexpected error occurred.';
        setError(message);
        return { success: false, error: message };
      } finally {
        setLoading(false);
      }
    },
    [setUser, setLoading, setError]
  );

  const logout = useCallback(async () => {
    setLoading(true);
    try {
      await authService.logout();
    } finally {
      reset();
    }
  }, [setLoading, reset]);

  const refreshUser = useCallback(async () => {
    setLoading(true);
    try {
      const result = await authService.getCurrentUser();
      if (result.success) {
        setUser(result.data);
      } else {
        reset();
      }
      return result;
    } catch {
      reset();
      return { success: false, error: 'Session expired.' };
    } finally {
      setLoading(false);
    }
  }, [setUser, setLoading, reset]);

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    register,
    logout,
    refreshUser,
  };
}

export { useAuthStore };
