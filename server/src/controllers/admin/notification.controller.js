import { dataStore } from '../../models/dataStore.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

const isAdminNotification = (n) => !n.audience || ['ADMIN', 'ALL'].includes(n.audience);

export const getNotifications = (req, res) => {
  const notifications = dataStore.getNotifications().filter(isAdminNotification);
  return sendSuccess(res, notifications, 'Notifications retrieved.');
};

export const addNotification = async (req, res) => {
  const notif = await dataStore.change(() => dataStore.addNotification(req.body));
  return sendSuccess(res, notif, 'Notification created successfully.', 201);
};

export const markNotificationRead = async (req, res) => {
  const read = req.body?.read ?? true;
  if (typeof read !== 'boolean') return sendError(res, 'Read status must be true or false.', 400);
  const notif = await dataStore.change(() => dataStore.markNotificationRead(req.params.id, read));
  if (!notif) {
    return sendError(res, `Notification "${req.params.id}" not found.`, 404);
  }
  return sendSuccess(res, notif, read ? 'Notification marked as read.' : 'Notification marked as unread.');
};

export const markAllNotificationsRead = async (req, res) => {
  const list = await dataStore.change(() => dataStore.markAllNotificationsRead());
  return sendSuccess(res, list.filter(isAdminNotification), 'All notifications marked as read.');
};

export const deleteNotification = async (req, res) => {
  const deleted = await dataStore.change(() => dataStore.deleteNotification(req.params.id));
  if (!deleted) {
    return sendError(res, `Notification "${req.params.id}" not found.`, 404);
  }
  return sendSuccess(res, deleted, 'Notification deleted successfully.');
};
