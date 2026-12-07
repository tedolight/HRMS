import { resolveEmployeeIdFromRequest } from '../auth/auth.controller.js';
import { NotificationModel } from '../../models/notification/notification.model.js';
import { sendError } from '../../utils/apiResponse.js';

export const getNotifications = async (req, res) => {
  try {
    const employeeId = resolveEmployeeIdFromRequest(req);
    const notifs = await NotificationModel.getForEmployee(employeeId);
    return res.json(notifs);
  } catch (err) {
    return sendError(res, err.message || 'Unable to load notifications.', 500);
  }
};

export const markRead = async (req, res) => {
  try {
    const notif = await NotificationModel.markRead(req.params.id);
    return res.json({ success: true, notification: notif });
  } catch (err) {
    return sendError(res, err.message || 'Unable to mark notification read.', 500);
  }
};
