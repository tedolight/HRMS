import { useState, useRef, useEffect } from 'react';
import { Bell } from 'lucide-react';
import ROUTES, { getEnquiryPath } from '../../routes/config/routes';
import useEmployeeStore from '../../store';

export const NotificationsDropdown = ({ onNavigate }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { notifications, markNotificationsRead } = useEmployeeStore();
  const list = notifications || [];
  const unreadCount = list.filter((n) => !n.read).length;

  useEffect(() => {
    const handleOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => {
          setOpen(!open);
          if (!open && unreadCount > 0) markNotificationsRead();
        }}
        className="relative inline-flex items-center justify-center w-9 h-9 rounded-xl text-[#516d63] hover:text-[#0a4738] hover:bg-[#e6f7f1] transition-colors cursor-pointer"
        aria-label="Open notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-black text-white ring-2 ring-white">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="header-dropdown absolute right-0 mt-2 w-80 bg-white border border-[#dbebe3] shadow-[0_12px_35px_rgba(22,61,57,0.15)] rounded-[10px] z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
          <div className="p-3.5 border-b border-[#edf5f1] flex items-center justify-between bg-slate-50/50">
            <span className="font-bold text-xs text-[#0a4738]">Notifications</span>
            <span className="text-[11px] text-[#0d6b52] font-semibold">
              {unreadCount > 0 ? `${unreadCount} new` : 'All caught up'}
            </span>
          </div>

          <div className="max-h-72 overflow-y-auto divide-y divide-[#edf5f1]">
            {list.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#7c988e]">
                No notifications right now.
              </div>
            ) : (
              list.map((n) => {
                const enquiryPath = getEnquiryPath(n);
                const isVacancy = !enquiryPath && (n.type === 'vacancy' || /vacanc/i.test(n.title || ''));
                const isDiscipline = !enquiryPath && (n.type === 'discipline' || /disciplin|punish|sanction/i.test(n.title || ''));
                const targetRoute = enquiryPath || (isVacancy
                  ? ROUTES.VACANCIES
                  : n.type === 'leave'
                    ? ROUTES.LEAVE
                    : n.type === 'attendance'
                      ? ROUTES.ATTENDANCE
                      : n.type === 'payroll'
                        ? ROUTES.PAYROLL
                        : n.type === 'reward'
                          ? ROUTES.REWARDS
                          : n.type === 'career'
                            ? ROUTES.CAREER
                            : ROUTES.NOTIFICATIONS);
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onNavigate?.(targetRoute);
                    }}
                    className={`block w-full p-3.5 text-left transition-colors cursor-pointer ${
                      isDiscipline ? 'bg-[#fff5f7] hover:bg-[#ffe9ee]' : 'hover:bg-[#f0f8f5]'
                    }`}
                  >
                    <span className={`block text-xs font-bold [overflow-wrap:anywhere] ${isDiscipline ? 'text-[#b42344]' : 'text-[#0a4738]'}`}>
                      {n.title}
                    </span>
                    <span className="text-xs text-[#516d63] mt-0.5 line-clamp-2 [overflow-wrap:anywhere]">{n.message}</span>
                    <span className="text-[10px] text-[#7c988e] mt-1 block font-medium">{n.time}</span>
                  </button>
                );
              })
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onNavigate?.(ROUTES.NOTIFICATIONS);
            }}
            className="w-full py-2.5 bg-slate-50 border-t border-[#edf5f1] text-center text-xs font-bold text-[#0d6b52] hover:bg-[#e6f7f1] transition-colors cursor-pointer"
          >
            View All Notifications
          </button>
        </div>
      )}
    </div>
  );
};

export default NotificationsDropdown;
