import React, { useCallback, useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarCheck2,
  Users,
  User,
  Bell,
  Lock,
  LogOut,
  Menu,
  X,
  CheckCheck,
} from 'lucide-react';
import { useHeadStore } from '../store/index.js';
import { signOut } from '../services/auth/authService.js';
import {
  loadNotifications,
  markNotificationRead,
} from '../services/headDepartmentService.js';
import BrandMark from '../components/BrandMark.jsx';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/leave-requests', label: 'Team Leader Leave', icon: CalendarCheck2 },
  { to: '/team-leaders', label: 'Team Leaders', icon: Users },
  { to: '/profile', label: 'My Profile', icon: User },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/change-password', label: 'Change Password', icon: Lock },
];

export default function HeadLayout() {
  const { user, signOutState } = useHeadStore();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const notifRef = useRef(null);

  const refreshNotifications = useCallback(async () => {
    try {
      const list = await loadNotifications();
      setNotifications(list);
    } catch {
      /* Ignore background poll errors */
    }
  }, []);

  useEffect(() => {
    void refreshNotifications();
    const timer = setInterval(refreshNotifications, 30000);
    return () => clearInterval(timer);
  }, [refreshNotifications]);

  useEffect(() => {
    function handleOutside(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  async function handleNotificationClick(notif) {
    if (!notif.read) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
      );
      void markNotificationRead(notif.id).catch(() => {});
    }
    setNotifOpen(false);
    if (notif.link && notif.link.includes('leave')) {
      navigate('/leave-requests');
    } else {
      navigate('/notifications');
    }
  }

  async function handleMarkRead(e, notif) {
    e.stopPropagation();
    setNotifications((prev) =>
      prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
    );
    void markNotificationRead(notif.id).catch(() => {});
  }

  async function handleSignOut() {
    await signOut();
    signOutState();
    navigate('/login', { replace: true });
  }

  const sidebarContent = (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#092f24] via-[#0b3d2f] to-[#06221a] text-[#d1fae5] border-r border-[#124b3b] select-none">
      <div className="p-5 flex items-center justify-between border-b border-[#145341]/60">
        <div className="flex items-center gap-3">
          <BrandMark className="w-20 h-21 shrink-0 drop-shadow" />
          <div>
            <strong className="block text-[20px] font-bold tracking-tight text-white leading-tight">
              HRMS
            </strong>
            <small className="text-[10px] block text-[#a7f3d0] tracking-wide">
              Head Department Portal
            </small>
          </div>
        </div>
        {mobileOpen && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="p-1 rounded-lg text-[#d1fae5] hover:bg-white/10 lg:hidden cursor-pointer"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-lg text-[13px] transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-[#0d6b52] to-[#0a5742] text-white font-semibold shadow-xs'
                    : 'text-[#d1fae5]/80 hover:bg-white/10 hover:text-white font-medium'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0 opacity-85" />
              <span className="flex-1">{item.label}</span>
              {item.to === '/notifications' && unreadCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#10ba91] text-[#06221a]">
                  {unreadCount}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3.5 m-3 rounded-xl bg-[#082b2c] border border-white/5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-white truncate">Head Department</p>
          <p className="text-[10px] text-[#8ea7a5] truncate">
            {user?.fullName || user?.id}
          </p>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          title="Sign out"
          className="p-2 rounded-lg text-[#d1fae5]/80 hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#f4faf7]">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 h-full">{sidebarContent}</div>
          <div
            className="flex-1 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 bg-white border-b border-[#dbeae5] px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="p-2 rounded-lg text-[#0a4738] hover:bg-[#e6f7f1] lg:hidden cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-xs font-semibold text-[#516d63]">
              Hadiya Zone Science &amp; IT Department
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => {
                  const next = !notifOpen;
                  setNotifOpen(next);
                  if (next) void refreshNotifications();
                }}
                aria-label="Notifications"
                className="relative p-2 rounded-lg text-[#0a4738] hover:bg-[#e6f7f1] transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#e11d48] text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-[#dbeae5] bg-white shadow-lg overflow-hidden z-40">
                  <div className="px-4 py-3 border-b border-[#eef5f2] flex items-center justify-between">
                    <span className="text-xs font-bold text-[#0a4738]">Notifications</span>
                    <span className="text-[10px] font-semibold text-[#516d63]">
                      {unreadCount} unread
                    </span>
                  </div>

                  <div className="max-h-72 overflow-y-auto divide-y divide-[#eef5f2]">
                    {notifications.length === 0 ? (
                      <div className="p-5 text-center text-xs text-[#516d63]">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.slice(0, 6).map((notif) => (
                        <div
                          key={notif.id}
                          onClick={() => handleNotificationClick(notif)}
                          className={`px-4 py-3 flex items-start justify-between gap-2 cursor-pointer hover:bg-[#f4faf7] ${
                            notif.read ? 'bg-white' : 'bg-[#f4fbf8]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              {!notif.read && (
                                <span className="w-1.5 h-1.5 rounded-full bg-[#0d6b52] shrink-0" />
                              )}
                              <p className="text-xs font-semibold text-[#0a4738] truncate">
                                {notif.title || 'Notification'}
                              </p>
                            </div>
                            <p className="text-[11px] text-[#516d63] mt-0.5 line-clamp-2">
                              {notif.message}
                            </p>
                          </div>
                          {!notif.read && (
                            <button
                              type="button"
                              onClick={(e) => handleMarkRead(e, notif)}
                              title="Mark read"
                              className="p-1 rounded text-[#0d6b52] hover:bg-[#e6f7f1] shrink-0 cursor-pointer"
                            >
                              <CheckCheck className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      navigate('/notifications');
                    }}
                    className="w-full py-2.5 text-center text-[11px] font-semibold text-[#0d6b52] bg-[#f7fbf9] border-t border-[#eef5f2] hover:bg-[#e6f7f1] cursor-pointer"
                  >
                    View all notifications
                  </button>
                </div>
              )}
            </div>

            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#e6f7f1] text-[#0d6b52]">
              Head Department
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
