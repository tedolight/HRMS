import { Router } from 'express';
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
import headDepartmentRoutes from './headDepartment.routes.js';

const router = Router();

// Master Employee API Router
router.use('/dashboard', dashboardRoutes);
router.use('/profile', profileRoutes);
router.use('/attendance', attendanceRoutes);
router.use('/leave', leaveRoutes);
router.use('/payroll', payrollRoutes);
router.use('/career', careerRoutes);
router.use('/rewards', rewardRoutes);
router.use('/reports', reportRoutes);
router.use('/notifications', notificationRoutes);
router.use('/department', departmentRoutes);
router.use('/head-department', headDepartmentRoutes);

export default router;
