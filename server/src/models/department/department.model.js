import { query, queryOne } from '../../config/db.js';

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

function formatDepartment(row) {
  return {
    id: String(row.department_id),
    dbId: row.department_id,
    name: row.department_name,
    code: row.code || row.department_name.slice(0, 3).toUpperCase(),
    icon: row.icon || 'Building2',
    description: row.description || '',
    functions: parseJsonArray(row.functions_json),
    programmes: parseJsonArray(row.programmes_json),
    headId: row.head_serial || '',
    headName: row.head_name || '',
    headEmployeeDbId: row.head_employee_id || null,
    status: row.status || 'Active',
    employeeCount: Number(row.employeeCount || 0),
  };
}

export class DepartmentModel {
  static async getAll() {
    const rows = await query(
      `SELECT d.*,
              h.employee_serial_no AS head_serial,
              h.full_name AS head_name,
              (SELECT COUNT(*) FROM employees e WHERE e.department_id = d.department_id) AS employeeCount
       FROM departments d
       LEFT JOIN employees h ON h.employee_id = d.head_employee_id
       ORDER BY d.department_id ASC`
    );
    return rows.map(formatDepartment);
  }

  static async getById(idOrName) {
    const clean = String(idOrName || '').trim();
    const numId = Number.isFinite(Number(clean)) ? Number(clean) : -1;
    const row = await queryOne(
      `SELECT d.*,
              h.employee_serial_no AS head_serial,
              h.full_name AS head_name,
              (SELECT COUNT(*) FROM employees e WHERE e.department_id = d.department_id) AS employeeCount
       FROM departments d
       LEFT JOIN employees h ON h.employee_id = d.head_employee_id
       WHERE d.department_id = ? OR LOWER(d.department_name) = ? OR LOWER(d.code) = ?
       LIMIT 1`,
      [numId, clean.toLowerCase(), clean.toLowerCase()]
    );
    return row ? formatDepartment(row) : null;
  }

  static async resolveHeadEmployeeDbId(headIdOrSerial, conn = null) {
    if (!headIdOrSerial) return null;
    const row = await queryOne(
      'SELECT employee_id FROM employees WHERE employee_serial_no = ? OR employee_id = ? LIMIT 1',
      [String(headIdOrSerial), Number.isFinite(Number(headIdOrSerial)) ? Number(headIdOrSerial) : -1],
      conn
    );
    return row ? row.employee_id : null;
  }

  static async create({ name, code, icon, description, headId, status, functions, programmes }) {
    const headDbId = await this.resolveHeadEmployeeDbId(headId);
    const cleanName = String(name).trim();
    const res = await query(
      `INSERT INTO departments (department_name, code, icon, description, functions_json, programmes_json, status, head_employee_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        cleanName,
        code || cleanName.slice(0, 3).toUpperCase(),
        icon || 'Building2',
        description || '',
        JSON.stringify(Array.isArray(functions) ? functions : []),
        JSON.stringify(Array.isArray(programmes) ? programmes : []),
        status || 'Active',
        headDbId,
      ]
    );
    return this.getById(res.insertId);
  }

  static async update(id, data = {}) {
    const existing = await this.getById(id);
    if (!existing) return null;

    const headDbId =
      data.headId !== undefined
        ? await this.resolveHeadEmployeeDbId(data.headId)
        : existing.headEmployeeDbId;

    await query(
      `UPDATE departments
       SET department_name = ?,
           code = ?,
           icon = ?,
           description = ?,
           functions_json = ?,
           programmes_json = ?,
           status = ?,
           head_employee_id = ?
       WHERE department_id = ?`,
      [
        data.name !== undefined ? String(data.name).trim() : existing.name,
        data.code !== undefined ? data.code : existing.code,
        data.icon !== undefined ? data.icon : existing.icon,
        data.description !== undefined ? data.description : existing.description,
        JSON.stringify(data.functions !== undefined ? data.functions : existing.functions),
        JSON.stringify(data.programmes !== undefined ? data.programmes : existing.programmes),
        data.status !== undefined ? data.status : existing.status,
        headDbId,
        existing.dbId,
      ]
    );

    return this.getById(existing.dbId);
  }

  static async delete(id) {
    const existing = await this.getById(id);
    if (!existing) return false;
    await query('DELETE FROM departments WHERE department_id = ?', [existing.dbId]);
    return true;
  }
}
