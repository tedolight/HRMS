import { dataStore } from '../../database/dataStore.js';
import { resolveEmployeeIdFromRequest } from '../auth/auth.controller.js';

export const getNotifications = (req, res) => {
  const employeeId = resolveEmployeeIdFromRequest(req);
  const emp = (dataStore.data.employees || []).find((e) => String(e.id) === String(employeeId));
  const user = emp ? dataStore.mapToEmployeeUser(emp) : null;
  const isHead = user?.role === 'DEPARTMENT_HEAD';

  const notifs = dataStore.getNotifications().filter((n) => {
    if (n.targetEmployeeId) {
      return String(n.targetEmployeeId) === String(employeeId);
    }
    if (n.audience === 'DEPARTMENT_HEAD') {
      if (!isHead) return false;
      if (n.department && user?.department) {
        return String(n.department).toLowerCase() === String(user.department).toLowerCase();
      }
      return true;
    }
    return true;
  });

  return res.json(notifs);
};

export const markRead = (req, res) => {
  const notif = dataStore.markNotificationRead(req.params.id);
  return res.json({ success: true, notification: notif });
};
