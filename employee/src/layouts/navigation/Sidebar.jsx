import {
  LayoutDashboard,
  User,
  Clock,
  Receipt,
  Calendar,
  TrendingUp,
  Star,
  FileText,
  Briefcase,
  Building2,
  Users,
  CalendarCheck,
  CalendarCheck2,
  Inbox,
  Bell,
  Lock,
  LogOut,
  X,
} from 'lucide-react';
import ROUTES, { isHeadDepartmentUser, isHeadUser } from '../../routes/config/routes';
import useEmployeeStore from '../../store';
import BrandMark from '../../components/common/BrandMark';

const getNavItems = (isDepartmentHead, isHeadDepartment) => {
  if (isHeadDepartment) {
    return [
      { path: ROUTES.HEAD_DEPT_DASHBOARD, label: 'Dashboard', icon: LayoutDashboard, exact: true },
      { path: ROUTES.HEAD_DEPT_LEAVE_REQUESTS, label: 'Team Leader Leave', icon: CalendarCheck2 },
      { path: ROUTES.HEAD_DEPT_TEAM_LEADERS, label: 'Team Leaders', icon: Users },
      { path: ROUTES.HEAD_DEPT_PROFILE, label: 'My Profile', icon: User },
      { path: ROUTES.HEAD_DEPT_NOTIFICATIONS, label: 'Notifications', icon: Bell },
      { path: ROUTES.HEAD_DEPT_CHANGE_PASSWORD, label: 'Change Password', icon: Lock },
    ];
  }
  return isDepartmentHead
    ? [
        { path: ROUTES.DEPARTMENT, label: 'Department Dashboard', icon: Building2, exact: true },
        { path: ROUTES.HEAD_PROFILE, label: 'My Profile', icon: User },
        { path: ROUTES.HEAD_ATTENDANCE, label: 'Attendance', icon: Clock },
        { path: ROUTES.HEAD_PAYROLL, label: 'My Payroll', icon: Receipt },
        { path: ROUTES.HEAD_LEAVE, label: 'My Leave', icon: Calendar },
        { path: ROUTES.HEAD_CAREER, label: 'Milestones', icon: TrendingUp },
        { path: ROUTES.HEAD_REWARDS, label: 'Rewards', icon: Star },
        { path: ROUTES.HEAD_REPORTS, label: 'Submit Report', icon: FileText },
        { path: ROUTES.HEAD_VACANCIES, label: 'Vacancies', icon: Briefcase },
        { path: ROUTES.HEAD_NOTIFICATIONS, label: 'Notifications', icon: Bell },
        { path: ROUTES.HEAD_CHANGE_PASSWORD, label: 'Change Password', icon: Lock },
      ]
    : [
        { path: ROUTES.DASHBOARD, label: 'Dashboard', icon: LayoutDashboard, exact: true },
        { path: ROUTES.PROFILE, label: 'My Profile', icon: User },
        { path: ROUTES.ATTENDANCE, label: 'Attendance', icon: Clock },
        { path: ROUTES.PAYROLL, label: 'My Payroll', icon: Receipt },
        { path: ROUTES.LEAVE, label: 'My Leave', icon: Calendar },
        { path: ROUTES.CAREER, label: 'Milestones', icon: TrendingUp },
        { path: ROUTES.REWARDS, label: 'Rewards', icon: Star },
        { path: ROUTES.REPORTS, label: 'Submit Report', icon: FileText },
        { path: ROUTES.VACANCIES, label: 'Vacancies', icon: Briefcase },
        { path: ROUTES.NOTIFICATIONS, label: 'Notifications', icon: Bell },
        { path: ROUTES.CHANGE_PASSWORD, label: 'Change Password', icon: Lock },
      ];
};

export const Sidebar = ({
  activePath = '/',
  onNavigate,
  isMobileOpen = false,
  onCloseMobile,
}) => {
  const { user, signOut } = useEmployeeStore();
  const isHeadDepartment = isHeadDepartmentUser(user);
  const isDepartmentHead = !isHeadDepartment && isHeadUser(user);

  const handleNav = (path) => {
    onNavigate?.(path);
    if (isMobileOpen && onCloseMobile) onCloseMobile();
  };

  const navContent = (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#092f24] via-[#0b3d2f] to-[#06221a] text-[#d1fae5] border-r border-[#124b3b] select-none [scrollbar-width:thin] [scrollbar-color:#145341_transparent]">
      {/* Brand Header with exact original text */}
      <div className="p-5 flex items-center justify-between border-b border-[#145341]/60">
        <div className="flex items-center gap-[13px]">
          <BrandMark className="w-20 h-21 shrink-0 drop-shadow" />
          <div>
            <strong className="block text-[24px] font-[650] tracking-[0.4px] text-[#f4ffff] leading-[1.2]">
              HRMS
            </strong>
            <small className="text-[9px] whitespace-nowrap block text-[#c7dbdc] mt-[3px] tracking-[0.1px]">
              {isHeadDepartment
                ? 'Head Department Portal'
                : isDepartmentHead
                  ? 'Team Leader Portal'
                  : 'Employee Portal'}
            </small>
          </div>
        </div>
        {isMobileOpen && (
          <button
            onClick={onCloseMobile}
            className="p-1 rounded-lg text-[#d1fae5] hover:bg-white/10 lg:hidden cursor-pointer"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Nav List */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {getNavItems(isDepartmentHead, isHeadDepartment).map((item, idx) => {
          const Icon = item.icon;
          const itemPath = item.path || `nav-${idx}`;
          const isActive = item.exact
            ? activePath === item.path || (item.path === ROUTES.DASHBOARD && activePath === '/')
            : item.path && activePath.startsWith(item.path);

          return (
            <button
              key={itemPath}
              type="button"
              onClick={() => item.path && handleNav(item.path)}
              className={`w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-lg text-[13px] transition-all duration-150 text-left cursor-pointer select-none ${
                isActive
                  ? 'bg-gradient-to-r from-[#0d6b52] to-[#0a5742] text-white font-semibold shadow-xs'
                  : 'text-[#d1fae5]/80 hover:bg-white/10 hover:text-white font-medium'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0 opacity-85" />
              <span className="flex-1">{item.label}</span>
              {isActive && (
                <span className="w-1.5 h-1.5 rounded-full ml-auto bg-[#34d399]" />
              )}
            </button>
          );
        })}

        {isDepartmentHead && (
          <div className="pt-4 mt-4 border-t border-white/10 space-y-1">
            <p className="px-3.5 pb-1.5 text-[10px] font-bold uppercase tracking-[1.4px] text-[#86b9a7]">
              Team Leader
            </p>
            {[
              { path: ROUTES.DEPARTMENT_TEAM, label: 'My Team', icon: Users },
              { path: ROUTES.DEPARTMENT_ATTENDANCE, label: 'Team Attendance', icon: CalendarCheck },
              { path: ROUTES.TEAM_LEADER_LEAVE_REQUESTS, label: 'Leave Requests', icon: CalendarCheck2 },
              { path: ROUTES.DEPARTMENT_ENQUIRIES, label: 'Public Enquiries', icon: Inbox },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = item.exact
                ? activePath === item.path
                : activePath.startsWith(item.path);
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleNav(item.path)}
                  className={`w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-lg text-[13px] transition-all duration-150 text-left cursor-pointer select-none ${
                    isActive
                      ? 'bg-gradient-to-r from-[#0d6b52] to-[#0a5742] text-white font-semibold shadow-xs'
                      : 'text-[#d1fae5]/80 hover:bg-white/10 hover:text-white font-medium'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0 opacity-85" />
                  <span className="flex-1">{item.label}</span>
                  {isActive && (
                    <span className="w-1.5 h-1.5 rounded-full ml-auto bg-[#34d399]" />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </nav>

      {/* User Footer with exact original text */}
      <div className="p-3.5 m-3 rounded-xl bg-[#082b2c] border border-white/5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {user?.photoUrl ? (
            <img
              src={user.photoUrl}
              alt={user?.fullName || 'Profile'}
              className="w-8 h-8 rounded-full object-cover shrink-0 border border-white/15"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-[#166358] text-white flex items-center justify-center font-bold text-xs shrink-0">
              {user?.fullName?.charAt(0) || 'T'}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-white truncate">
              {isHeadDepartment
                ? 'Head Department'
                : isDepartmentHead
                  ? 'Team Leader'
                  : (user?.fullName || 'Employee')}
            </p>
            <p className="text-[10px] text-[#8ea7a5] truncate">
              {isHeadDepartment
                ? (user?.fullName || 'Head Department')
                : isDepartmentHead
                  ? (user?.fullName || 'Team Leader')
                  : `${user?.serialNumber || 'T2323'} · ${user?.department || 'IT'}`}
            </p>
          </div>
        </div>
        <button
          onClick={() => {
            signOut();
            handleNav('/login');
          }}
          title="Sign out"
          className="p-1.5 rounded-lg text-[#8ea7a5] hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[252px] shrink-0 h-screen sticky top-0 shadow-lg z-30">
        {navContent}
      </aside>

      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative w-[270px] max-w-[85vw] h-full shadow-2xl z-10">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
