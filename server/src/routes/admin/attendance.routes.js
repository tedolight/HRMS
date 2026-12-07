import { Router } from 'express';
import {
  getAttendanceOverview,
  getAttendanceLogs,
  getLateArrivals,
  checkIn,
  getAttendanceSettings,
  updateAttendanceSettings,
} from '../../controllers/admin/attendance.controller.js';
import {
  validateAdminAttendance,
  validateAttendanceSettings,
} from '../../validators/admin/attendance.validator.js';

const router = Router();

router.get('/', getAttendanceOverview);
router.get('/overview', getAttendanceOverview);
router.get('/logs', getAttendanceLogs);
router.get('/late', getLateArrivals);
router.post('/', validateAdminAttendance, checkIn);
router.post('/check-in', validateAdminAttendance, checkIn);
router.get('/settings', getAttendanceSettings);
router.put('/settings', validateAttendanceSettings, updateAttendanceSettings);

export default router;
