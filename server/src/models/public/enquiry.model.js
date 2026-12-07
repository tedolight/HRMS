import { query, queryOne } from '../../config/db.js';

function mapStatusToDb(rawStatus) {
  const up = String(rawStatus || '').trim().toUpperCase();
  if (up.includes('RESOLV')) return 'RESOLVED';
  if (up.includes('CLOSE')) return 'CLOSED';
  if (up.includes('REVIEW')) return 'IN_REVIEW';
  return 'NEW';
}

function formatStatusLabel(dbStatus) {
  const up = String(dbStatus || 'NEW').toUpperCase();
  if (up === 'RESOLVED') return 'Resolved';
  if (up === 'CLOSED') return 'Closed';
  if (up === 'IN_REVIEW') return 'In Review';
  return 'Received / Queued for Response';
}

function formatEnquiryRow(r) {
  return {
    ticketId: r.ticket_id || `ENQ-${r.enquiry_id}`,
    dbId: r.enquiry_id,
    fullName: r.full_name,
    email: r.email,
    phone: r.phone || '',
    subject: r.subject,
    department: r.department || 'General Public Enquiry',
    targetHeadId: r.head_serial || null,
    targetHeadName: r.head_name || null,
    message: r.message,
    createdAt: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
    status: formatStatusLabel(r.status),
    dbStatus: r.status,
    resolvedAt: r.resolved_at ? new Date(r.resolved_at).toISOString() : null,
  };
}

const BASE_SELECT = `
  SELECT eq.*, h.employee_serial_no AS head_serial, h.full_name AS head_name
  FROM enquiries eq
  LEFT JOIN employees h ON h.employee_id = eq.target_head_employee_id
`;

export class EnquiryModel {
  static async getAll() {
    const rows = await query(`${BASE_SELECT} ORDER BY eq.created_at DESC, eq.enquiry_id DESC`);
    return rows.map(formatEnquiryRow);
  }

  static async getByTicket(ticketIdOrId) {
    if (!ticketIdOrId) return null;
    const clean = String(ticketIdOrId).trim();
    const numId = /^\d+$/.test(clean) ? Number(clean) : -1;
    const row = await queryOne(
      `${BASE_SELECT} WHERE UPPER(eq.ticket_id) = UPPER(?) OR eq.enquiry_id = ? LIMIT 1`,
      [clean, numId]
    );
    return row ? formatEnquiryRow(row) : null;
  }

  static async create(data) {
    const res = await query(
      `INSERT INTO enquiries
        (ticket_id, user_id, full_name, email, phone, department, target_head_employee_id, subject, message, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'NEW')`,
      [
        data.ticketId,
        data.userId || null,
        data.fullName,
        data.email,
        data.phone || '',
        data.department || 'General Public Enquiry',
        data.targetHeadEmployeeDbId || null,
        data.subject,
        data.message,
      ]
    );
    return this.getByTicket(res.insertId);
  }

  static async updateStatus(ticketIdOrId, status, resolvedByUserId = null) {
    const existing = await this.getByTicket(ticketIdOrId);
    if (!existing) return null;
    const dbStatus = mapStatusToDb(status);
    await query(
      `UPDATE enquiries
       SET status = ?,
           resolved_by_user_id = COALESCE(?, resolved_by_user_id),
           resolved_at = IF(? IN ('RESOLVED', 'CLOSED'), NOW(), resolved_at)
       WHERE enquiry_id = ?`,
      [dbStatus, resolvedByUserId, dbStatus, existing.dbId]
    );
    return this.getByTicket(existing.dbId);
  }

  static async deleteByTicket(ticketId) {
    await query('DELETE FROM enquiries WHERE ticket_id = ?', [ticketId]);
  }
}
