import { Router } from 'express';
import {
  getAttendanceStatus,
  recordAttendance,
  getAttendanceHistory,
} from '../../controllers/employee/attendance.controller.js';

const router = Router();
router.get('/status', getAttendanceStatus);
router.post('/:action', recordAttendance);
router.get('/history', getAttendanceHistory);

export default router;
