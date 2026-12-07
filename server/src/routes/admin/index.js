import { Router } from 'express';
import { adminLogin, getAdminProfile } from '../../controllers/admin/auth.controller.js';
import { verifyToken } from '../../middlewares/auth/verifyToken.middleware.js';
import { checkRole } from '../../middlewares/auth/checkRole.middleware.js';
import { createRateLimiter } from '../../middlewares/common/rateLimiter.middleware.js';
import { validateLogin } from '../../validators/auth/auth.validator.js';
import { ADMIN_ROLES } from '../../config/constants.js';
import dashboardRoutes from './dashboard.routes.js';
import employeeRoutes from './employee.routes.js';
import departmentRoutes from './department.routes.js';
import gradeRoutes from './grade.routes.js';
import attendanceRoutes from './attendance.routes.js';
import leaveRoutes from './leave.routes.js';
import payrollRoutes from './payroll.routes.js';
import recruitmentRoutes from './recruitment.routes.js';
import growthRoutes from './growth.routes.js';
import communicationRoutes from './communication.routes.js';
import notificationRoutes from './notification.routes.js';
import reportRoutes from './report.routes.js';
import settingsRoutes from './settings.routes.js';
import { AdminDashboardService } from '../../services/admin/dashboard.service.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

const router = Router();

const adminLoginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  keyPrefix: 'admin-login',
  message: 'Too many admin sign-in attempts. Please wait 15 minutes and try again.',
});

router.get('/', async (_req, res) => {
  try {
    const summary = await AdminDashboardService.getSummary();
    return sendSuccess(
      res,
      {
        service: 'Hadiya Zone Science & Technology Department Admin HRMS API',
        version: '2.0.0',
        status: 'operational',
        summary,
        modules: {
          auth: {
            login: 'POST /api/admin/auth/login',
            profile: 'GET /api/admin/auth/me',
          },
          dashboard: { summary: 'GET /api/admin/dashboard/summary' },
          workforce: {
            employees: '/api/admin/employees',
            departments: '/api/admin/departments',
            grades: '/api/admin/grades',
          },
          operations: {
            attendance: '/api/admin/attendance',
            leave: '/api/admin/leave',
            payroll: '/api/admin/payroll',
          },
          recruitment: {
            jobs: '/api/admin/recruitment/jobs',
            applications: '/api/admin/recruitment/applications',
          },
          growth: {
            rewards: '/api/admin/growth/rewards',
            discipline: '/api/admin/growth/discipline',
            career: '/api/admin/growth/career',
          },
          communications: {
            announcements: '/api/admin/communications/announcements',
            documents: '/api/admin/communications/documents',
            services: '/api/admin/communications/services',
            enquiries: '/api/admin/communications/enquiries',
            reports: '/api/admin/communications/reports',
          },
        },
      },
      'Admin API directory retrieved successfully.'
    );
  } catch (err) {
    return sendError(res, err.message || 'Unable to load admin API directory.', 500);
  }
});

router.post('/auth/login', adminLoginLimiter, validateLogin, adminLogin);

const requireAdmin = [verifyToken, checkRole(...ADMIN_ROLES)];
router.get('/auth/me', ...requireAdmin, getAdminProfile);

router.use('/dashboard', ...requireAdmin, dashboardRoutes);
router.use('/employees', ...requireAdmin, employeeRoutes);
router.use('/departments', ...requireAdmin, departmentRoutes);
router.use('/grades', ...requireAdmin, gradeRoutes);
router.use('/attendance', ...requireAdmin, attendanceRoutes);
router.use('/leave', ...requireAdmin, leaveRoutes);
router.use('/payroll', ...requireAdmin, payrollRoutes);
router.use('/recruitment', ...requireAdmin, recruitmentRoutes);
router.use('/growth', ...requireAdmin, growthRoutes);
router.use('/communications', ...requireAdmin, communicationRoutes);
router.use('/notifications', ...requireAdmin, notificationRoutes);
router.use('/reports', ...requireAdmin, reportRoutes);
router.use('/settings', ...requireAdmin, settingsRoutes);

export default router;
