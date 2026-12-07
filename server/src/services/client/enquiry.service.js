import { generateEnquiryTicket } from '../../utils/generateReference.js';
import { DepartmentModel } from '../../models/department/department.model.js';
import { EmployeeModel } from '../../models/employee/employee.model.js';
import { EnquiryModel } from '../../models/public/enquiry.model.js';
import { NotificationModel } from '../../models/notification/notification.model.js';

export class EnquiryService {
  static async submitEnquiry(payload) {
    const { fullName, email, phone, subject, department, departmentId, message, userId = null } = payload;
    const ticketId = generateEnquiryTicket();

    let matchedDept = null;
    if (departmentId) {
      matchedDept = await DepartmentModel.getById(departmentId);
    }
    if (!matchedDept && department) {
      matchedDept = await DepartmentModel.getById(department);
    }

    const targetDeptName = matchedDept?.name || department || 'General Public Enquiry';
    let headEmployee = null;

    if (matchedDept?.headId) {
      headEmployee = await EmployeeModel.getById(matchedDept.headId);
    }
    if (!headEmployee && matchedDept?.name) {
      const deptEmployees = await EmployeeModel.getAll({ department: matchedDept.name });
      headEmployee =
        deptEmployees.find(
          (e) => e.role === 'DEPARTMENT_HEAD' || e.portalRole === 'Head of Department'
        ) || null;
    }

    const enquiry = await EnquiryModel.create({
      ticketId,
      userId,
      fullName: String(fullName).trim(),
      email: String(email).trim().toLowerCase(),
      phone: phone ? String(phone).trim() : '',
      department: targetDeptName,
      targetHeadEmployeeDbId: headEmployee ? headEmployee.dbId : null,
      subject: String(subject || 'Official Citizen Enquiry').trim(),
      message: String(message).trim(),
    });

    await NotificationModel.add({
      title: `New Enquiry (${targetDeptName}): ${enquiry.subject}`,
      message: `From ${enquiry.fullName} (${enquiry.email}${enquiry.phone ? `, ${enquiry.phone}` : ''}) — "${enquiry.message}" [Ticket: ${ticketId}]`,
      type: 'enquiry',
      category: 'ENQUIRY',
      audience: headEmployee ? 'DEPARTMENT_HEAD' : 'ALL',
      targetEmployeeId: headEmployee ? headEmployee.id : undefined,
      department: targetDeptName,
      ticketId,
      entityType: 'enquiry',
      entityId: enquiry.dbId,
      link: '/head/notifications',
    });

    return {
      ticketId: enquiry.ticketId,
      fullName: enquiry.fullName,
      subject: enquiry.subject,
      department: enquiry.department,
      targetHeadId: enquiry.targetHeadId,
      targetHeadName: enquiry.targetHeadName,
      createdAt: enquiry.createdAt,
      status: enquiry.status,
    };
  }

  static async getEnquiryStatus(ticketId) {
    if (!ticketId) {
      throw new Error('Please provide an enquiry ticket reference.');
    }
    return EnquiryModel.getByTicket(ticketId);
  }
}
