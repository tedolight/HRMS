import { Router } from 'express';
import {
  getPayroll,
  getPayslip,
  downloadPayslipPdf,
} from '../../controllers/employee/payroll.controller.js';

const router = Router();
router.get('/', getPayroll);
router.get('/:runId', getPayslip);
router.get('/:runId/pdf', downloadPayslipPdf);
router.get('/:runId/payslip', downloadPayslipPdf);

export default router;
