import { Router } from 'express';
import {
  getNotifications,
  markRead,
} from '../../controllers/employee/notification.controller.js';

const router = Router();
router.get('/', getNotifications);
router.put('/:id/read', markRead);

export default router;
