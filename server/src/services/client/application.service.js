import { dataStore } from '../../database/dataStore.js';
import { generateApplicationRef } from '../../utils/generateReference.js';

export class ApplicationService {
  static async submitApplication(payload) {
    const {
      jobId,
      jobTitle,
      fullName,
      nationalId,
      email,
      phone,
      education = 'BSc / BA Degree',
      coverNote = '',
      resume = '',
      cvUrl = '',
      resumeSize = 0,
      resumeType = '',
    } = payload;

    // Prevent duplicate applications for the same vacancy by email or nationalId
    const existingApps = dataStore.getAllApplications() || [];
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const normalizedNationalId = String(nationalId || '').trim();
    const duplicate = existingApps.find(
      (app) =>
        String(app.jobId) === String(jobId) &&
        ((normalizedEmail && String(app.email || '').trim().toLowerCase() === normalizedEmail) ||
          (normalizedNationalId && String(app.nationalId || '').trim() === normalizedNationalId))
    );
    if (duplicate) {
      const err = new Error('You have already submitted an application for this vacancy.');
      err.statusCode = 409;
      throw err;
    }

    // Verify vacancy exists
    const vacancy = dataStore.getVacancyById(jobId);
    const resolvedJobTitle = jobTitle || (vacancy ? vacancy.title : 'Civil Service Role');
    const resolvedDept = vacancy ? vacancy.department : 'Science & Technology Department';

    const referenceId = generateApplicationRef();
    const appliedAt = new Date().toISOString();

    const applicationRecord = {
      id: referenceId,
      jobId,
      jobTitle: resolvedJobTitle,
      department: resolvedDept,
      fullName: fullName.trim(),
      nationalId: nationalId.trim(),
      email: email.trim(),
      phone: phone.trim(),
      education,
      coverNote: coverNote.trim(),
      resume,
      cvUrl,
      resumeSize,
      resumeType,
      appliedAt,
      status: 'Application Received / Under Review',
      stage: 0,
      scheduledDate: 'Pending credentials verification',
    };

    dataStore.addApplication(applicationRecord);

    return {
      referenceNumber: referenceId,
      fullName: applicationRecord.fullName,
      jobTitle: applicationRecord.jobTitle,
      appliedAt: applicationRecord.appliedAt,
      status: applicationRecord.status,
    };
  }

  static trackApplication(refOrNationalId) {
    if (!refOrNationalId) {
      throw new Error('Please provide an application reference code or National ID number.');
    }

    const application = dataStore.findApplication(refOrNationalId);
    if (!application) {
      return null;
    }

    return {
      referenceNumber: application.id,
      fullName: application.fullName,
      nationalId: application.nationalId,
      jobTitle: application.jobTitle,
      department: application.department,
      appliedAt: application.appliedAt,
      status: application.status,
      stage: application.stage ?? 0,
      scheduledDate: application.scheduledDate || 'Pending initial HR review',
      stages: [
        { title: 'Application Logged', desc: 'Registry stamp', completed: true },
        { title: 'Document Verification', desc: 'Civil service criteria', completed: application.stage >= 1 },
        { title: 'Competency Exam', desc: 'Written assessment', completed: application.stage >= 2 },
        { title: 'Department Interview', desc: 'Panel evaluation', completed: application.stage >= 3 },
        { title: 'Final Placement', desc: 'Offer & onboarding', completed: application.stage >= 4 },
      ],
    };
  }

  static getAllApplications() {
    return dataStore.getAllApplications();
  }
}

