import { Router } from 'express';
import { getReports, submitReport } from '../../controllers/employee/report.controller.js';
import { validateEmployeeReport } from '../../validators/employee/report.validator.js';

const router = Router();
router.get('/', getReports);
router.post('/', validateEmployeeReport, submitReport);

export default router;
