import { query, queryOne } from '../../config/db.js';

export class LeaveBalanceModel {
  static async getForEmployee(empDbId, conn = null) {
    await query(
      'INSERT IGNORE INTO leave_balances (employee_id, total_accrued_days, used_days) VALUES (?, 30, 0)',
      [empDbId],
      conn
    );
    return queryOne('SELECT * FROM leave_balances WHERE employee_id = ?', [empDbId], conn);
  }

  static async adjustUsedDays(empDbId, deltaDays, conn = null) {
    const row = await this.getForEmployee(empDbId, conn);
    const nextUsed = Math.max(0, Number(row.used_days || 0) + Number(deltaDays || 0));
    const maxAllowedAccrued = 90 + nextUsed;
    const nextAccrued = Math.min(maxAllowedAccrued, Math.max(Number(row.total_accrued_days || 30), nextUsed));
    await query(
      'UPDATE leave_balances SET total_accrued_days = ?, used_days = ? WHERE employee_id = ?',
      [nextAccrued, nextUsed, empDbId],
      conn
    );
    return queryOne('SELECT * FROM leave_balances WHERE employee_id = ?', [empDbId], conn);
  }
}
