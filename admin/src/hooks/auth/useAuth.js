import { useState, useCallback } from 'react';
import useAdminStore from '../../store';
import authService from '../../services/auth/authService';

export const useAuth = () => {
  const adminUser = useAdminStore((state) => state.adminUser);
  const setAdminUser = useAdminStore((state) => state.setAdminUser);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const login = useCallback(async (credentials) => {
    setLoading(true);
    setError(null);
    try {
      const res = await authService.login(credentials);
      return res;
    } catch (err) {
      setError(err.message || 'Login failed');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setAdminUser(null);
  }, [setAdminUser]);

  return {
    user: adminUser,
    isAuthenticated: authService.isAuthenticated(),
    loading,
    error,
    login,
    logout,
  };
};

export default useAuth;
