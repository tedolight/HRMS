import { randomBytes } from "node:crypto";
import { dataStore } from "../../models/dataStore.js";
import { generateEnquiryTicket } from "../../utils/generateReference.js";

export class EnquiryService {
  static submitEnquiry(payload) {
    return dataStore.change(() => {
      const {
        fullName,
        email,
        phone,
        subject,
        department: departmentName,
        message,
      } = payload || {};
      if (
        typeof fullName !== "string" || !fullName.trim() ||
        typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
        typeof subject !== "string" || !subject.trim() ||
        typeof message !== "string" || !message.trim()
      ) {
        throw Object.assign(
          new Error("Full name, valid email, subject, and message are required."),
          { status: 400 },
        );
      }
      const requestedId = String(payload.departmentId ?? "").trim();
      const department = requestedId
        ? dataStore.getDepartmentById(requestedId)
        : dataStore.getDepartmentByName(departmentName);
      if (requestedId && !department) {
        throw Object.assign(
          new Error(
            "The selected department is no longer available. Reload the page and choose a department.",
          ),
          { status: 400 },
        );
      }

      const head = department && dataStore.getDepartmentHead(department);
      let ticketId = generateEnquiryTicket();
      while (dataStore.getEnquiryByTicket(ticketId)) {
        ticketId = "ENQ-" + randomBytes(8).toString("hex").toUpperCase();
      }
      const enquiry = {
        ticketId,
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone ? phone.trim() : "",
        subject: subject.trim(),
        department: department?.name || "General Public Enquiry",
        departmentId: department ? String(department.id) : null,
        targetHeadId: head ? String(head.id) : null,
        targetHeadName: head?.name || null,
        message: message.trim(),
        createdAt: new Date().toISOString(),
        status: "Received / Queued for Response",
      };

      dataStore.addEnquiry(enquiry, {
        id: `NOTIF-${ticketId}`,
        title: `New Enquiry (${enquiry.department})`,
        message: head
          ? enquiry.subject
          : `${enquiry.subject}\nFrom ${enquiry.fullName} (${enquiry.email}${enquiry.phone ? `, ${enquiry.phone}` : ""})\n${enquiry.message} [Ticket: ${ticketId}]`,
        type: "enquiry",
        category: "ENQUIRY",
        audience: head ? "DEPARTMENT_HEAD" : "ADMIN",
        targetEmployeeId: enquiry.targetHeadId,
        department: enquiry.department,
        departmentId: enquiry.departmentId,
        ticketId,
        link: head ? `/team-leader/enquiries?ticket=${ticketId}` : "",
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
    });
  }

  static getEnquiryStatus(ticketId) {
    if (!ticketId) {
      throw new Error("Please provide an enquiry ticket reference.");
    }
    const enquiry = dataStore.getEnquiryByTicket(ticketId);
    if (!enquiry) {
      return null;
    }
    return {
      ticketId: enquiry.ticketId,
      department: enquiry.department,
      createdAt: enquiry.createdAt,
      status: enquiry.status,
    };
  }
}
