import { Router } from 'express';
import {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  importEmployees,
  resetEmployeePassword,
} from '../../controllers/admin/employee.controller.js';
import {
  validateCreateEmployee,
  validateUpdateEmployee,
  validateResetEmployeePassword,
} from '../../validators/admin/employee.validator.js';

const router = Router();

router.get('/', getEmployees);
router.post('/', validateCreateEmployee, createEmployee);
router.post('/import', importEmployees);
router.post('/:id/reset-password', validateResetEmployeePassword, resetEmployeePassword);
router.get('/:id', getEmployeeById);
router.put('/:id', validateUpdateEmployee, updateEmployee);
router.delete('/:id', deleteEmployee);

export default router;
