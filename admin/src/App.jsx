import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminLayout from './layouts/main/AdminLayout';
import AppRoutes from './routes/config/AppRoutes';
import { Toaster } from 'sonner';
import useAdminStore from './store';
import authService from './services/auth/authService';

export const App = () => {
  const getInitialPath = () => {
    if (typeof window !== 'undefined') {
      // If someone lands with a hash URL like /#/employees, smoothly migrate to /employees
      if (window.location.hash && window.location.hash.startsWith('#/')) {
        const clean = window.location.hash.slice(1);
        window.history.replaceState(null, '', clean);
        return clean;
      }
      return window.location.pathname + window.location.search || '/';
    }
    return '/';
  };

  const [currentPath, setCurrentPath] = useState(getInitialPath);

  const user = useAdminStore(state => state.adminUser);
  const [checking, setChecking] = useState(true);
  const [sessionError, setSessionError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    localStorage.removeItem('hrms_admin_token');
    sessionStorage.removeItem('hrms_admin_token');
    const setUser = useAdminStore.getState().setAdminUser;
    const endSession = () => setUser(null);
    window.addEventListener('admin-session-ended', endSession);
    setChecking(true);
    setSessionError('');
    authService.currentUser()
      .then(profile => { if (active) setUser(profile); })
      .catch(error => {
        if (!active) return;
        setUser(null);
        if (error.status !== 401) setSessionError(error.message);
      })
      .finally(() => { if (active) setChecking(false); });
    return () => {
      active = false;
      window.removeEventListener('admin-session-ended', endSession);
    };
  }, [attempt]);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname + window.location.search || '/');
    };

    const handleHashChange = () => {
      if (window.location.hash && window.location.hash.startsWith('#/')) {
        const clean = window.location.hash.slice(1);
        window.history.replaceState(null, '', clean);
        setCurrentPath(clean);
      }
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  useEffect(() => {
    if (!user || checking) return;
    const hydrate = () => useAdminStore.getState().hydrateFromBackend?.();
    hydrate();
    const timer = window.setInterval(hydrate, 8000);
    const onFocus = () => {
      if (document.visibilityState === 'visible') hydrate();
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onFocus);
    };
  }, [user, checking]);

  useEffect(() => {
    if (checking || sessionError) return;
    const loginPage = currentPath.split('?')[0] === '/login';
    const redirect = !user && !loginPage ? '/login' : user && loginPage ? '/' : null;
    if (redirect) {
      window.history.replaceState(null, '', redirect);
      setCurrentPath(redirect);
    }
  }, [user, checking, sessionError, currentPath]);

  const navigate = (path) => {
    // Normalize path by stripping '#' if passed
    let cleanPath = (path || '/').replace(/^#/, '');
    if (!cleanPath.startsWith('/')) {
      cleanPath = '/' + cleanPath;
    }

    if (window.location.pathname + window.location.search !== cleanPath) {
      window.history.pushState(null, '', cleanPath);
      setCurrentPath(cleanPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (checking) return <p role="status">Checking your admin session…</p>;
  if (sessionError) return <div role="alert">{sessionError} <button onClick={() => setAttempt(n => n + 1)}>Retry</button></div>;
  const isLoginPage = !user || currentPath.split('?')[0] === '/login';

  return (
    <>
      <Toaster position="top-right" richColors closeButton />
      {isLoginPage ? (
        <AnimatePresence mode="wait">
          <motion.div
            key="login"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.25, 0.1, 0.25, 1] }}
          >
            <AppRoutes currentPath="/login" onNavigate={navigate} />
          </motion.div>
        </AnimatePresence>
      ) : (
        <AdminLayout activePath={currentPath} onNavigate={navigate}>
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPath}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.25, 0.1, 0.25, 1] }}
            >
              <AppRoutes currentPath={currentPath} onNavigate={navigate} />
            </motion.div>
          </AnimatePresence>
        </AdminLayout>
      )}
    </>
  );
};

export default App;
