import { Router } from 'express';
import { getCareer } from '../../controllers/employee/career.controller.js';

const router = Router();
router.get('/', getCareer);

export default router;
