import { dataStore } from '../../models/dataStore.js';
import { sendError } from '../../utils/apiResponse.js';
import { Router } from 'express';
import {
  getDepartmentAttendance,
  getDepartmentTeam,
  getDepartmentEmployeeOptions,
  getDepartmentEnquiries,
  createDepartmentEmployee,
  getDepartmentLeaveRequests,
  updateDepartmentLeaveStatus,
} from '../../controllers/employee/department.controller.js';

const router = Router();

router.use((req, res, next) => {
  if (dataStore.mapToEmployeeUser(req.account).role !== 'DEPARTMENT_HEAD') {
    return sendError(res, 'Team leader access is required.', 403);
  }
  next();
});

router.get('/attendance', getDepartmentAttendance);
router.get('/team', getDepartmentTeam);
router.get('/employee-options', getDepartmentEmployeeOptions);
router.get('/enquiries', getDepartmentEnquiries);
router.post('/employees', createDepartmentEmployee);
router.get('/leave-requests', getDepartmentLeaveRequests);
router.patch('/leave-requests/:id/status', updateDepartmentLeaveStatus);

export default router;
