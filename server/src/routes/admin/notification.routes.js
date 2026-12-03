import { Router } from 'express';
import {
  getNotifications,
  addNotification,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
} from '../../controllers/admin/notification.controller.js';

const router = Router();

router.get('/', getNotifications);
router.post('/', addNotification);
router.put('/mark-all-read', markAllNotificationsRead);
router.put('/:id/read', markNotificationRead);
router.delete('/:id', deleteNotification);

export default router;
