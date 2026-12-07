import crypto from 'crypto';
import { query, queryOne } from '../../config/db.js';
import { DepartmentModel } from '../department/department.model.js';

function parseJsonArray(raw, fallback = []) {
  if (!raw) return fallback;
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function formatVacancyRow(r) {
  const deadline = r.deadline ? String(r.deadline).slice(0, 10) : '2026-12-31';
  const postedAt = r.created_at ? new Date(r.created_at).toISOString().slice(0, 10) : '2026-11-01';
  return {
    id: r.job_code || String(r.job_id),
    dbId: r.job_id,
    title: r.title,
    department: r.department_name || 'Science & Technology',
    departmentId: r.department_id,
    type: r.job_type || 'Full Time',
    level: r.level || 'Professional',
    positions: Number(r.positions || 1),
    deadline,
    status: String(r.status || 'OPEN').toUpperCase(),
    description: r.description || '',
    requirements: parseJsonArray(r.requirements_json, [
      'Relevant degree or technical diploma in designated field.',
    ]),
    postedAt,
    updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : undefined,
  };
}

export class JobPostingModel {
  static async getAll(filters = {}) {
    const conditions = [];
    const params = [];
    const { q, department, status } = filters;

    if (status && status !== 'ALL' && status !== 'All') {
      conditions.push('UPPER(jp.status) = UPPER(?)');
      params.push(status);
    } else if (!status) {
      conditions.push("jp.status = 'OPEN'");
    }

    if (department && department !== 'All') {
      conditions.push('LOWER(d.department_name) = LOWER(?)');
      params.push(department);
    }

    if (q) {
      const term = `%${String(q).trim()}%`;
      conditions.push('(jp.title LIKE ? OR jp.description LIKE ? OR d.department_name LIKE ?)');
      params.push(term, term, term);
    }

    const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = await query(
      `SELECT jp.*, d.department_name
       FROM job_postings jp
       LEFT JOIN departments d ON d.department_id = jp.department_id
       ${whereSql}
       ORDER BY jp.created_at DESC, jp.job_id DESC`,
      params
    );
    return rows.map(formatVacancyRow);
  }

  static async getById(idOrCode) {
    if (!idOrCode) return null;
    const clean = String(idOrCode).trim();
    const numId = /^\d+$/.test(clean) ? Number(clean) : -1;
    const row = await queryOne(
      `SELECT jp.*, d.department_name
       FROM job_postings jp
       LEFT JOIN departments d ON d.department_id = jp.department_id
       WHERE jp.job_code = ? OR jp.job_id = ?
       LIMIT 1`,
      [clean, numId]
    );
    return row ? formatVacancyRow(row) : null;
  }

  static async getDepartments() {
    const rows = await query(
      `SELECT DISTINCT d.department_name
       FROM job_postings jp
       INNER JOIN departments d ON d.department_id = jp.department_id
       ORDER BY d.department_name ASC`
    );
    return ['All', ...rows.map((r) => r.department_name).filter(Boolean)];
  }

  static async save(jobData = {}) {
    let deptDbId = null;
    if (jobData.departmentId) {
      const d = await DepartmentModel.getById(jobData.departmentId);
      if (d) deptDbId = d.dbId;
    }
    if (!deptDbId && jobData.department) {
      const d = await DepartmentModel.getById(jobData.department);
      if (d) deptDbId = d.dbId;
    }
    if (!deptDbId) {
      const all = await DepartmentModel.getAll();
      deptDbId = all[0]?.dbId || 1;
    }

    const existing = jobData.id ? await this.getById(jobData.id) : null;
    const reqs = Array.isArray(jobData.requirements)
      ? jobData.requirements
      : ['Degree in technical or related field', 'Relevant professional experience'];
    const deadline = String(jobData.deadline || '2026-12-31').slice(0, 10);
    const status = String(jobData.status || 'OPEN').toUpperCase() === 'CLOSED' ? 'CLOSED' : 'OPEN';

    if (existing) {
      await query(
        `UPDATE job_postings
         SET title = ?, department_id = ?, job_type = ?, level = ?, positions = ?,
             requirements_json = ?, description = ?, deadline = ?, status = ?, updated_at = NOW()
         WHERE job_id = ?`,
        [
          jobData.title ?? existing.title,
          deptDbId,
          jobData.type ?? existing.type,
          jobData.level ?? existing.level,
          Number(jobData.positions ?? existing.positions) || 1,
          JSON.stringify(reqs),
          jobData.description ?? existing.description,
          deadline,
          status,
          existing.dbId,
        ]
      );
      return this.getById(existing.dbId);
    }

    const code = jobData.id || `JOB-${crypto.randomInt(100, 999)}${String(Date.now()).slice(-2)}`;
    const res = await query(
      `INSERT INTO job_postings
        (job_code, title, department_id, job_type, level, positions, requirements_json, description, deadline, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        code,
        jobData.title,
        deptDbId,
        jobData.type || 'Full Time',
        jobData.level || 'Mid-level',
        Number(jobData.positions) || 1,
        JSON.stringify(reqs),
        jobData.description || '',
        deadline,
        status,
      ]
    );
    return this.getById(res.insertId);
  }

  static async toggleStatus(idOrCode) {
    const existing = await this.getById(idOrCode);
    if (!existing) return null;
    const nextStatus = existing.status === 'OPEN' ? 'CLOSED' : 'OPEN';
    await query('UPDATE job_postings SET status = ?, updated_at = NOW() WHERE job_id = ?', [
      nextStatus,
      existing.dbId,
    ]);
    return this.getById(existing.dbId);
  }

  static async delete(idOrCode) {
    const existing = await this.getById(idOrCode);
    if (!existing) return false;
    await query('DELETE FROM job_postings WHERE job_id = ?', [existing.dbId]);
    return true;
  }
}
