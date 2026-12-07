import { Router } from 'express';
import {
  getLeaveRequests,
  createLeaveRequest,
  updateLeaveStatus,
  getLeaveSettings,
  updateLeaveSettings,
} from '../../controllers/admin/leave.controller.js';
import { validateAdminLeave, validateLeaveStatus } from '../../validators/admin/leave.validator.js';

const router = Router();

router.get('/', getLeaveRequests);
router.post('/', validateAdminLeave, createLeaveRequest);
router.get('/requests', getLeaveRequests);
router.post('/requests', validateAdminLeave, createLeaveRequest);
router.patch('/:id/status', validateLeaveStatus, updateLeaveStatus);
router.patch('/requests/:id/status', validateLeaveStatus, updateLeaveStatus);
router.get('/settings', getLeaveSettings);
router.put('/settings', updateLeaveSettings);

export default router;
