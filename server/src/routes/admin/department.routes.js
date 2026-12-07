import { Router } from 'express';
import {
  getDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} from '../../controllers/admin/department.controller.js';
import { validateDepartment } from '../../validators/admin/department.validator.js';

const router = Router();

router.get('/', getDepartments);
router.post('/', validateDepartment, createDepartment);
router.get('/:id', getDepartmentById);
router.put('/:id', validateDepartment, updateDepartment);
router.delete('/:id', deleteDepartment);

export default router;
