import { Router } from 'express';
import {
  getJobGrades,
  createJobGrade,
  updateJobGrade,
  deleteJobGrade,
} from '../../controllers/admin/grade.controller.js';

const router = Router();

router.get('/', getJobGrades);
router.post('/', createJobGrade);
router.put('/:id', updateJobGrade);
router.delete('/:id', deleteJobGrade);

export default router;

