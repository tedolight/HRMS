import { Router } from 'express';
import { dataStore } from '../../models/dataStore.js';
import { sendError } from '../../utils/apiResponse.js';
import {
  getHeadDepartmentDashboard,
  getHeadDepartmentTeamLeaders,
  getHeadDepartmentLeaveRequests,
  updateHeadDepartmentLeaveStatus,
} from '../../controllers/employee/headDepartment.controller.js';

const router = Router();

router.use((req, res, next) => {
  if (dataStore.mapToEmployeeUser(req.account).role !== 'HEAD_DEPARTMENT') {
    return sendError(res, 'Head Department access is required.', 403);
  }
  next();
});

router.get('/dashboard', getHeadDepartmentDashboard);
router.get('/team-leaders', getHeadDepartmentTeamLeaders);
router.get('/leave-requests', getHeadDepartmentLeaveRequests);
router.patch('/leave-requests/:id/status', updateHeadDepartmentLeaveStatus);

export default router;
