import { dataStore } from '../../database/dataStore.js';
import { generateEnquiryTicket } from '../../utils/generateReference.js';

export class EnquiryService {
  static submitEnquiry(payload) {
    const { fullName, email, phone, subject, department, message } = payload;
    const ticketId = generateEnquiryTicket();
    const createdAt = new Date().toISOString();
    const targetDeptName = department || 'General Public Enquiry';

    // Resolve the Department Head for the selected directorate/department
    const depts = dataStore.data.departments || [];
    const employees = dataStore.data.employees || [];
    const matchedDept = depts.find(
      (d) => String(d.name || '').trim().toLowerCase() === String(targetDeptName).trim().toLowerCase()
    );
    const headEmployee =
      (matchedDept?.headId &&
        employees.find((e) => String(e.id) === String(matchedDept.headId))) ||
      employees.find(
        (e) =>
          String(e.department || '').trim().toLowerCase() === String(targetDeptName).trim().toLowerCase() &&
          (e.role === 'DEPARTMENT_HEAD' || e.portalRole === 'Head of Department')
      ) ||
      null;

    const enquiry = {
      ticketId,
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone ? phone.trim() : '',
      subject: subject.trim(),
      department: targetDeptName,
      targetHeadId: headEmployee ? String(headEmployee.id) : null,
      targetHeadName: headEmployee ? headEmployee.name : null,
      message: message.trim(),
      createdAt,
      status: 'Received / Queued for Response',
    };

    dataStore.addEnquiry(enquiry);

    dataStore.addNotification({
      title: `New Enquiry (${targetDeptName}): ${enquiry.subject}`,
      message: `From ${enquiry.fullName} (${enquiry.email}${enquiry.phone ? `, ${enquiry.phone}` : ''}) — "${enquiry.message}" [Ticket: ${ticketId}]`,
      type: 'enquiry',
      category: 'ENQUIRY',
      audience: headEmployee ? 'DEPARTMENT_HEAD' : 'ALL',
      targetEmployeeId: headEmployee ? String(headEmployee.id) : undefined,
      department: targetDeptName,
      ticketId,
      link: '/head/notifications',
    });

    return {
      ticketId,
      fullName: enquiry.fullName,
      subject: enquiry.subject,
      department: enquiry.department,
      targetHeadId: enquiry.targetHeadId,
      targetHeadName: enquiry.targetHeadName,
      createdAt: enquiry.createdAt,
      status: enquiry.status,
    };
  }

  static getEnquiryStatus(ticketId) {
    if (!ticketId) {
      throw new Error('Please provide an enquiry ticket reference.');
    }
    const enquiry = dataStore.getEnquiryByTicket(ticketId);
    if (!enquiry) {
      return null;
    }
    return enquiry;
  }
}

