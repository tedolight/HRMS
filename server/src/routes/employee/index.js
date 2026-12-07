import { Router } from 'express';
import { verifyToken } from '../../middlewares/auth/verifyToken.middleware.js';
import { checkRole } from '../../middlewares/auth/checkRole.middleware.js';
import { ADMIN_ROLES, ROLES, STAFF_ROLES } from '../../config/constants.js';
import dashboardRoutes from './dashboard.routes.js';
import profileRoutes from './profile.routes.js';
import attendanceRoutes from './attendance.routes.js';
import leaveRoutes from './leave.routes.js';
import payrollRoutes from './payroll.routes.js';
import careerRoutes from './career.routes.js';
import rewardRoutes from './reward.routes.js';
import reportRoutes from './report.routes.js';
import notificationRoutes from './notification.routes.js';
import departmentRoutes from './department.routes.js';

const router = Router();

// All employee self-service routes require a verified staff JWT (prevents JOB_SEEKER access)
router.use(verifyToken, checkRole(...STAFF_ROLES));

router.use('/dashboard', dashboardRoutes);
router.use('/profile', profileRoutes);
router.use('/attendance', attendanceRoutes);
router.use('/leave', leaveRoutes);
router.use('/payroll', payrollRoutes);
router.use('/career', careerRoutes);
router.use('/rewards', rewardRoutes);
router.use('/reports', reportRoutes);
router.use('/notifications', notificationRoutes);
router.use(
  '/department',
  checkRole(ROLES.DEPARTMENT_HEAD, ...ADMIN_ROLES),
  departmentRoutes
);

export default router;
