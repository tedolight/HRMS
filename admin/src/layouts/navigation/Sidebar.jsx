import { useState } from 'react';
import BrandLogo from '../../components/common/BrandLogo';
import {
  LayoutDashboard,
  Users,
  Building2,
  GraduationCap,
  CalendarCheck2,
  CalendarOff,
  Receipt,
  Briefcase,
  Award,
  ShieldAlert,
  TrendingUp,
  Megaphone,
  BarChart3,
  Folder,
  Globe,
  Bell,
  Settings,
  ChevronDown,
  LogOut,
  UserPlus,
  UserCheck,
  ClipboardList,
  Clock,
  Sliders,
  FileText,
  Wallet,
  FileSpreadsheet,
} from 'lucide-react';
import useAdminStore from '../../store';

export const Sidebar = ({
  activePath = '/',
  onNavigate,
  isMobileOpen = false,
  onCloseMobile,
}) => {
  const adminUser = useAdminStore((state) => state.adminUser);

  // Normalize path removing any hash
  const normPath = (activePath || '/').replace(/^#/, '');
  const cleanPath = normPath.startsWith('/') ? normPath : '/' + normPath;

  const isDashboard = cleanPath === '/' || cleanPath === '/dashboard';
  const isEmployees = cleanPath.startsWith('/employees');
  const isDepartments = cleanPath.startsWith('/departments');
  const isGrades = cleanPath.startsWith('/grades');
  const isAttendance = cleanPath.startsWith('/attendance');
  const isLeave = cleanPath.startsWith('/leave');
  const isPayroll = cleanPath.startsWith('/payroll');
  const isRecruitment = cleanPath.startsWith('/recruitment');
  const isRewards = cleanPath.startsWith('/rewards');
  const isDiscipline = cleanPath.startsWith('/discipline');
  const isCareer = cleanPath.startsWith('/career');
  const isAnnouncements = cleanPath.startsWith('/announcements');
  const isReports = cleanPath.startsWith('/reports');
  const isDocuments = cleanPath.startsWith('/documents');
  const isServices = cleanPath.startsWith('/services');
  const isNotifications = cleanPath.startsWith('/notifications');
  const isSettings = cleanPath.startsWith('/settings');

  const [toggledSubmenus, setToggledSubmenus] = useState({});

  const activeBySubmenu = {
    employees: isEmployees,
    attendance: isAttendance,
    leave: isLeave,
    payroll: isPayroll,
    recruitment: isRecruitment,
  };

  const openSubmenus = {
    employees: toggledSubmenus.employees ?? activeBySubmenu.employees,
    attendance: toggledSubmenus.attendance ?? activeBySubmenu.attendance,
    leave: toggledSubmenus.leave ?? activeBySubmenu.leave,
    payroll: toggledSubmenus.payroll ?? activeBySubmenu.payroll,
    recruitment: toggledSubmenus.recruitment ?? activeBySubmenu.recruitment,
  };

  const setOpenSubmenus = (updater) =>
    setToggledSubmenus((prev) => {
      const current = {
        employees: prev.employees ?? activeBySubmenu.employees,
        attendance: prev.attendance ?? activeBySubmenu.attendance,
        leave: prev.leave ?? activeBySubmenu.leave,
        payroll: prev.payroll ?? activeBySubmenu.payroll,
        recruitment: prev.recruitment ?? activeBySubmenu.recruitment,
      };
      return typeof updater === 'function' ? updater(current) : updater;
    });

  const toggleSubmenu = (key, e) => {
    e.stopPropagation();
    setToggledSubmenus((prev) => ({
      ...prev,
      [key]: !(prev[key] ?? activeBySubmenu[key]),
    }));
  };

  const navItemClass = (isActive) =>
    `flex items-center gap-3.5 min-h-[44px] py-2.5 px-3.5 text-[13px] rounded-xl transition-all duration-200 cursor-pointer w-full text-left select-none ${
      isActive
        ? 'text-white font-bold bg-gradient-to-r from-[#0d6b52] to-[#0a5742] shadow-[0_4px_14px_rgba(13,107,82,0.35)] border border-[#34d399]/30'
        : 'text-[#d1fae5]/85 hover:text-white hover:bg-white/10 font-medium'
    }`;

  const subItemClass = (isSelected) =>
    `flex items-center gap-2.5 min-h-[34px] rounded-lg pl-8 pr-3 text-[12px] transition-all duration-150 cursor-pointer w-full text-left select-none ${
      isSelected
        ? 'bg-[#0d6b52] text-white font-semibold shadow-xs'
        : 'text-[#a7f3d0]/80 hover:text-white hover:bg-white/10'
    }`;

  const handleNav = (path) => {
    onNavigate?.(path);
    if (isMobileOpen && onCloseMobile) onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[252px] flex flex-col justify-between transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        } bg-gradient-to-b from-[#092f24] via-[#0b3d2f] to-[#06221a] text-[#d1fae5] border-r border-[#124b3b] select-none overflow-y-auto [scrollbar-width:thin] [scrollbar-color:#145341_transparent]`}
      >
        <div className="flex flex-col flex-1">
          {/* Brand Identity with exact original text */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleNav('/');
            }}
            className="flex items-center gap-[13px] px-[25px] pt-[25px] pb-[28px] shrink-0 cursor-pointer"
          >
            <BrandLogo className="w-10 h-10 shrink-0 drop-shadow" />
            <div>
              <strong className="block text-[24px] font-[650] tracking-[0.4px] text-[#f4ffff] leading-[1.2]">
                HRMS
              </strong>
              <small className="text-[9px] whitespace-nowrap block text-[#c7dbdc] mt-[3px] tracking-[0.1px]">
                People · Process · Progress
              </small>
            </div>
          </a>

          {/* Section Label */}
          <div className="text-[#86b9a7] text-[9px] tracking-[1.6px] font-semibold px-[31px] py-[7px_13px]">
            WORKSPACE
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-[5px] px-4">
            {/* Dashboard */}
            <button
              type="button"
              className={navItemClass(isDashboard)}
              onClick={() => handleNav('/')}
            >
              <LayoutDashboard className="w-[17px] h-[17px] text-[#bfd5d4]" />
              <span className="flex-1">Dashboard</span>
              {isDashboard && (
                <span className="nav-active-dot w-[5px] h-[5px] rounded-full ml-auto bg-[#34d399] shadow-[0_0_8px_#34d399] animate-pulse" />
              )}
            </button>

            {/* Employees */}
            <div>
              <button
                type="button"
                className={navItemClass(isEmployees)}
                onClick={() => {
                  setOpenSubmenus((prev) => ({ ...prev, employees: !prev.employees }));
                  handleNav('/employees');
                }}
              >
                <Users className="w-[17px] h-[17px] text-[#bfd5d4]" />
                <span className="flex-1">Employees</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#bfd5d4] transition-transform duration-200 ${
                    openSubmenus.employees ? 'rotate-0' : '-rotate-90'
                  }`}
                  onClick={(e) => toggleSubmenu('employees', e)}
                />
              </button>
              {openSubmenus.employees && (
                <div className="grid gap-[3px] my-1">
                  <button
                    type="button"
                    className={subItemClass(cleanPath.startsWith('/employees') && !cleanPath.includes('new') && !cleanPath.includes('action=add'))}
                    onClick={() => handleNav('/employees')}
                  >
                    <Users className="w-3.5 h-3.5 shrink-0 opacity-80" />
                    <span>Employee Directory</span>
                  </button>
                  <button
                    type="button"
                    className={subItemClass(cleanPath.includes('new') || cleanPath.includes('action=add'))}
                    onClick={() => handleNav('/employees/new')}
                  >
                    <UserPlus className="w-3.5 h-3.5 shrink-0 opacity-80" />
                    <span>Add Employee</span>
                  </button>
                </div>
              )}
            </div>

            {/* Departments */}
            <button
              type="button"
              className={navItemClass(isDepartments)}
              onClick={() => handleNav('/departments')}
            >
              <Building2 className="w-[17px] h-[17px] text-[#bfd5d4]" />
              <span className="flex-1">Departments</span>
              {isDepartments && (
                <span className="nav-active-dot w-[5px] h-[5px] rounded-full ml-auto bg-[#34d399] shadow-[0_0_8px_#34d399] animate-pulse" />
              )}
            </button>

            {/* Grades & Scales */}
            <button
              type="button"
              className={navItemClass(isGrades)}
              onClick={() => handleNav('/grades')}
            >
              <GraduationCap className="w-[17px] h-[17px] text-[#bfd5d4]" />
              <span className="flex-1">Grades &amp; Scales</span>
              {isGrades && (
                <span className="nav-active-dot w-[5px] h-[5px] rounded-full ml-auto bg-[#34d399] shadow-[0_0_8px_#34d399] animate-pulse" />
              )}
            </button>

            {/* Attendance */}
            <div>
              <button
                type="button"
                className={navItemClass(isAttendance)}
                onClick={() => {
                  setOpenSubmenus((prev) => ({ ...prev, attendance: !prev.attendance }));
                  handleNav('/attendance');
                }}
              >
                <CalendarCheck2 className="w-[17px] h-[17px] text-[#bfd5d4]" />
                <span className="flex-1">Attendance</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#bfd5d4] transition-transform duration-200 ${
                    openSubmenus.attendance ? 'rotate-0' : '-rotate-90'
                  }`}
                  onClick={(e) => toggleSubmenu('attendance', e)}
                />
              </button>
              {openSubmenus.attendance && (
                <div className="grid gap-[3px] my-1">
                  <button
                    type="button"
                    className={subItemClass(cleanPath === '/attendance')}
                    onClick={() => handleNav('/attendance')}
                  >
                    <CalendarCheck2 className="w-3.5 h-3.5 shrink-0 opacity-80" />
                    <span>Overview</span>
                  </button>
                  <button
                    type="button"
                    className={subItemClass(cleanPath === '/attendance/logs')}
                    onClick={() => handleNav('/attendance/logs')}
                  >
                    <ClipboardList className="w-3.5 h-3.5 shrink-0 opacity-80" />
                    <span>Check-In Logs</span>
                  </button>
                  <button
                    type="button"
                    className={subItemClass(cleanPath === '/attendance/late')}
                    onClick={() => handleNav('/attendance/late')}
                  >
                    <Clock className="w-3.5 h-3.5 shrink-0 opacity-80" />
                    <span>Late Arrivals</span>
                  </button>
                  <button
                    type="button"
                    className={subItemClass(cleanPath === '/attendance/settings')}
                    onClick={() => handleNav('/attendance/settings')}
                  >
                    <Sliders className="w-3.5 h-3.5 shrink-0 opacity-80" />
                    <span>Attendance Settings</span>
                  </button>
                </div>
              )}
            </div>

            {/* Leave Approvals */}
            <div>
              <button
                type="button"
                className={navItemClass(isLeave)}
                onClick={() => {
                  setOpenSubmenus((prev) => ({ ...prev, leave: !prev.leave }));
                  handleNav('/leave');
                }}
              >
                <CalendarOff className="w-[17px] h-[17px] text-[#bfd5d4]" />
                <span className="flex-1">Leave Approvals</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#bfd5d4] transition-transform duration-200 ${
                    openSubmenus.leave ? 'rotate-0' : '-rotate-90'
                  }`}
                  onClick={(e) => toggleSubmenu('leave', e)}
                />
              </button>
              {openSubmenus.leave && (
                <div className="grid gap-[3px] my-1">
                  <button
                    type="button"
                    className={subItemClass(cleanPath === '/leave' || cleanPath === '/leave/requests')}
                    onClick={() => handleNav('/leave')}
                  >
                    <FileText className="w-3.5 h-3.5 shrink-0 opacity-80" />
                    <span>Requests</span>
                  </button>
                  <button
                    type="button"
                    className={subItemClass(cleanPath === '/leave/settings')}
                    onClick={() => handleNav('/leave/settings')}
                  >
                    <Sliders className="w-3.5 h-3.5 shrink-0 opacity-80" />
                    <span>Settings &amp; Entitlements</span>
                  </button>
                </div>
              )}
            </div>

            {/* Payroll */}
            <div>
              <button
                type="button"
                className={navItemClass(isPayroll)}
                onClick={() => {
                  setOpenSubmenus((prev) => ({ ...prev, payroll: !prev.payroll }));
                  handleNav('/payroll');
                }}
              >
                <Receipt className="w-[17px] h-[17px] text-[#bfd5d4]" />
                <span className="flex-1">Payroll</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#bfd5d4] transition-transform duration-200 ${
                    openSubmenus.payroll ? 'rotate-0' : '-rotate-90'
                  }`}
                  onClick={(e) => toggleSubmenu('payroll', e)}
                />
              </button>
              {openSubmenus.payroll && (
                <div className="grid gap-[3px] my-1">
                  <button
                    type="button"
                    className={subItemClass(cleanPath === '/payroll')}
                    onClick={() => handleNav('/payroll')}
                  >
                    <Wallet className="w-3.5 h-3.5 shrink-0 opacity-80" />
                    <span>Payroll Overview</span>
                  </button>
                  <button
                    type="button"
                    className={subItemClass(cleanPath === '/payroll/deductions')}
                    onClick={() => handleNav('/payroll/deductions')}
                  >
                    <Receipt className="w-3.5 h-3.5 shrink-0 opacity-80" />
                    <span>Deductions</span>
                  </button>
                  <button
                    type="button"
                    className={subItemClass(cleanPath === '/payroll/reports')}
                    onClick={() => handleNav('/payroll/reports')}
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 shrink-0 opacity-80" />
                    <span>Payroll Reports</span>
                  </button>
                </div>
              )}
            </div>

            {/* Recruitment */}
            <div>
              <button
                type="button"
                className={navItemClass(isRecruitment)}
                onClick={() => {
                  setOpenSubmenus((prev) => ({ ...prev, recruitment: !prev.recruitment }));
                  handleNav('/recruitment');
                }}
              >
                <Briefcase className="w-[17px] h-[17px] text-[#bfd5d4]" />
                <span className="flex-1">Recruitment</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#bfd5d4] transition-transform duration-200 ${
                    openSubmenus.recruitment ? 'rotate-0' : '-rotate-90'
                  }`}
                  onClick={(e) => toggleSubmenu('recruitment', e)}
                />
              </button>
              {openSubmenus.recruitment && (
                <div className="grid gap-[3px] my-1">
                  <button
                    type="button"
                    className={subItemClass(cleanPath === '/recruitment')}
                    onClick={() => handleNav('/recruitment')}
                  >
                    <Briefcase className="w-3.5 h-3.5 shrink-0 opacity-80" />
                    <span>Job Postings</span>
                  </button>
                  <button
                    type="button"
                    className={subItemClass(cleanPath === '/recruitment/applicants')}
                    onClick={() => handleNav('/recruitment/applicants')}
                  >
                    <UserCheck className="w-3.5 h-3.5 shrink-0 opacity-80" />
                    <span>Applications</span>
                  </button>
                </div>
              )}
            </div>

            {/* Rewards */}
            <button
              type="button"
              className={navItemClass(isRewards)}
              onClick={() => handleNav('/rewards')}
            >
              <Award className="w-[17px] h-[17px] text-[#bfd5d4]" />
              <span className="flex-1">Rewards</span>
              {isRewards && (
                <span className="nav-active-dot w-[5px] h-[5px] rounded-full ml-auto bg-[#34d399] shadow-[0_0_8px_#34d399] animate-pulse" />
              )}
            </button>

            {/* Discipline */}
            <button
              type="button"
              className={navItemClass(isDiscipline)}
              onClick={() => handleNav('/discipline')}
            >
              <ShieldAlert className="w-[17px] h-[17px] text-[#bfd5d4]" />
              <span className="flex-1">Discipline</span>
              {isDiscipline && (
                <span className="nav-active-dot w-[5px] h-[5px] rounded-full ml-auto bg-[#34d399] shadow-[0_0_8px_#34d399] animate-pulse" />
              )}
            </button>

            {/* Career Tracking */}
            <button
              type="button"
              className={navItemClass(isCareer)}
              onClick={() => handleNav('/career')}
            >
              <TrendingUp className="w-[17px] h-[17px] text-[#bfd5d4]" />
              <span className="flex-1">Career Tracking</span>
              {isCareer && (
                <span className="nav-active-dot w-[5px] h-[5px] rounded-full ml-auto bg-[#34d399] shadow-[0_0_8px_#34d399] animate-pulse" />
              )}
            </button>

            {/* Announcements */}
            <button
              type="button"
              className={navItemClass(isAnnouncements)}
              onClick={() => handleNav('/announcements')}
            >
              <Megaphone className="w-[17px] h-[17px] text-[#bfd5d4]" />
              <span className="flex-1">Announcements</span>
              {isAnnouncements && (
                <span className="nav-active-dot w-[5px] h-[5px] rounded-full ml-auto bg-[#34d399] shadow-[0_0_8px_#34d399] animate-pulse" />
              )}
            </button>

            {/* Reports */}
            <button
              type="button"
              className={navItemClass(isReports)}
              onClick={() => handleNav('/reports')}
            >
              <BarChart3 className="w-[17px] h-[17px] text-[#bfd5d4]" />
              <span className="flex-1">Reports</span>
              {isReports && (
                <span className="nav-active-dot w-[5px] h-[5px] rounded-full ml-auto bg-[#34d399] shadow-[0_0_8px_#34d399] animate-pulse" />
              )}
            </button>

            {/* Documents */}
            <button
              type="button"
              className={navItemClass(isDocuments)}
              onClick={() => handleNav('/documents')}
            >
              <Folder className="w-[17px] h-[17px] text-[#bfd5d4]" />
              <span className="flex-1">Documents</span>
              {isDocuments && (
                <span className="nav-active-dot w-[5px] h-[5px] rounded-full ml-auto bg-[#34d399] shadow-[0_0_8px_#34d399] animate-pulse" />
              )}
            </button>

            {/* Services */}
            <button
              type="button"
              className={navItemClass(isServices)}
              onClick={() => handleNav('/services')}
            >
              <Globe className="w-[17px] h-[17px] text-[#bfd5d4]" />
              <span className="flex-1">Services</span>
              {isServices && (
                <span className="nav-active-dot w-[5px] h-[5px] rounded-full ml-auto bg-[#34d399] shadow-[0_0_8px_#34d399] animate-pulse" />
              )}
            </button>

            {/* Notifications */}
            <button
              type="button"
              className={navItemClass(isNotifications)}
              onClick={() => handleNav('/notifications')}
            >
              <Bell className="w-[17px] h-[17px] text-[#bfd5d4]" />
              <span className="flex-1">Notifications</span>
              {isNotifications && (
                <span className="nav-active-dot w-[5px] h-[5px] rounded-full ml-auto bg-[#34d399] shadow-[0_0_8px_#34d399] animate-pulse" />
              )}
            </button>

            {/* General Settings */}
            <button
              type="button"
              className={navItemClass(isSettings)}
              onClick={() => handleNav('/settings')}
            >
              <Settings className="w-[17px] h-[17px] text-[#bfd5d4]" />
              <span className="flex-1">General Settings</span>
              {isSettings && (
                <span className="nav-active-dot w-[5px] h-[5px] rounded-full ml-auto bg-[#34d399] shadow-[0_0_8px_#34d399] animate-pulse" />
              )}
            </button>
          </nav>
        </div>

        {/* Sidebar Footer with slogan & profile */}
        <div className="relative mt-auto pt-8 shrink-0">
          <div className="text-[#a0bdbb] text-[13px] leading-[1.5] px-8 pb-5">
            Great teams
            <br />
            build great things
            <span className="block w-7 h-[2px] bg-[#21af90] mt-3" />
          </div>

          <div className="relative flex items-center py-4 px-5 gap-2.5 border-t border-[#124b3b] bg-[#06221a]/60">
            <span className="inline-flex shrink-0 items-center justify-center rounded-xl font-bold w-[36px] h-[36px] text-white bg-[#0d6b52] border border-[#34d399]/30 text-xs shadow-xs">
              {(adminUser?.name || 'B').charAt(0).toUpperCase()}
            </span>
            <button
              type="button"
              onClick={() => handleNav('/profile')}
              className="flex-1 min-w-0 bg-transparent border-0 p-0 text-left cursor-pointer"
            >
              <strong className="block text-white text-xs font-bold truncate">
                {adminUser?.role || 'HR Manager'}
              </strong>
              <span className="block truncate text-[10px] text-[#86b9a7] font-medium">
                {adminUser?.name || 'Besufekad Ermias'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => handleNav('/login')}
              className="p-1.5 text-[#86b9a7] hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer border-0 bg-transparent"
              title="Log out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
