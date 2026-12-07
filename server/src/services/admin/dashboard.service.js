import { EmployeeModel } from '../../models/employee/employee.model.js';
import { DepartmentModel } from '../../models/department/department.model.js';
import { JobPostingModel } from '../../models/recruitment/jobPosting.model.js';
import { ApplicationModel } from '../../models/recruitment/application.model.js';
import { LeaveModel } from '../../models/leave/leave.model.js';
import { PayrollModel } from '../../models/payroll/payroll.model.js';
import { AttendanceModel } from '../../models/attendance/attendance.model.js';
import { NewsModel } from '../../models/public/news.model.js';
import { DocumentModel } from '../../models/public/document.model.js';
import { PublicServiceModel } from '../../models/public/publicService.model.js';

export class AdminDashboardService {
  static async getSummary() {
    const [
      employees,
      departments,
      openJobs,
      applications,
      pendingLeaves,
      payrollRuns,
      attendanceToday,
      news,
    ] = await Promise.all([
      EmployeeModel.getAll(),
      DepartmentModel.getAll(),
      JobPostingModel.getAll({ status: 'OPEN' }),
      ApplicationModel.getAll(),
      LeaveModel.getAll('PENDING'),
      PayrollModel.getRuns(),
      AttendanceModel.getOverview(),
      NewsModel.getAll(),
    ]);

    const latestPayroll = payrollRuns[0] || null;
    return {
      totalEmployees: employees.length,
      activeDepartments: departments.length,
      openPositions: openJobs.length,
      totalApplications: applications.length,
      pendingLeaves: pendingLeaves.length,
      monthlyPayroll: latestPayroll ? latestPayroll.totalGross : 0,
      presentToday: attendanceToday.present,
      attendanceRate: attendanceToday.attendanceRate,
      recentApplications: applications.slice(0, 5),
      recentAnnouncements: news.slice(0, 3),
      departmentSummary: departments.map((d) => ({
        id: d.id,
        name: d.name,
        code: d.code,
        employeeCount: d.employeeCount,
      })),
    };
  }

  static async getClientOverview() {
    const [openJobs, departments, services, documents, news] = await Promise.all([
      JobPostingModel.getAll({ status: 'OPEN' }),
      DepartmentModel.getAll(),
      PublicServiceModel.getAll(),
      DocumentModel.getAll(),
      NewsModel.getAll(),
    ]);

    return {
      openVacancies: openJobs.length,
      departments: departments.length,
      services: services.length,
      documents: documents.length,
      coverageArea: '24 Woredas',
      latestUpdate: news[0]?.title || 'All public services operational',
    };
  }
}
