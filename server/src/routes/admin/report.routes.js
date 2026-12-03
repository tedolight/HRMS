import { Router } from 'express';
import { getReports, addReport } from '../../controllers/admin/report.controller.js';

const router = Router();

router.get('/', getReports);
router.post('/', addReport);

export default router;
