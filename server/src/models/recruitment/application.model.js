import { query, queryOne } from '../../config/db.js';
import { deleteUploadedFileByUrl } from '../../utils/fileHelper.js';

function formatStatusLabel(dbStatus) {
  const up = String(dbStatus || 'PENDING').toUpperCase();
  if (up === 'SHORTLISTED') return 'Shortlisted';
  if (up === 'HIRED') return 'Hired';
  if (up === 'REJECTED') return 'Rejected';
  return 'Application Received / Under Review';
}

function formatApplicationRow(r) {
  const appliedAt = r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString();
  return {
    id: r.reference_number || `HZ-${r.application_id}`,
    dbId: r.application_id,
    jobId: r.job_code || String(r.job_id),
    jobDbId: r.job_id,
    jobTitle: r.job_title || 'Civil Service Role',
    department: r.department_name || 'Science & Technology Department',
    fullName: r.full_name,
    nationalId: r.national_id || '',
    email: r.email,
    phone: r.phone,
    education: r.education || 'BSc / BA Degree',
    coverNote: r.cover_note || '',
    resume: r.resume_name || '',
    cvUrl: r.credentials_url || '',
    credentialsUrl: r.credentials_url || '',
    resumeSize: Number(r.resume_size || 0),
    resumeType: r.resume_type || '',
    appliedAt,
    status: formatStatusLabel(r.status),
    dbStatus: r.status,
    stage: r.stage !== null && r.stage !== undefined ? Number(r.stage) : 0,
    scheduledDate: r.scheduled_date || 'Pending credentials verification',
    notes: r.notes || '',
    updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : undefined,
  };
}

function mapStatusToDb(rawStatus) {
  const up = String(rawStatus || '').trim().toUpperCase();
  if (up.includes('SHORTLIST')) return 'SHORTLISTED';
  if (up.includes('HIRE') || up.includes('SELECT') || up.includes('OFFER')) return 'HIRED';
  if (up.includes('REJECT')) return 'REJECTED';
  return 'PENDING';
}

const BASE_SELECT = `
  SELECT ja.*, jp.job_code, jp.title AS job_title, d.department_name
  FROM job_applications ja
  LEFT JOIN job_postings jp ON jp.job_id = ja.job_id
  LEFT JOIN departments d ON d.department_id = jp.department_id
`;

export class ApplicationModel {
  static async getAll(filters = {}) {
    const conditions = [];
    const params = [];
    if (filters.jobId) {
      const clean = String(filters.jobId).trim();
      const numId = /^\d+$/.test(clean) ? Number(clean) : -1;
      conditions.push('(jp.job_code = ? OR ja.job_id = ?)');
      params.push(clean, numId);
    }
    if (filters.status) {
      conditions.push('(UPPER(ja.status) = UPPER(?) OR UPPER(?) LIKE CONCAT("%", UPPER(ja.status), "%"))');
      params.push(filters.status, filters.status);
    }
    if (filters.stage !== undefined && filters.stage !== '') {
      conditions.push('ja.stage = ?');
      params.push(Number(filters.stage));
    }
    const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = await query(
      `${BASE_SELECT} ${whereSql} ORDER BY ja.created_at DESC, ja.application_id DESC`,
      params
    );
    return rows.map(formatApplicationRow);
  }

  static async findByRefOrNationalId(refOrNationalId) {
    if (!refOrNationalId) return null;
    const clean = String(refOrNationalId).trim();
    const row = await queryOne(
      `${BASE_SELECT}
       WHERE UPPER(ja.reference_number) = UPPER(?) OR ja.national_id = ?
       ORDER BY ja.created_at DESC LIMIT 1`,
      [clean, clean]
    );
    return row ? formatApplicationRow(row) : null;
  }

  static async findDuplicate(jobDbId, email, nationalId) {
    const row = await queryOne(
      `SELECT application_id FROM job_applications
       WHERE job_id = ?
         AND ((? <> '' AND LOWER(email) = LOWER(?)) OR (? <> '' AND national_id = ?))
       LIMIT 1`,
      [jobDbId, email || '', email || '', nationalId || '', nationalId || '']
    );
    return Boolean(row);
  }

  static async create(appData) {
    const res = await query(
      `INSERT INTO job_applications
        (reference_number, job_id, user_id, full_name, national_id, email, phone, education, cover_note, resume_name, credentials_url, resume_size, resume_type, status, stage, scheduled_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', 0, ?)`,
      [
        appData.id,
        appData.jobDbId,
        appData.userId || null,
        appData.fullName,
        appData.nationalId || '',
        appData.email,
        appData.phone,
        appData.education || 'BSc / BA Degree',
        appData.coverNote || '',
        appData.resume || '',
        appData.cvUrl || '',
        Number(appData.resumeSize) || 0,
        appData.resumeType || '',
        appData.scheduledDate || 'Pending credentials verification',
      ]
    );
    const created = await queryOne(`${BASE_SELECT} WHERE ja.application_id = ?`, [res.insertId]);
    return formatApplicationRow(created);
  }

  static async updateDecision(refOrId, { stage, status, scheduledDate, notes }) {
    const existing = await this.findByRefOrNationalId(refOrId);
    if (!existing) return null;

    const nextStage = stage !== undefined && stage !== null ? Number(stage) : existing.stage;
    const nextDbStatus = status ? mapStatusToDb(status) : existing.dbStatus;
    const nextSched = scheduledDate !== undefined ? scheduledDate : existing.scheduledDate;
    const nextNotes = notes !== undefined ? notes : existing.notes;

    await query(
      `UPDATE job_applications
       SET stage = ?, status = ?, scheduled_date = ?, notes = ?, updated_at = NOW()
       WHERE application_id = ?`,
      [nextStage, nextDbStatus, nextSched, nextNotes, existing.dbId]
    );
    return this.findByRefOrNationalId(existing.id);
  }

  static async deleteByReference(refNumber) {
    const existing = await this.findByRefOrNationalId(refNumber);
    if (!existing) return false;
    if (existing.cvUrl) {
      deleteUploadedFileByUrl(existing.cvUrl);
    }
    await query('DELETE FROM job_applications WHERE application_id = ?', [existing.dbId]);
    return true;
  }
}
