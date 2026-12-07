import { Router } from 'express';
import {
  getPayrollRuns,
  getPayrollRunById,
  generatePayrollRun,
  forwardPayrollRun,
  getPayrollPolicy,
  updatePayrollPolicy,
} from '../../controllers/admin/payroll.controller.js';
import {
  validateGeneratePayroll,
  validatePayrollPolicy,
} from '../../validators/admin/payroll.validator.js';

const router = Router();

router.get('/', getPayrollRuns);
router.get('/runs', getPayrollRuns);
router.get('/runs/:id', getPayrollRunById);
router.post('/generate', validateGeneratePayroll, generatePayrollRun);
router.post('/runs/:id/forward', forwardPayrollRun);
router.post('/:id/process', forwardPayrollRun);
router.get('/policy', getPayrollPolicy);
router.put('/policy', validatePayrollPolicy, updatePayrollPolicy);

export default router;
