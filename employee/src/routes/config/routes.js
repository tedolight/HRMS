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
  // Team Leader routes — all under /team-leader/* namespace
  DEPARTMENT: '/team-leader/dashboard',
  DEPARTMENT_TEAM: '/team-leader/team',
  DEPARTMENT_TEAM_ADD: '/team-leader/team/add',
  DEPARTMENT_ATTENDANCE: '/team-leader/team-attendance',
  DEPARTMENT_ENQUIRIES: '/team-leader/enquiries',
  TEAM_LEADER_LEAVE_REQUESTS: '/team-leader/leave-requests',
  // Head Department routes — all under /head-department/* namespace
  HEAD_DEPT_DASHBOARD: '/head-department/dashboard',
  HEAD_DEPT_LEAVE_REQUESTS: '/head-department/leave-requests',
  HEAD_DEPT_TEAM_LEADERS: '/head-department/team-leaders',
  HEAD_DEPT_PROFILE: '/head-department/profile',
  HEAD_DEPT_NOTIFICATIONS: '/head-department/notifications',
  HEAD_DEPT_CHANGE_PASSWORD: '/head-department/change-password',
  // Team Leader mirrors of regular pages
  HEAD_PROFILE: '/team-leader/profile',
  HEAD_ATTENDANCE: '/team-leader/my-attendance',
  HEAD_PAYROLL: '/team-leader/payroll',
  HEAD_LEAVE: '/team-leader/leave',
  HEAD_LEAVE_REQUEST: '/team-leader/leave/request',
  HEAD_CAREER: '/team-leader/milestones',
  HEAD_REWARDS: '/team-leader/rewards',
  HEAD_REPORTS: '/team-leader/reports',
  HEAD_VACANCIES: '/team-leader/vacancies',
  HEAD_NOTIFICATIONS: '/team-leader/notifications',
  HEAD_CHANGE_PASSWORD: '/team-leader/change-password',
};

export const isHeadUser = (user) =>
  user?.role === 'DEPARTMENT_HEAD' ||
  user?.portalRole === 'Team Leader' ||
  user?.portalRole === 'Head of Department';

export const isHeadDepartmentUser = (user) =>
  user?.role === 'HEAD_DEPARTMENT' ||
  user?.portalRole === 'Head Department';

export const getEnquiryPath = (notification) =>
  notification.type === 'enquiry' && notification.ticketId
    ? `${ROUTES.DEPARTMENT_ENQUIRIES}?ticket=${encodeURIComponent(notification.ticketId)}`
    : null;

export const resolvePortalPath = (path, user) => {
  if (!path || path === ROUTES.LOGIN) {
    return path;
  }

  const headDept = isHeadDepartmentUser(user);
  const head = isHeadUser(user);
  if (headDept && path.startsWith('/head-department/')) return path;
  if (head && path.startsWith('/team-leader/')) return path;
  if (!headDept && !head && path.startsWith('/employee/')) return path;

  // Normalize /employee/*, /team-leader/*, /head-department/*, or legacy /head/* base segment
  const normalized = path.replace(/^\/(employee|team-leader|head-department|head)/, '') || '/';

  if (headDept) {
    const headDeptMap = {
      '/dashboard': ROUTES.HEAD_DEPT_DASHBOARD,
      '/leave-requests': ROUTES.HEAD_DEPT_LEAVE_REQUESTS,
      '/team-leaders': ROUTES.HEAD_DEPT_TEAM_LEADERS,
      '/profile': ROUTES.HEAD_DEPT_PROFILE,
      '/notifications': ROUTES.HEAD_DEPT_NOTIFICATIONS,
      '/change-password': ROUTES.HEAD_DEPT_CHANGE_PASSWORD,
      '/security': ROUTES.HEAD_DEPT_CHANGE_PASSWORD,
      '/profile/security': ROUTES.HEAD_DEPT_CHANGE_PASSWORD,
    };
    return headDeptMap[normalized] || ROUTES.HEAD_DEPT_DASHBOARD;
  }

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
      '/reports/history': '/team-leader/reports/history',
      '/vacancies': ROUTES.HEAD_VACANCIES,
      '/notifications': ROUTES.HEAD_NOTIFICATIONS,
      '/change-password': ROUTES.HEAD_CHANGE_PASSWORD,
      '/security': ROUTES.HEAD_CHANGE_PASSWORD,
      '/profile/security': ROUTES.HEAD_CHANGE_PASSWORD,
    };
    if (headMap[normalized]) return headMap[normalized];
    if (normalized.startsWith('/payroll/')) return `/team-leader${normalized}`;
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
