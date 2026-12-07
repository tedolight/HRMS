import { NotificationModel } from '../../models/notification/notification.model.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

export const getNotifications = async (_req, res) => {
  try {
    const notifications = await NotificationModel.getAll();
    return sendSuccess(res, notifications, 'Notifications retrieved.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to load notifications.', 500);
  }
};

export const addNotification = async (req, res) => {
  try {
    const notif = await NotificationModel.add(req.body);
    return sendSuccess(res, notif, 'Notification created successfully.', 201);
  } catch (err) {
    return sendError(res, err.message || 'Unable to create notification.', 400);
  }
};

export const markNotificationRead = async (req, res) => {
  try {
    const notif = await NotificationModel.markRead(req.params.id);
    if (!notif) {
      return sendError(res, `Notification "${req.params.id}" not found.`, 404);
    }
    return sendSuccess(res, notif, 'Notification marked as read.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to update notification.', 500);
  }
};

export const markAllNotificationsRead = async (_req, res) => {
  try {
    const list = await NotificationModel.markAllRead();
    return sendSuccess(res, list, 'All notifications marked as read.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to update notifications.', 500);
  }
};

export const deleteNotification = async (req, res) => {
  try {
    const deleted = await NotificationModel.delete(req.params.id);
    if (!deleted) {
      return sendError(res, `Notification "${req.params.id}" not found.`, 404);
    }
    return sendSuccess(res, deleted, 'Notification deleted successfully.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to delete notification.', 500);
  }
};
