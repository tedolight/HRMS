export const ROUTES = {
  DASHBOARD: '/',
  EMPLOYEES: '/employees',
  ADD_EMPLOYEE: '/employees/new',
  DEPARTMENTS: '/departments',
  DEPARTMENT_STRUCTURE: '/departments/structure',
  ATTENDANCE: '/attendance',
  CHECK_IN_LOGS: '/attendance/logs',
  LATE_ARRIVALS: '/attendance/late',
  ATTENDANCE_SETTINGS: '/attendance/settings',
  LEAVE: '/leave',
  LEAVE_REQUESTS: '/leave/requests',
  LEAVE_SETTINGS: '/leave/settings',
  PAYROLL: '/payroll',
  PAYROLL_REPORTS: '/payroll/reports',
  DEDUCTIONS: '/payroll/deductions',
  RECRUITMENT: '/recruitment',
  POST_JOB: '/recruitment/new',
  VIEW_APPLICANTS: '/recruitment/applicants',
  REWARDS: '/rewards',
  DISCIPLINE: '/discipline',
  CAREER: '/career',
  ANNOUNCEMENTS: '/announcements',
  REPORTS: '/reports',
  DOCUMENTS: '/documents',
  SERVICES: '/services',
  NOTIFICATIONS: '/notifications',
  SETTINGS: '/settings',
  PROFILE: '/profile',
  LOGIN: '/login',
};

export const resolveAdminNotificationRoute = (notification = {}) => {
  const type = String(notification.type || notification.category || '').toLowerCase();
  const text = `${notification.title || ''} ${notification.message || ''}`.toLowerCase();

  if (type.includes('recruit') || /job|application|applicant|candidate|vacanc/.test(text)) {
    return ROUTES.VIEW_APPLICANTS;
  }
  if (type.includes('report') || /work report|report submitted/.test(text)) {
    return ROUTES.REPORTS;
  }
  if (type.includes('announce') || /announcement|circular/.test(text)) {
    return ROUTES.ANNOUNCEMENTS;
  }
  if (type.includes('leave') || /leave/.test(text)) {
    return ROUTES.LEAVE_REQUESTS;
  }
  if (type.includes('attend') || /clock-in|attendance|late/.test(text)) {
    return ROUTES.ATTENDANCE;
  }
  if (type.includes('payroll') || /payroll|payslip|salary/.test(text)) {
    return ROUTES.PAYROLL;
  }
  if (type.includes('disciplin') || /disciplin|sanction/.test(text)) {
    return ROUTES.DISCIPLINE;
  }
  if (type.includes('reward') || /reward|award/.test(text)) {
    return ROUTES.REWARDS;
  }
  if (type.includes('career') || /career|milestone|promot/.test(text)) {
    return ROUTES.CAREER;
  }
  return ROUTES.NOTIFICATIONS;
};

export default ROUTES;
