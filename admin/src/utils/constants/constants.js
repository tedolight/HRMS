export const APP_CONFIG = {
  name: 'HRMS Admin Portal',
  version: '2.4.0',
  apiBaseUrl: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  currency: 'ETB',
  dateFormat: 'MMM dd, yyyy',
};

export const ROLES = {
  SUPER_ADMIN: 'Super Admin',
  HR_ADMIN: 'HR Admin',
  PAYROLL_OFFICER: 'Payroll Officer',
  DEPT_HEAD: 'Department Head',
  AUDITOR: 'Auditor',
};

export const EMPLOYEE_STATUSES = [
  { value: 'active', label: 'Active', color: 'success' },
  { value: 'on_leave', label: 'On Leave', color: 'warning' },
  { value: 'probation', label: 'Probation', color: 'info' },
  { value: 'suspended', label: 'Suspended', color: 'danger' },
  { value: 'terminated', label: 'Terminated', color: 'default' },
];

export const EMPLOYMENT_TYPES = [
  { value: 'full_time', label: 'Full Time' },
  { value: 'part_time', label: 'Part Time' },
  { value: 'contract', label: 'Contract' },
  { value: 'intern', label: 'Internship' },
];

export const LEAVE_TYPES = [
  { value: 'annual', label: 'Annual Leave', defaultDays: 20 },
  { value: 'sick', label: 'Sick Leave', defaultDays: 14 },
  { value: 'maternity', label: 'Maternity Leave', defaultDays: 90 },
  { value: 'paternity', label: 'Paternity Leave', defaultDays: 10 },
  { value: 'bereavement', label: 'Bereavement Leave', defaultDays: 5 },
  { value: 'unpaid', label: 'Unpaid Leave', defaultDays: 30 },
];

export const LEAVE_STATUSES = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  CANCELLED: 'cancelled',
};

export const ATTENDANCE_STATUSES = {
  PRESENT: 'present',
  LATE: 'late',
  ABSENT: 'absent',
  HALF_DAY: 'half_day',
  ON_LEAVE: 'on_leave',
  HOLIDAY: 'holiday',
};

export const JOB_STATUSES = {
  OPEN: 'open',
  PAUSED: 'paused',
  CLOSED: 'closed',
  DRAFT: 'draft',
};

export const APPLICANT_STATUSES = {
  NEW: 'new',
  SCREENING: 'screening',
  INTERVIEW: 'interview',
  OFFERED: 'offered',
  HIRED: 'hired',
  REJECTED: 'rejected',
};

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'LayoutDashboard', path: '/' },
  { id: 'employees', label: 'Workforce', icon: 'Users', path: '/employees' },
  { id: 'departments', label: 'Departments', icon: 'Building2', path: '/departments' },
  { id: 'attendance', label: 'Attendance', icon: 'CalendarCheck2', path: '/attendance' },
  { id: 'leave', label: 'Leave & Time Off', icon: 'CalendarOff', path: '/leave' },
  { id: 'payroll', label: 'Payroll & Compensation', icon: 'Receipt', path: '/payroll' },
  { id: 'recruitment', label: 'Recruitment', icon: 'Briefcase', path: '/recruitment' },
  { id: 'notifications', label: 'Notifications', icon: 'Bell', path: '/notifications' },
  { id: 'settings', label: 'System Settings', icon: 'Settings', path: '/settings' },
];
