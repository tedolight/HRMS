import { generateApplicationRef } from '../../utils/generateReference.js';
import { saveBase64ResumeToDisk } from '../../utils/fileHelper.js';
import { JobPostingModel } from '../../models/recruitment/jobPosting.model.js';
import { ApplicationModel } from '../../models/recruitment/application.model.js';
import { NotificationModel } from '../../models/notification/notification.model.js';

export class ApplicationService {
  static async submitApplication(payload) {
    const {
      jobId,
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
      userId = null,
    } = payload;

    const vacancy = await JobPostingModel.getById(jobId);
    if (!vacancy) {
      throw Object.assign(new Error(`Vacancy "${jobId}" was not found or is no longer available.`), {
        statusCode: 404,
      });
    }
    if (vacancy.status !== 'OPEN') {
      throw Object.assign(new Error('Applications for this vacancy are currently closed.'), {
        statusCode: 400,
      });
    }

    const normalizedEmail = String(email || '').trim().toLowerCase();
    const normalizedNationalId = String(nationalId || '').trim();
    const isDuplicate = await ApplicationModel.findDuplicate(
      vacancy.dbId,
      normalizedEmail,
      normalizedNationalId
    );
    if (isDuplicate) {
      throw Object.assign(new Error('You have already submitted an application for this vacancy.'), {
        statusCode: 409,
      });
    }

    const referenceId = generateApplicationRef();
    const persistedCvUrl = cvUrl ? saveBase64ResumeToDisk(referenceId, cvUrl, resume) : '';

    const created = await ApplicationModel.create({
      id: referenceId,
      jobDbId: vacancy.dbId,
      userId,
      fullName: String(fullName).trim(),
      nationalId: normalizedNationalId,
      email: normalizedEmail,
      phone: String(phone).trim(),
      education,
      coverNote: String(coverNote || '').trim(),
      resume: String(resume || '').trim(),
      cvUrl: persistedCvUrl,
      resumeSize: Number(resumeSize) || 0,
      resumeType: String(resumeType || '').trim(),
    });

    await NotificationModel.add({
      title: 'New Job Application Received',
      message: `${created.fullName} applied for ${vacancy.title}.`,
      type: 'RECRUITMENT_UPDATE',
      category: 'RECRUITMENT',
      audience: 'ADMIN',
      entityType: 'job_application',
      entityId: created.dbId,
      link: '/recruitment/applicants',
    });

    return {
      referenceNumber: created.id,
      fullName: created.fullName,
      jobTitle: created.jobTitle,
      appliedAt: created.appliedAt,
      status: created.status,
    };
  }

  static async trackApplication(refOrNationalId) {
    if (!refOrNationalId) {
      throw new Error('Please provide an application reference code or National ID number.');
    }

    const application = await ApplicationModel.findByRefOrNationalId(refOrNationalId);
    if (!application) return null;

    const stage = application.stage ?? 0;
    return {
      referenceNumber: application.id,
      fullName: application.fullName,
      nationalId: application.nationalId,
      jobTitle: application.jobTitle,
      department: application.department,
      appliedAt: application.appliedAt,
      status: application.status,
      stage,
      scheduledDate: application.scheduledDate || 'Pending initial HR review',
      stages: [
        { title: 'Application Logged', desc: 'Registry stamp', completed: true },
        { title: 'Document Verification', desc: 'Civil service criteria', completed: stage >= 1 },
        { title: 'Competency Exam', desc: 'Written assessment', completed: stage >= 2 },
        { title: 'Department Interview', desc: 'Panel evaluation', completed: stage >= 3 },
        { title: 'Final Placement', desc: 'Offer & onboarding', completed: stage >= 4 },
      ],
    };
  }

  static async getAllApplications() {
    return ApplicationModel.getAll();
  }
}
