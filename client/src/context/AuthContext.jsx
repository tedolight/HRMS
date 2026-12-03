import { createContext, useContext, useEffect } from 'react';
import { useAuth } from '../hooks/auth/useAuth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const auth = useAuth();

  useEffect(() => {
    if (auth.isAuthenticated && !auth.user) {
      auth.refreshUser();
    }
  }, []);

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
}
