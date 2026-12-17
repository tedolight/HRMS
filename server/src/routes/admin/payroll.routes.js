import { Router } from 'express';
import {
  getPayrollRuns,
  getPayrollRunById,
  exportPayrollRun,
  generatePayrollRun,
  forwardPayrollRun,
  getPayrollPolicy,
  updatePayrollPolicy,
  getDeductions,
  changeDeduction,
} from '../../controllers/admin/payroll.controller.js';

const router = Router();

router.get('/', getPayrollRuns);
router.get('/runs', getPayrollRuns);
router.get('/runs/:id', getPayrollRunById);
router.get('/runs/:id/export', exportPayrollRun);
router.post('/generate', generatePayrollRun);
router.post('/runs/:id/forward', forwardPayrollRun);
router.get('/policy', getPayrollPolicy);
router.put('/policy', updatePayrollPolicy);
router.get('/deductions/:month', getDeductions);
router.post('/deductions/:month', changeDeduction);
router.put('/deductions/:month/:id', changeDeduction);
router.patch('/deductions/:month/:id', changeDeduction);
router.delete('/deductions/:month/:id', changeDeduction);

export default router;

