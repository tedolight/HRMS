import { Router } from 'express';
import {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  importEmployees,
} from '../../controllers/admin/employee.controller.js';

const router = Router();

router.get('/', getEmployees);
router.post('/', createEmployee);
router.post('/import', importEmployees);
router.get('/:id', getEmployeeById);
router.put('/:id', updateEmployee);
router.delete('/:id', deleteEmployee);

export default router;

