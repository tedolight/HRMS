import { createContext, useContext, useEffect, useRef, useState } from 'react';
import * as auth from '../../services/auth/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const revision = useRef(0);

  useEffect(() => {
    if (localStorage.getItem('portal_registered_users')) {
      localStorage.setItem('portal_needs_registration', '1');
    }
    for (const key of ['portal_registered_users', 'portal_user', 'portal_token', 'hrms_auth_token', 'hrms_auth_user']) {
      localStorage.removeItem(key);
    }

    const refresh = async () => {
      const current = ++revision.current;
      try {
        const profile = await auth.getCurrentUser();
        if (current === revision.current) setUser(profile);
      } catch (error) {
        if (current === revision.current && error.status === 401) setUser(null);
      }
    };
    refresh();
    window.addEventListener('focus', refresh);
    const timer = window.setInterval(() => { if (!document.hidden) refresh(); }, 60000);
    return () => {
      revision.current++;
      window.removeEventListener('focus', refresh);
      window.clearInterval(timer);
    };
  }, []);

  async function login(email, password) {
    const profile = await auth.login(email, password);
    revision.current++;
    setUser(profile);
    return profile;
  }

  async function logout() {
    await auth.logout();
    revision.current++;
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, isAuthenticated: Boolean(user), login, logout, register: auth.register }}>
    {children}
  </AuthContext.Provider>;
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuthContext must be used within an AuthProvider');
  return context;
}

export default AuthContext;
