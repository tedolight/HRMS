import { Router } from 'express';
import {
  getVacancies,
  getVacancyById,
  getVacancyDepartments,
} from '../../controllers/client/vacancy.controller.js';

const router = Router();

router.get('/', getVacancies);
router.get('/departments', getVacancyDepartments);
router.get('/:id', getVacancyById);

export default router;

