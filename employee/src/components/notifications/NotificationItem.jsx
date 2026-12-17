import { Bell, ArrowRight, AlertTriangle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import ROUTES, { getEnquiryPath, resolvePortalPath } from '../../routes/config/routes';
import useEmployeeStore from '../../store';

export default function NotificationItem({ notification }) {
  const navigate = useNavigate();
  const user = useEmployeeStore((state) => state.user);
  const markNotificationRead = useEmployeeStore((state) => state.markNotificationRead);
  const enquiryPath = getEnquiryPath(notification);
  const isVacancy =
    !enquiryPath && (notification.type === 'vacancy' || /vacanc/i.test(notification.title || ''));
  const isDiscipline =
    !enquiryPath && (notification.type === 'discipline' || /disciplin|punish|sanction/i.test(notification.title || ''));
  const targetRoute = isVacancy
    ? ROUTES.VACANCIES
    : notification.type === 'leave'
      ? ROUTES.LEAVE
      : notification.type === 'attendance'
        ? ROUTES.ATTENDANCE
        : notification.type === 'payroll'
          ? ROUTES.PAYROLL
          : notification.type === 'reward'
            ? ROUTES.REWARDS
            : notification.type === 'career'
              ? ROUTES.CAREER
              : null;

  return (
    <div
      onClick={() => targetRoute && navigate(resolvePortalPath(targetRoute, user))}
      className={`p-4 rounded-xl border transition-colors flex items-start gap-3.5 ${
        isDiscipline
          ? 'bg-[#fff5f7] border-[#f0d3dc]'
          : notification.read
            ? 'bg-white border-[#dbebe3]'
            : 'bg-[#f0faf7] border-[#c1e8df]'
      } ${targetRoute ? 'cursor-pointer hover:border-[#0d6b52]/40' : ''}`}
    >
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
        isDiscipline
          ? 'bg-[#ffe4ea] text-[#b42344]'
          : notification.read
            ? 'bg-[#f4faf7] text-[#879eab]'
            : 'bg-[#e6f7f1] text-[#0d6b52]'
      }`}>
        {isDiscipline ? <AlertTriangle className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h4 className={`text-xs font-bold [overflow-wrap:anywhere] ${isDiscipline ? 'text-[#b42344]' : 'text-[#0a4738]'}`}>
            {notification.title}
          </h4>
          <span className="text-[11px] text-[#879eab] whitespace-nowrap">{notification.time}</span>
        </div>
        <p className="text-xs text-[#516d63] mt-0.5 leading-relaxed [overflow-wrap:anywhere]">{notification.message}</p>
        {enquiryPath && (
          <Link
            to={enquiryPath}
            onClick={() => markNotificationRead(notification.id)}
            className="inline-flex items-center gap-1 mt-2 text-[11px] font-semibold text-[#0d6b52] hover:underline"
          >
            Read enquiry <ArrowRight className="w-3 h-3" aria-hidden="true" />
          </Link>
        )}
        {isVacancy && (
          <span className="inline-flex items-center gap-1 mt-2 text-[11px] font-semibold text-[#0d6b52]">
            <span>View &amp; Apply for Vacancy</span>
            <ArrowRight className="w-3 h-3" />
          </span>
        )}
      </div>
    </div>
  );
}

