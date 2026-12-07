import crypto from 'crypto';
import { query, queryOne } from '../../config/db.js';
import { EmployeeModel } from './employee.model.js';
import { NotificationModel } from '../notification/notification.model.js';

function mapRewardCategory(raw) {
  const up = String(raw || '').trim().toUpperCase();
  if (up.includes('INNOV')) return 'INNOVATION';
  if (up.includes('LONG') || up.includes('SERVICE')) return 'LONG_SERVICE';
  if (up.includes('PUNCTUAL')) return 'PUNCTUALITY';
  return 'EXCELLENCE';
}

function mapPenaltyAction(raw) {
  const up = String(raw || '').trim().toUpperCase();
  if (up.includes('TERM')) return 'TERMINATION';
  if (up.includes('SUSP')) return 'SUSPENSION';
  if (up.includes('FINE')) return 'FINE';
  return 'WARNING';
}

function formatRewardRow(r) {
  const d = r.award_date ? String(r.award_date).slice(0, 10) : '';
  return {
    id: r.reward_code || `RW-${r.reward_id}`,
    dbId: r.reward_id,
    employeeId: r.employee_serial_no,
    employeeName: r.employee_name,
    department: r.department_name || '',
    awardTitle: r.award_title,
    title: r.award_title,
    category: r.category_label || r.award_category || 'EXCELLENCE',
    dbCategory: r.award_category,
    dateGranted: d,
    date: d,
    awardDate: d,
    citation: r.reward_description || '',
    description: r.reward_description || '',
    certificateUrl: r.certificate_url || null,
  };
}

function formatDisciplineRow(r) {
  const d = r.incident_date ? String(r.incident_date).slice(0, 10) : '';
  return {
    id: r.record_code || `DIS-${r.record_id}`,
    dbId: r.record_id,
    employeeId: r.employee_serial_no,
    employeeName: r.employee_name,
    department: r.department_name || '',
    offence: r.violation_type,
    violation: r.violation_type,
    penaltyType: r.penalty_label || r.penalty_action,
    sanction: r.penalty_label || r.penalty_action,
    actionDate: d,
    date: d,
    notes: r.description || '',
    description: r.description || '',
    status: r.status || 'Active',
  };
}

export class RewardModel {
  static async getAll() {
    const rows = await query(
      `SELECT rr.*, e.employee_serial_no, e.full_name AS employee_name, d.department_name
       FROM rewards_and_recognitions rr
       INNER JOIN employees e ON e.employee_id = rr.employee_id
       LEFT JOIN departments d ON d.department_id = e.department_id
       ORDER BY rr.award_date DESC, rr.reward_id DESC`
    );
    return rows.map(formatRewardRow);
  }

  static async add(rewardData = {}) {
    const emp = await EmployeeModel.resolveRawByIdentifier(rewardData.employeeId);
    if (!emp) {
      throw Object.assign(new Error(`Employee "${rewardData.employeeId}" not found.`), { statusCode: 404 });
    }
    const title = rewardData.awardTitle || rewardData.title || 'Institutional Award';
    const categoryLabel = rewardData.category || 'Excellence';
    const dateGranted = String(rewardData.dateGranted || rewardData.date || new Date().toISOString().slice(0, 10)).slice(0, 10);
    const citation = rewardData.citation || rewardData.description || '';
    const code = rewardData.id || `RW-${crypto.randomInt(100, 999)}${String(Date.now()).slice(-2)}`;

    const res = await query(
      `INSERT INTO rewards_and_recognitions
        (reward_code, employee_id, award_title, award_category, category_label, reward_description, award_date)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [code, emp.employee_id, title, mapRewardCategory(categoryLabel), categoryLabel, citation, dateGranted]
    );

    await NotificationModel.add({
      title: `Award & Recognition: ${title}`,
      message: `${emp.full_name} was recognized with "${title}" (${categoryLabel}).`,
      type: 'reward',
      category: 'REWARDS',
      audience: 'ALL',
      targetEmployeeId: emp.employee_serial_no,
      link: '/rewards',
    });

    const created = await queryOne(
      `SELECT rr.*, e.employee_serial_no, e.full_name AS employee_name, d.department_name
       FROM rewards_and_recognitions rr
       INNER JOIN employees e ON e.employee_id = rr.employee_id
       LEFT JOIN departments d ON d.department_id = e.department_id
       WHERE rr.reward_id = ?`,
      [res.insertId]
    );
    return formatRewardRow(created);
  }

  static async delete(idOrCode) {
    const clean = String(idOrCode || '').trim();
    const numId = /^\d+$/.test(clean) ? Number(clean) : -1;
    const res = await query(
      'DELETE FROM rewards_and_recognitions WHERE reward_code = ? OR reward_id = ?',
      [clean, numId]
    );
    return res.affectedRows > 0;
  }

  static async getEmployeeRewards(employeeIdOrSerial) {
    const emp = await EmployeeModel.resolveRawByIdentifier(employeeIdOrSerial);
    if (!emp) {
      throw Object.assign(new Error('Employee account not found.'), { statusCode: 404 });
    }
    const rows = await query(
      `SELECT rr.*, e.employee_serial_no, e.full_name AS employee_name, d.department_name
       FROM rewards_and_recognitions rr
       INNER JOIN employees e ON e.employee_id = rr.employee_id
       LEFT JOIN departments d ON d.department_id = e.department_id
       WHERE rr.employee_id = ?
       ORDER BY rr.award_date DESC, rr.reward_id DESC`,
      [emp.employee_id]
    );
    return {
      employeeId: emp.employee_serial_no,
      records: rows.map((r) => ({
        id: r.reward_code || `RW-${r.reward_id}`,
        employeeId: emp.employee_serial_no,
        title: r.award_title,
        category: r.award_category,
        awardDate: String(r.award_date).slice(0, 10),
        description: r.reward_description || '',
      })),
    };
  }
}

export class DisciplineModel {
  static async getAll() {
    const rows = await query(
      `SELECT dr.*, e.employee_serial_no, e.full_name AS employee_name, d.department_name
       FROM disciplinary_records dr
       INNER JOIN employees e ON e.employee_id = dr.employee_id
       LEFT JOIN departments d ON d.department_id = e.department_id
       ORDER BY dr.incident_date DESC, dr.record_id DESC`
    );
    return rows.map(formatDisciplineRow);
  }

  static async add(disData = {}) {
    const emp = await EmployeeModel.resolveRawByIdentifier(disData.employeeId);
    if (!emp) {
      throw Object.assign(new Error(`Employee "${disData.employeeId}" not found.`), { statusCode: 404 });
    }
    const offence = disData.offence || disData.violation || 'Compliance violation';
    const penaltyLabel = disData.penaltyType || disData.sanction || 'Warning';
    const actionDate = String(disData.actionDate || disData.date || new Date().toISOString().slice(0, 10)).slice(0, 10);
    const notes = disData.notes || disData.description || '';
    const code = disData.id || `DIS-${crypto.randomInt(100, 999)}${String(Date.now()).slice(-2)}`;

    const res = await query(
      `INSERT INTO disciplinary_records
        (record_code, employee_id, incident_date, violation_type, penalty_action, penalty_label, description, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [code, emp.employee_id, actionDate, offence, mapPenaltyAction(penaltyLabel), penaltyLabel, notes, disData.status || 'Active']
    );

    await NotificationModel.add({
      title: `Disciplinary Notice: ${penaltyLabel}`,
      message: `${emp.full_name} (${emp.employee_serial_no}) received a ${penaltyLabel}: ${offence}.`,
      type: 'discipline',
      category: 'DISCIPLINE',
      audience: 'ALL',
      targetEmployeeId: emp.employee_serial_no,
      link: '/notifications',
    });

    const created = await queryOne(
      `SELECT dr.*, e.employee_serial_no, e.full_name AS employee_name, d.department_name
       FROM disciplinary_records dr
       INNER JOIN employees e ON e.employee_id = dr.employee_id
       LEFT JOIN departments d ON d.department_id = e.department_id
       WHERE dr.record_id = ?`,
      [res.insertId]
    );
    return formatDisciplineRow(created);
  }

  static async delete(idOrCode) {
    const clean = String(idOrCode || '').trim();
    const numId = /^\d+$/.test(clean) ? Number(clean) : -1;
    const res = await query(
      'DELETE FROM disciplinary_records WHERE record_code = ? OR record_id = ?',
      [clean, numId]
    );
    return res.affectedRows > 0;
  }
}
