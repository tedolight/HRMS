export const ROUTES = {
  LOGIN: '/login',
  DASHBOARD: '/employee/dashboard',
  PROFILE: '/employee/profile',
  ATTENDANCE: '/employee/attendance',
  PAYROLL: '/employee/payroll',
  LEAVE: '/employee/leave',
  LEAVE_REQUEST: '/employee/leave/request',
  CAREER: '/employee/milestones',
  REWARDS: '/employee/rewards',
  REPORTS: '/employee/reports',
  REPORTS_HISTORY: '/employee/reports/history',
  VACANCIES: '/employee/vacancies',
  NOTIFICATIONS: '/employee/notifications',
  CHANGE_PASSWORD: '/employee/change-password',
  // Department Head routes — all under /head/* namespace
  DEPARTMENT: '/head/dashboard',
  DEPARTMENT_TEAM: '/head/team',
  DEPARTMENT_TEAM_ADD: '/head/team/add',
  DEPARTMENT_ATTENDANCE: '/head/team-attendance',
  DEPARTMENT_LEAVE: '/head/team-leave',
  // Head mirrors of regular pages
  HEAD_PROFILE: '/head/profile',
  HEAD_ATTENDANCE: '/head/my-attendance',
  HEAD_PAYROLL: '/head/payroll',
  HEAD_LEAVE: '/head/leave',
  HEAD_LEAVE_REQUEST: '/head/leave/request',
  HEAD_CAREER: '/head/milestones',
  HEAD_REWARDS: '/head/rewards',
  HEAD_REPORTS: '/head/reports',
  HEAD_VACANCIES: '/head/vacancies',
  HEAD_NOTIFICATIONS: '/head/notifications',
  HEAD_CHANGE_PASSWORD: '/head/change-password',
};

export const isHeadUser = (user) =>
  user?.role === 'DEPARTMENT_HEAD' || user?.portalRole === 'Head of Department';

export const resolvePortalPath = (path, user) => {
  if (!path || path === ROUTES.LOGIN) {
    return path;
  }

  const head = isHeadUser(user);
  if (head && path.startsWith('/head/')) return path;
  if (!head && path.startsWith('/employee/')) return path;

  // Normalize /employee/* or /head/* base segment if switching or resolving
  const normalized = path.replace(/^\/(employee|head)/, '') || '/';

  if (head) {
    const headMap = {
      '/dashboard': ROUTES.DEPARTMENT,
      '/profile': ROUTES.HEAD_PROFILE,
      '/attendance': ROUTES.HEAD_ATTENDANCE,
      '/my-attendance': ROUTES.HEAD_ATTENDANCE,
      '/payroll': ROUTES.HEAD_PAYROLL,
      '/leave': ROUTES.HEAD_LEAVE,
      '/leave/request': ROUTES.HEAD_LEAVE_REQUEST,
      '/milestones': ROUTES.HEAD_CAREER,
      '/rewards': ROUTES.HEAD_REWARDS,
      '/reports': ROUTES.HEAD_REPORTS,
      '/reports/history': '/head/reports/history',
      '/vacancies': ROUTES.HEAD_VACANCIES,
      '/notifications': ROUTES.HEAD_NOTIFICATIONS,
      '/change-password': ROUTES.HEAD_CHANGE_PASSWORD,
      '/security': ROUTES.HEAD_CHANGE_PASSWORD,
      '/profile/security': ROUTES.HEAD_CHANGE_PASSWORD,
    };
    if (headMap[normalized]) return headMap[normalized];
    if (normalized.startsWith('/payroll/')) return `/head${normalized}`;
    return path;
  }

  const employeeMap = {
    '/dashboard': ROUTES.DASHBOARD,
    '/profile': ROUTES.PROFILE,
    '/attendance': ROUTES.ATTENDANCE,
    '/payroll': ROUTES.PAYROLL,
    '/leave': ROUTES.LEAVE,
    '/leave/request': ROUTES.LEAVE_REQUEST,
    '/milestones': ROUTES.CAREER,
    '/rewards': ROUTES.REWARDS,
    '/reports': ROUTES.REPORTS,
    '/reports/history': ROUTES.REPORTS_HISTORY,
    '/vacancies': ROUTES.VACANCIES,
    '/notifications': ROUTES.NOTIFICATIONS,
    '/change-password': ROUTES.CHANGE_PASSWORD,
    '/security': ROUTES.CHANGE_PASSWORD,
    '/profile/security': ROUTES.CHANGE_PASSWORD,
  };
  if (employeeMap[normalized]) return employeeMap[normalized];
  if (normalized.startsWith('/payroll/')) return `/employee${normalized}`;
  return path;
};

export default ROUTES;
