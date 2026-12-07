import { Router } from 'express';
import { getLeave, submitLeave } from '../../controllers/employee/leave.controller.js';
import { validateEmployeeLeaveRequest } from '../../validators/employee/leaveRequest.validator.js';

const router = Router();
router.get('/', getLeave);
router.post('/', validateEmployeeLeaveRequest, submitLeave);
router.get('/requests', getLeave);
router.post('/requests', validateEmployeeLeaveRequest, submitLeave);

export default router;
