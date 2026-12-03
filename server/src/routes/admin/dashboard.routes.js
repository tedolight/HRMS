import { Router } from 'express';
import { getDashboardSummary } from '../../controllers/admin/dashboard.controller.js';

const router = Router();
router.get('/summary', getDashboardSummary);
router.get('/', getDashboardSummary);

export default router;

