import { query, queryOne } from '../../config/db.js';

function formatGrade(row) {
  return {
    id: row.grade_id,
    name: row.grade_name,
    salary: Number(row.base_salary || 0),
  };
}

export class JobGradeModel {
  static async getAll() {
    const rows = await query('SELECT * FROM job_grades ORDER BY base_salary ASC, grade_id ASC');
    return rows.map(formatGrade);
  }

  static async getById(idOrName) {
    const clean = String(idOrName || '').trim();
    const numId = Number.isFinite(Number(clean)) ? Number(clean) : -1;
    const row = await queryOne(
      'SELECT * FROM job_grades WHERE grade_id = ? OR LOWER(grade_name) = ? LIMIT 1',
      [numId, clean.toLowerCase()]
    );
    return row ? formatGrade(row) : null;
  }

  static async create({ name, salary }) {
    const cleanName = String(name).trim();
    const res = await query(
      `INSERT INTO job_grades (grade_name, base_salary) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE base_salary = VALUES(base_salary)`,
      [cleanName, Number(salary) || 0]
    );
    if (res.insertId) return this.getById(res.insertId);
    return this.getById(cleanName);
  }

  static async update(id, data = {}) {
    const existing = await this.getById(id);
    if (!existing) return null;
    await query(
      'UPDATE job_grades SET grade_name = ?, base_salary = ? WHERE grade_id = ?',
      [
        data.name !== undefined ? String(data.name).trim() : existing.name,
        data.salary !== undefined ? Number(data.salary) : existing.salary,
        existing.id,
      ]
    );
    return this.getById(existing.id);
  }

  static async delete(id) {
    const existing = await this.getById(id);
    if (!existing) return false;
    await query('DELETE FROM job_grades WHERE grade_id = ?', [existing.id]);
    return true;
  }
}
