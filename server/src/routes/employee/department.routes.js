import { Router } from 'express';
import {
  getDepartmentAttendance,
  recordDepartmentAttendance,
  getDepartmentLeave,
  updateDepartmentLeaveStatus,
  getDepartmentTeam,
  getDepartmentEmployeeOptions,
  createDepartmentEmployee,
} from '../../controllers/employee/department.controller.js';
import { validateAdminAttendance } from '../../validators/admin/attendance.validator.js';
import { validateLeaveStatus } from '../../validators/admin/leave.validator.js';

const router = Router();

router.get('/attendance', getDepartmentAttendance);
router.post('/attendance', validateAdminAttendance, recordDepartmentAttendance);
router.get('/leave', getDepartmentLeave);
router.patch('/leave/:id/status', validateLeaveStatus, updateDepartmentLeaveStatus);
router.get('/team', getDepartmentTeam);
router.get('/employee-options', getDepartmentEmployeeOptions);
router.post('/employees', createDepartmentEmployee);

export default router;
