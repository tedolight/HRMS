import { Router } from 'express';
import { getReports, submitReport } from '../../controllers/employee/report.controller.js';

const router = Router();
router.get('/', getReports);
router.post('/', submitReport);

export default router;
