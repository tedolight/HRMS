import { getPool } from '../../config/db.js';

const gradeColumns = 'id, name, salary, numeric_id';

function toGrade(row) {
  return { id: row.numeric_id ? Number(row.id) : row.id, name: row.name, salary: Number(row.salary) };
}

async function findJobGrade(id) {
  const [[row]] = await getPool().execute(`SELECT ${gradeColumns} FROM job_grades WHERE id = ?`, [String(id)]);
  return row ? toGrade(row) : null;
}

export async function listJobGrades(connection = getPool()) {
  const [rows] = await connection.query(`SELECT ${gradeColumns} FROM job_grades ORDER BY display_order`);
  return rows.map(toGrade);
}

export async function addJobGrade({ name, salary }) {
  for (let id = Date.now(); ; id += 1) {
    try {
      await getPool().execute(
        'INSERT INTO job_grades (id, name, salary, numeric_id) VALUES (?, ?, ?, 1)',
        [String(id), name, salary],
      );
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') continue;
      throw error;
    }
    return findJobGrade(id);
  }
}

export async function updateJobGrade(id, { name, salary }) {
  await getPool().execute(
    'UPDATE job_grades SET name = COALESCE(?, name), salary = COALESCE(?, salary) WHERE id = ?',
    [name ?? null, salary ?? null, String(id)],
  );
  return findJobGrade(id);
}

export async function deleteJobGrade(id) {
  const [result] = await getPool().execute('DELETE FROM job_grades WHERE id = ?', [String(id)]);
  return result.affectedRows > 0;
}
