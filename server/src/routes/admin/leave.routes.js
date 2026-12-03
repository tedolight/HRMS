import { Router } from 'express';
import {
  getLeaveRequests,
  createLeaveRequest,
  updateLeaveStatus,
  getLeaveSettings,
  updateLeaveSettings,
} from '../../controllers/admin/leave.controller.js';

const router = Router();

router.get('/', getLeaveRequests);
router.post('/', createLeaveRequest);
router.get('/requests', getLeaveRequests);
router.post('/requests', createLeaveRequest);
router.patch('/requests/:id/status', updateLeaveStatus);
router.get('/settings', getLeaveSettings);
router.put('/settings', updateLeaveSettings);

export default router;

