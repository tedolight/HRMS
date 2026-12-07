import crypto from 'crypto';
import { query, queryOne, withTransaction } from '../../config/db.js';
import { EmployeeModel } from '../employee/employee.model.js';
import { NotificationModel } from '../notification/notification.model.js';

function mapMilestoneType(raw) {
  const up = String(raw || '').trim().toUpperCase();
  if (up.includes('STEP')) return 'STEP_INCREMENT';
  if (up.includes('GRADE')) return 'GRADE_CHANGE';
  if (up.includes('AWARD') || up.includes('ACHIEV')) return 'AWARD_MILESTONE';
  return 'PROMOTION';
}

function formatCareerRow(r) {
  const effDate = r.effective_date ? String(r.effective_date).slice(0, 10) : '';
  return {
    id: r.milestone_code || `CAR-${r.milestone_id}`,
    dbId: r.milestone_id,
    employeeId: r.employee_serial_no,
    employeeName: r.employee_name,
    milestoneType: r.milestone_type,
    eventType: r.milestone_type,
    previousGrade: r.previous_grade_label || r.prev_grade_name || '',
    previousGradeName: r.previous_grade_label || r.prev_grade_name || '',
    newGrade: r.new_grade_label || r.new_grade_name || '',
    newGradeName: r.new_grade_label || r.new_grade_name || '',
    previousSalary: Number(r.previous_salary ?? r.prev_grade_salary ?? 0),
    newSalary: Number(r.new_salary ?? r.new_grade_salary ?? 0),
    effectiveDate: effDate,
    description: r.description || '',
    status: r.status || 'APPLIED',
    approvedBy: r.approved_by_name || 'Executive Committee',
    reviewReason: '',
  };
}

export class CareerMilestoneModel {
  static async getAll(employeeIdOrSerial = null) {
    const conditions = [];
    const params = [];
    if (employeeIdOrSerial) {
      const emp = await EmployeeModel.resolveRawByIdentifier(employeeIdOrSerial);
      if (!emp) return [];
      conditions.push('cm.employee_id = ?');
      params.push(emp.employee_id);
    }
    const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = await query(
      `SELECT cm.*,
              e.employee_serial_no,
              e.full_name AS employee_name,
              pg.grade_name AS prev_grade_name,
              pg.base_salary AS prev_grade_salary,
              ng.grade_name AS new_grade_name,
              ng.base_salary AS new_grade_salary
       FROM career_milestones cm
       INNER JOIN employees e ON e.employee_id = cm.employee_id
       LEFT JOIN job_grades pg ON pg.grade_id = cm.previous_grade_id
       LEFT JOIN job_grades ng ON ng.grade_id = cm.new_grade_id
       ${whereSql}
       ORDER BY cm.effective_date DESC, cm.milestone_id DESC`,
      params
    );
    return rows.map(formatCareerRow);
  }

  static async promoteEmployee(payload = {}) {
    const emp = await EmployeeModel.resolveRawByIdentifier(payload.employeeId);
    if (!emp) return null;

    const status = payload.status || 'APPLIED';
    const effDate = String(payload.effectiveDate || new Date().toISOString().slice(0, 10)).slice(0, 10);
    const prevSalary = Number(payload.previousSalary ?? emp.base_salary ?? 11200);
    const nextSalary = Number(payload.newSalary ?? prevSalary);
    const prevGradeLabel = payload.previousGrade || emp.grade_name || '';
    const newGradeLabel = payload.newGrade || '';

    const rec = await withTransaction(async (conn) => {
      const newGradeId = await EmployeeModel.resolveGradeId(newGradeLabel, nextSalary, conn);
      if (status !== 'SCHEDULED') {
        await query('UPDATE employees SET grade_id = ? WHERE employee_id = ?', [newGradeId, emp.employee_id], conn);
      }

      const code = `CAR-${crypto.randomInt(100, 999)}${String(Date.now()).slice(-2)}`;
      const res = await query(
        `INSERT INTO career_milestones
          (milestone_code, employee_id, milestone_type, previous_grade_id, new_grade_id, previous_grade_label, new_grade_label, previous_salary, new_salary, description, effective_date, status, approved_by_name)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          code,
          emp.employee_id,
          mapMilestoneType(payload.milestoneType || payload.eventType),
          emp.grade_id,
          newGradeId,
          prevGradeLabel,
          newGradeLabel,
          prevSalary,
          nextSalary,
          payload.description || `Promoted to ${newGradeLabel}`,
          effDate,
          status,
          payload.approvedBy || 'Executive Committee',
        ],
        conn
      );

      await NotificationModel.add(
        {
          title: `Career Milestone: ${payload.milestoneType || 'Promotion'}`,
          message: `${emp.full_name} scheduled for ${newGradeLabel || 'new grade'} effective ${effDate}.`,
          type: 'career',
          category: 'CAREER',
          audience: 'ALL',
          entityType: 'career_milestone',
          entityId: res.insertId,
          link: '/milestones',
        },
        conn
      );

      const inserted = await queryOne(
        `SELECT cm.*,
                e.employee_serial_no,
                e.full_name AS employee_name,
                pg.grade_name AS prev_grade_name,
                pg.base_salary AS prev_grade_salary,
                ng.grade_name AS new_grade_name,
                ng.base_salary AS new_grade_salary
         FROM career_milestones cm
         INNER JOIN employees e ON e.employee_id = cm.employee_id
         LEFT JOIN job_grades pg ON pg.grade_id = cm.previous_grade_id
         LEFT JOIN job_grades ng ON ng.grade_id = cm.new_grade_id
         WHERE cm.milestone_id = ?`,
        [res.insertId],
        conn
      );
      return formatCareerRow(inserted);
    });

    const updatedEmp = await EmployeeModel.getById(emp.employee_serial_no);
    return { employee: updatedEmp, careerRecord: rec };
  }

  static async getEmployeeCareer(employeeIdOrSerial) {
    const emp = await EmployeeModel.resolveRawByIdentifier(employeeIdOrSerial);
    if (!emp) {
      throw Object.assign(new Error('Employee account not found.'), { statusCode: 404 });
    }
    const records = await this.getAll(emp.employee_serial_no);
    return {
      employeeId: emp.employee_serial_no,
      today: new Date().toISOString().slice(0, 10),
      timeZone: 'Africa/Addis_Ababa',
      records,
    };
  }
}
