import { dataStore } from '../../models/dataStore.js';
import { generateApplicationRef } from '../../utils/generateReference.js';
import { applicationProgress, applicationStages } from '../../utils/applicationProgress.js';

export class ApplicationService {
  static async submitApplication(payload, account) {
    return dataStore.change(() => {
      const {
        jobId,
        jobTitle,
        fullName,
        nationalId,
        phone,
        education = 'BSc / BA Degree',
        coverNote = '',
        resume = '',
        cvUrl = '',
        resumeSize = 0,
        resumeType = '',
      } = payload || {};

      if (!jobId || typeof fullName !== 'string' || !fullName.trim() || typeof nationalId !== 'string' || !nationalId.trim() || typeof phone !== 'string' || !phone.trim()) {
        const err = new Error('Job ID, full name, national ID, and phone number are required.');
        err.statusCode = 400;
        throw err;
      }

      // Prevent duplicate applications for the same vacancy by email or nationalId
      const existingApps = dataStore.getAllApplications() || [];
      const normalizedEmail = account.email.trim().toLowerCase();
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

      let referenceId;
      do {
        referenceId = generateApplicationRef();
      } while (dataStore.getApplicationById(referenceId));
      const appliedAt = new Date().toISOString();

      const applicationRecord = {
        id: referenceId,
        jobId,
        jobTitle: resolvedJobTitle,
        department: resolvedDept,
        fullName: fullName.trim(),
        nationalId: nationalId.trim(),
        email: account.email.trim(),
        applicantAccountId: String(account.id),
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
    });
  }

  static trackApplication(refOrNationalId) {
    if (!refOrNationalId) {
      throw new Error('Please provide an application reference code or National ID number.');
    }

    const application = dataStore.findApplication(refOrNationalId);
    if (!application) {
      return null;
    }

    const progress = applicationProgress(application);
    return {
      referenceNumber: application.id,
      fullName: application.fullName,
      nationalId: application.nationalId,
      jobTitle: application.jobTitle,
      department: application.department,
      appliedAt: application.appliedAt || application.appliedDate,
      status: progress.label,
      stage: progress.index,
      stageKey: progress.key,
      scheduledDate: application.scheduledDate || 'Pending initial HR review',
      stages: applicationStages.map(({ key, label, shortLabel, description }, index) => ({
        key,
        title: label,
        shortLabel,
        desc: description,
        completed: index <= progress.index,
        current: key === progress.key,
      })),
    };
  }

  static getAllApplications() {
    return dataStore.getAllApplications();
  }
}

