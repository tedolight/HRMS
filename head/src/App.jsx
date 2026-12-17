import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { restoreSession } from './services/auth/authService.js';
import { useHeadStore } from './store/index.js';
import HeadLayout from './layouts/HeadLayout.jsx';
import Login from './pages/Auth/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import LeaveRequests from './pages/LeaveRequests.jsx';
import TeamLeaders from './pages/TeamLeaders.jsx';
import MyProfile from './pages/Profile/MyProfile.jsx';
import Notifications from './pages/Notifications.jsx';
import ChangePassword from './pages/Profile/ChangePassword.jsx';

function ProtectedRoutes() {
  const { user, phase } = useHeadStore();
  if (phase === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-[#516d63]">
        Loading Head Department Portal…
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <HeadLayout />;
}

export default function App() {
  const { setUser, setPhase } = useHeadStore();

  useEffect(() => {
    const controller = new AbortController();
    restoreSession(controller.signal)
      .then((account) => {
        setUser(account);
        setPhase('ready');
      })
      .catch(() => {
        setUser(null);
        setPhase('ready');
      });
    return () => controller.abort();
  }, [setPhase, setUser]);

  return (
    <>
      <Toaster position="top-right" richColors />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<ProtectedRoutes />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/leave-requests" element={<LeaveRequests />} />
          <Route path="/team-leaders" element={<TeamLeaders />} />
          <Route path="/profile" element={<MyProfile />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/change-password" element={<ChangePassword />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </>
  );
}
