import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminLayout from './layouts/main/AdminLayout';
import AppRoutes from './routes/config/AppRoutes';
import Login from './pages/Auth/Login';
import { Toaster } from 'sonner';
import useAdminStore from './store';
import authService from './services/auth/authService';

export const App = () => {
  const adminUser = useAdminStore((state) => state.adminUser);
  const isAuthenticated = Boolean(adminUser) && authService.isAuthenticated();

  const getInitialPath = () => {
    if (typeof window !== 'undefined') {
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
    if (!isAuthenticated) return undefined;
    const hydrate = () => useAdminStore.getState().hydrateFromBackend?.();
    hydrate();
    const timer = window.setInterval(hydrate, 30000);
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
  }, [isAuthenticated]);

  const navigate = (path) => {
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

  const isLoginPage = currentPath.startsWith('/login') || !isAuthenticated;

  return (
    <>
      <Toaster position="top-right" richColors closeButton />
      {isLoginPage ? (
        <AnimatePresence mode="wait">
          <motion.div
            key="admin-login"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.25, 0.1, 0.25, 1] }}
          >
            <Login onNavigate={navigate} />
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
