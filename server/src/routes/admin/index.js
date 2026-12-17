import { requireSession, endSession } from '../../services/auth/session.js';
import { Router } from 'express';
import { adminLogin, getAdminProfile, updateAdminProfile, updateAdminCredentials } from '../../controllers/admin/auth.controller.js';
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
import { dataStore } from '../../models/dataStore.js';
import { sendSuccess } from '../../utils/apiResponse.js';

const router = Router();

router.post('/auth/login', adminLogin);
router.post('/auth/logout', endSession('admin'));
router.use(requireSession('admin'));

// Master Admin API Index (GET /api/admin)
router.get('/', (req, res) => {
  const summary = dataStore.getAdminDashboardSummary();
  return sendSuccess(
    res,
    {
      service: 'Hadiya Zone Science & Technology Department Admin HRMS API',
      version: '1.0.0',
      status: 'operational',
      summary,
      modules: {
        auth: {
          login: 'POST /api/admin/auth/login',
          profile: 'GET /api/admin/auth/me',
        },
        dashboard: {
          summary: 'GET /api/admin/dashboard/summary',
        },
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
});

// Admin account
router.get('/auth/me', getAdminProfile);
router.put('/auth/me', updateAdminProfile);
router.put('/auth/credentials', updateAdminCredentials);

// Core Modules
router.use('/dashboard', dashboardRoutes);
router.use('/employees', employeeRoutes);
router.use('/departments', departmentRoutes);
router.use('/grades', gradeRoutes);
router.use('/attendance', attendanceRoutes);
router.use('/leave', leaveRoutes);
router.use('/payroll', payrollRoutes);
router.use('/recruitment', recruitmentRoutes);
router.use('/growth', growthRoutes);
router.use('/communications', communicationRoutes);
router.use('/notifications', notificationRoutes);
router.use('/reports', reportRoutes);
router.use('/settings', settingsRoutes);

export default router;

