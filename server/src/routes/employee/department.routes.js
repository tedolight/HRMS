import { Router } from 'express';
import {
  getDepartmentAttendance,
  getDepartmentTeam,
  getDepartmentEmployeeOptions,
  createDepartmentEmployee,
} from '../../controllers/employee/department.controller.js';

const router = Router();

router.get('/attendance', getDepartmentAttendance);
router.get('/team', getDepartmentTeam);
router.get('/employee-options', getDepartmentEmployeeOptions);
router.post('/employees', createDepartmentEmployee);

export default router;
