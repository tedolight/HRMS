import { EmployeeModel } from '../../models/employee/employee.model.js';
import { DepartmentModel } from '../../models/department/department.model.js';
import { AttendanceModel } from '../../models/attendance/attendance.model.js';
import { LeaveModel } from '../../models/leave/leave.model.js';
import { NewsModel } from '../../models/public/news.model.js';
import { JobGradeModel } from '../../models/employee/grade.model.js';
import { SettingsModel } from '../../models/attendance/attendanceSetting.model.js';

export class EmployeeSelfService {
  static async getDashboard(employeeIdOrSerial) {
    const emp = await EmployeeModel.getById(employeeIdOrSerial);
    if (!emp) {
      throw Object.assign(new Error('Employee account not found.'), { statusCode: 404 });
    }
    const user = EmployeeModel.toEmployeeUser(emp);
    const [attendance, leaveData, announcementsRaw] = await Promise.all([
      AttendanceModel.getEmployeeAttendance(emp.serialNumber),
      LeaveModel.getEmployeeLeave(emp.serialNumber),
      NewsModel.getAll(),
    ]);

    const announcements = announcementsRaw.slice(0, 10).map((n) => ({
      id: String(n.id),
      title: n.title,
      content: Array.isArray(n.content) ? n.content.join('\n\n') : n.excerpt || '',
      createdAt: n.createdAt || (n.date ? `${n.date}T08:00:00.000Z` : new Date().toISOString()),
    }));

    return {
      user,
      attendance,
      leaveBalance: leaveData.balance ? leaveData.balance.remaining : 0,
      announcements,
    };
  }

  static async getDepartmentContext(headEmployeeIdOrSerial) {
    const head = await EmployeeModel.getById(headEmployeeIdOrSerial);
    const allDepts = await DepartmentModel.getAll();
    const deptByHead = allDepts.find(
      (d) =>
        (head && String(d.headId).toUpperCase() === String(head.serialNumber).toUpperCase()) ||
        (head && Number(d.headEmployeeDbId) === Number(head.dbId))
    );
    const deptObj =
      deptByHead ||
      (head?.department && allDepts.find((d) => d.name.toLowerCase() === head.department.toLowerCase())) ||
      allDepts[0];

    if (!deptObj) {
      throw Object.assign(new Error('Department not found.'), { statusCode: 404 });
    }

    const teamMembers = await EmployeeModel.getAll({ department: deptObj.name });
    const team = teamMembers.map((e) => {
      const mapped = EmployeeModel.toEmployeeUser(e);
      return {
        id: mapped.id,
        fullName: mapped.fullName,
        serialNumber: mapped.serialNumber,
        email: e.email || '',
        role: mapped.role,
        employmentStatus: mapped.employmentStatus,
        grade: mapped.grade,
      };
    });

    const [deptLogs, schedule] = await Promise.all([
      AttendanceModel.getLogs({ department: deptObj.name, limit: 200 }),
      SettingsModel.getAttendanceSettings(),
    ]);
    const records = deptLogs.map((a) => ({
      id: a.id,
      employeeId: a.employeeId,
      date: a.date,
      checkIn: a.checkIn,
      checkOut: a.checkOut,
      checkInVerification: a.checkInVerification,
      checkOutVerification: a.checkOutVerification,
      lateMinutes: a.lateMinutes || 0,
      status: a.status,
    }));

    return {
      department: { id: String(deptObj.id), name: deptObj.name },
      timeZone: 'Africa/Addis_Ababa',
      schedule,
      employees: team,
      records,
    };
  }

  static async recordDepartmentAttendance(headEmployeeIdOrSerial, payload = {}) {
    const ctx = await this.getDepartmentContext(headEmployeeIdOrSerial);
    const targetEmp = ctx.employees.find(
      (e) =>
        String(e.id).toUpperCase() === String(payload.employeeId || '').toUpperCase() ||
        String(e.serialNumber).toUpperCase() === String(payload.employeeId || '').toUpperCase()
    );
    if (!targetEmp) {
      throw Object.assign(
        new Error('You can only record daily attendance for employees in your own department.'),
        { statusCode: 403 }
      );
    }
    if (
      String(targetEmp.id).toUpperCase() === String(headEmployeeIdOrSerial || '').toUpperCase() ||
      targetEmp.role === 'DEPARTMENT_HEAD'
    ) {
      throw Object.assign(
        new Error('Department Head attendance is managed by HR Management (Admin).'),
        { statusCode: 403 }
      );
    }

    const record = await AttendanceModel.recordAdminAttendance({
      employeeId: targetEmp.serialNumber,
      date: payload.date || new Date().toISOString().slice(0, 10),
      status: payload.status || 'PRESENT',
      checkIn: payload.checkIn || null,
      checkOut: payload.checkOut || null,
      checkInIp: payload.checkInIp || '127.0.0.1',
      checkInVerification: payload.checkInVerification || 'VERIFIED',
      lateMinutes: payload.lateMinutes,
    });
    return { department: ctx.department, record };
  }

  static async getDepartmentEmployeeOptions(headEmployeeIdOrSerial) {
    const [ctx, grades] = await Promise.all([
      this.getDepartmentContext(headEmployeeIdOrSerial),
      JobGradeModel.getAll(),
    ]);
    return {
      department: ctx.department,
      canCreateEmployee: grades.length > 0,
      grades: grades.map((g) => ({
        id: String(g.id),
        name: g.name,
        salary: Number(g.salary || 0),
      })),
    };
  }

  static async createDepartmentEmployee(headEmployeeIdOrSerial, payload) {
    const ctx = await this.getDepartmentContext(headEmployeeIdOrSerial);
    const grades = await JobGradeModel.getAll();
    const selectedGrade = grades.find(
      (g) => String(g.id) === String(payload.gradeId) || g.name === payload.grade
    );
    const created = await EmployeeModel.create({
      id: payload.serialNumber || payload.id,
      name: payload.fullName,
      email: payload.email,
      phone: payload.phone || '',
      gender: payload.gender || 'Male',
      qualification: payload.qualification || '',
      department: ctx.department.name,
      departmentId: ctx.department.id,
      grade: selectedGrade?.name || payload.grade || 'Grade II',
      basicSalary: selectedGrade ? Number(selectedGrade.salary) : 11200,
      employmentType: payload.employmentType || 'Permanent',
      portalRole: 'Employee',
      status: 'Active',
      password: payload.temporaryPassword || 'HrmsEmp2026',
      mustChangePassword: true,
    });
    return EmployeeModel.toEmployeeUser(created);
  }
}
