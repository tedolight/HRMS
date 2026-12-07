import crypto from 'crypto';
import { query, queryOne } from '../../config/db.js';

function mapNotificationType(rawType, rawCategory) {
  const combined = `${String(rawType || '').toUpperCase()}_${String(rawCategory || '').toUpperCase()}`;
  if (combined.includes('LEAVE_APPROVED')) return 'LEAVE_APPROVED';
  if (combined.includes('LEAVE_REJECTED')) return 'LEAVE_REJECTED';
  if (combined.includes('LEAVE')) return 'LEAVE_PENDING';
  if (combined.includes('PAYROLL_PAID')) return 'PAYROLL_PAID';
  if (combined.includes('PAYROLL')) return 'PAYROLL_GENERATED';
  if (combined.includes('ATTEND')) return 'ATTENDANCE_ALERT';
  if (combined.includes('ANNOUNC') || combined.includes('NEWS')) return 'ANNOUNCEMENT';
  if (combined.includes('RECRUIT') || combined.includes('APP')) return 'RECRUITMENT_UPDATE';
  return 'SYSTEM';
}

function formatRow(r) {
  const isoDate = r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString();
  return {
    id: r.notif_code || String(r.notification_id),
    dbId: r.notification_id,
    title: r.title,
    message: r.message,
    type: r.ticket_id ? 'enquiry' : String(r.type || 'SYSTEM').toLowerCase(),
    dbType: r.type,
    category: r.category || 'SYSTEM',
    audience: r.audience || 'ALL',
    targetEmployeeId: r.target_employee_serial || undefined,
    department: r.department || undefined,
    ticketId: r.ticket_id || undefined,
    link: r.link || '',
    read: Boolean(r.is_read),
    createdAt: isoDate,
    timestamp: isoDate,
  };
}

export class NotificationModel {
  static async getAll() {
    const rows = await query(
      `SELECT n.*, e.employee_serial_no AS target_employee_serial
       FROM notifications n
       LEFT JOIN employees e ON e.employee_id = n.target_employee_id
       ORDER BY n.created_at DESC, n.notification_id DESC
       LIMIT 200`
    );
    return rows.map(formatRow);
  }

  static async getForEmployee(employeeIdOrSerial) {
    const empRow = await queryOne(
      `SELECT e.employee_id, e.employee_serial_no, u.role, d.department_name
       FROM employees e
       LEFT JOIN users u ON u.user_id = e.user_id
       LEFT JOIN departments d ON d.department_id = e.department_id
       WHERE e.employee_serial_no = ? OR e.employee_id = ? LIMIT 1`,
      [String(employeeIdOrSerial), Number.isFinite(Number(employeeIdOrSerial)) ? Number(employeeIdOrSerial) : -1]
    );

    const all = await this.getAll();
    const isHead =
      empRow?.role === 'DEPARTMENT_HEAD' ||
      Boolean(
        empRow &&
          (await queryOne('SELECT 1 FROM departments WHERE head_employee_id = ? LIMIT 1', [empRow.employee_id]))
      );

    return all.filter((n) => {
      if (n.targetEmployeeId) {
        return empRow && String(n.targetEmployeeId) === String(empRow.employee_serial_no);
      }
      if (n.audience === 'DEPARTMENT_HEAD') {
        if (!isHead) return false;
        if (n.department && empRow?.department_name) {
          return String(n.department).toLowerCase() === String(empRow.department_name).toLowerCase();
        }
        return true;
      }
      if (n.audience === 'ADMIN') return false;
      return true;
    });
  }

  static async getPublic() {
    const rows = await query(
      `SELECT n.*, NULL AS target_employee_serial
       FROM notifications n
       WHERE n.audience IN ('ALL', 'PUBLIC')
       ORDER BY n.created_at DESC, n.notification_id DESC
       LIMIT 50`
    );
    return rows.map(formatRow);
  }

  static async add(notifData = {}, conn = null) {
    const code = notifData.id || `NOTIF-${crypto.randomInt(1000, 9999)}${String(Date.now()).slice(-3)}`;
    let targetEmpDbId = null;
    let recipientUserId = notifData.recipientUserId || null;

    if (notifData.targetEmployeeId) {
      const targetRow = await queryOne(
        'SELECT employee_id, user_id FROM employees WHERE employee_serial_no = ? OR employee_id = ? LIMIT 1',
        [String(notifData.targetEmployeeId), Number.isFinite(Number(notifData.targetEmployeeId)) ? Number(notifData.targetEmployeeId) : -1],
        conn
      );
      if (targetRow) {
        targetEmpDbId = targetRow.employee_id;
        recipientUserId = recipientUserId || targetRow.user_id;
      }
    }

    const res = await query(
      `INSERT INTO notifications
        (notif_code, recipient_user_id, target_employee_id, type, category, audience, department, title, message, is_read, entity_type, entity_id, link, ticket_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?)`,
      [
        code,
        recipientUserId,
        targetEmpDbId,
        mapNotificationType(notifData.type, notifData.category),
        notifData.category || 'SYSTEM',
        notifData.audience || 'ALL',
        notifData.department || null,
        notifData.title || 'System Notification',
        notifData.message || '',
        notifData.entityType || null,
        notifData.entityId || null,
        notifData.link || '',
        notifData.ticketId || null,
      ],
      conn
    );

    const created = await queryOne(
      `SELECT n.*, e.employee_serial_no AS target_employee_serial
       FROM notifications n
       LEFT JOIN employees e ON e.employee_id = n.target_employee_id
       WHERE n.notification_id = ?`,
      [res.insertId],
      conn
    );
    return formatRow(created);
  }

  static async markRead(idOrCode) {
    const row = await queryOne(
      'SELECT notification_id FROM notifications WHERE notif_code = ? OR notification_id = ? LIMIT 1',
      [String(idOrCode), Number.isFinite(Number(idOrCode)) ? Number(idOrCode) : -1]
    );
    if (!row) return null;
    await query('UPDATE notifications SET is_read = 1 WHERE notification_id = ?', [row.notification_id]);
    const updated = await queryOne(
      `SELECT n.*, e.employee_serial_no AS target_employee_serial
       FROM notifications n
       LEFT JOIN employees e ON e.employee_id = n.target_employee_id
       WHERE n.notification_id = ?`,
      [row.notification_id]
    );
    return formatRow(updated);
  }

  static async markAllRead() {
    await query('UPDATE notifications SET is_read = 1 WHERE is_read = 0');
    return this.getAll();
  }

  static async delete(idOrCode) {
    const row = await queryOne(
      `SELECT n.*, e.employee_serial_no AS target_employee_serial
       FROM notifications n
       LEFT JOIN employees e ON e.employee_id = n.target_employee_id
       WHERE n.notif_code = ? OR n.notification_id = ? LIMIT 1`,
      [String(idOrCode), Number.isFinite(Number(idOrCode)) ? Number(idOrCode) : -1]
    );
    if (!row) return null;
    await query('DELETE FROM notifications WHERE notification_id = ?', [row.notification_id]);
    return formatRow(row);
  }
}
