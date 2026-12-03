import { Router } from 'express';
import { getRewards } from '../../controllers/employee/reward.controller.js';

const router = Router();
router.get('/', getRewards);

export default router;
