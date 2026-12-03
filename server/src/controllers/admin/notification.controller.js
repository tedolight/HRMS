import { dataStore } from '../../database/dataStore.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

export const getNotifications = (req, res) => {
  const notifications = dataStore.getNotifications();
  return sendSuccess(res, notifications, 'Notifications retrieved.');
};

export const addNotification = (req, res) => {
  const notif = dataStore.addNotification(req.body);
  return sendSuccess(res, notif, 'Notification created successfully.', 201);
};

export const markNotificationRead = (req, res) => {
  const notif = dataStore.markNotificationRead(req.params.id);
  if (!notif) {
    return sendError(res, `Notification "${req.params.id}" not found.`, 404);
  }
  return sendSuccess(res, notif, 'Notification marked as read.');
};

export const markAllNotificationsRead = (req, res) => {
  const list = dataStore.markAllNotificationsRead();
  return sendSuccess(res, list, 'All notifications marked as read.');
};

export const deleteNotification = (req, res) => {
  const deleted = dataStore.deleteNotification(req.params.id);
  if (!deleted) {
    return sendError(res, `Notification "${req.params.id}" not found.`, 404);
  }
  return sendSuccess(res, deleted, 'Notification deleted successfully.');
};
