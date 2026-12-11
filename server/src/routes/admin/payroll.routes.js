import { Router } from 'express';
import {
  getPayrollRuns,
  getPayrollRunById,
  generatePayrollRun,
  forwardPayrollRun,
  getPayrollPolicy,
  updatePayrollPolicy,
} from '../../controllers/admin/payroll.controller.js';

const router = Router();

router.get('/', getPayrollRuns);
router.get('/runs', getPayrollRuns);
router.get('/runs/:id', getPayrollRunById);
router.post('/generate', generatePayrollRun);
router.post('/runs/:id/forward', forwardPayrollRun);
router.get('/policy', getPayrollPolicy);
router.put('/policy', updatePayrollPolicy);

export default router;

