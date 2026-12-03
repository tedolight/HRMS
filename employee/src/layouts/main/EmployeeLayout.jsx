import React, { useState, useEffect } from 'react';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from '../navigation/Sidebar.jsx';
import Header from '../navigation/Header.jsx';
import useEmployeeStore from '../../store/index.js';
import { resolvePortalPath } from '../../routes/config/routes.js';

export const EmployeeLayout = () => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, searchQuery, fetchNotifications } = useEmployeeStore();

  const resolvedPath = resolvePortalPath(location.pathname, user);
  const handleNavigate = (path) => navigate(resolvePortalPath(path, user));

  useEffect(() => {
    fetchNotifications?.();
    const timer = window.setInterval(() => fetchNotifications?.(), 10000);
    const onFocus = () => {
      if (document.visibilityState === 'visible') fetchNotifications?.();
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onFocus);
    };
  }, [fetchNotifications]);

  if (resolvedPath && resolvedPath !== location.pathname) {
    return <Navigate to={resolvedPath} replace />;
  }

  return (
    <div className="flex min-h-screen bg-[#f4faf7] text-[#0a4738] font-sans antialiased">
      <Sidebar
        activePath={location.pathname}
        onNavigate={handleNavigate}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          activePath={location.pathname}
          onOpenMobile={() => setIsMobileOpen(true)}
          onNavigate={handleNavigate}
        />
        <main id="main-content" className="p-5 sm:p-7 max-w-[1660px] w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
              className="w-full"
            >
              <Outlet context={{ search: searchQuery || '' }} />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

export default EmployeeLayout;
