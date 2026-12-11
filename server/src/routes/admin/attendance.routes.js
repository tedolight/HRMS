import { Router } from 'express';
import {
  getAttendanceOverview,
  getAttendanceLogs,
  getLateArrivals,
  checkIn,
  getAttendanceSettings,
  updateAttendanceSettings,
} from '../../controllers/admin/attendance.controller.js';

const router = Router();

router.get('/', getAttendanceOverview);
router.get('/overview', getAttendanceOverview);
router.get('/logs', getAttendanceLogs);
router.get('/late', getLateArrivals);
router.post('/check-in', checkIn);
router.get('/settings', getAttendanceSettings);
router.put('/settings', updateAttendanceSettings);

export default router;

