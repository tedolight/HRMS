import { Router } from 'express';
import { getLeave, submitLeave } from '../../controllers/employee/leave.controller.js';

const router = Router();
router.get('/', getLeave);
router.post('/requests', submitLeave);
router.post('/', submitLeave);

export default router;
