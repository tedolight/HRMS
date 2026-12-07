import { Router } from 'express';
import {
  getJobGrades,
  createJobGrade,
  updateJobGrade,
  deleteJobGrade,
} from '../../controllers/admin/grade.controller.js';
import { validateGrade } from '../../validators/admin/settings.validator.js';

const router = Router();

router.get('/', getJobGrades);
router.post('/', validateGrade, createJobGrade);
router.put('/:id', validateGrade, updateJobGrade);
router.delete('/:id', deleteJobGrade);

export default router;
