import { JobPostingModel } from '../../models/recruitment/jobPosting.model.js';
import { ApplicationModel } from '../../models/recruitment/application.model.js';
import { NotificationModel } from '../../models/notification/notification.model.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

export const getAdminJobs = async (req, res) => {
  try {
    const { status, department } = req.query;
    const jobs = await JobPostingModel.getAll({ department, status: status || 'ALL' });
    return sendSuccess(res, { count: jobs.length, jobs }, 'Recruitment job postings retrieved.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to load job postings.', 500);
  }
};

export const createOrUpdateJob = async (req, res) => {
  try {
    const { title } = req.body || {};
    if (!title && !req.body?.id) {
      return sendError(res, 'Job title is mandatory.', 400);
    }
    const isCreate = !req.body?.id;
    const job = await JobPostingModel.save(req.body);
    if (isCreate) {
      await NotificationModel.add({
        title: `New Vacancy: ${job.title}`,
        message: `${job.title} (${job.department}) is now open for applications until ${job.deadline}.`,
        type: 'RECRUITMENT_UPDATE',
        category: 'RECRUITMENT',
        audience: 'ALL',
        link: '/careers',
      });
    }
    return sendSuccess(res, job, 'Job vacancy saved and published to client portal.', 201);
  } catch (err) {
    return sendError(res, err.message || 'Unable to save job posting.', err.statusCode || 400);
  }
};

export const toggleJobStatus = async (req, res) => {
  try {
    const job = await JobPostingModel.toggleStatus(req.params.id);
    if (!job) {
      return sendError(res, `Job "${req.params.id}" not found.`, 404);
    }
    return sendSuccess(res, job, `Job status toggled to ${job.status}.`);
  } catch (err) {
    return sendError(res, err.message || 'Unable to toggle job status.', 500);
  }
};

export const deleteJob = async (req, res) => {
  try {
    const deleted = await JobPostingModel.delete(req.params.id);
    if (!deleted) {
      return sendError(res, `Job "${req.params.id}" not found.`, 404);
    }
    return sendSuccess(res, null, 'Job vacancy removed.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to delete job vacancy.', 500);
  }
};

export const getAdminApplications = async (req, res) => {
  try {
    const { jobId, status, stage } = req.query;
    const applications = await ApplicationModel.getAll({ jobId, status, stage });
    return sendSuccess(
      res,
      { count: applications.length, applications },
      'Applicant applications retrieved.'
    );
  } catch (err) {
    return sendError(res, err.message || 'Unable to load applications.', 500);
  }
};

export const getApplicationById = async (req, res) => {
  try {
    const app = await ApplicationModel.findByRefOrNationalId(req.params.id);
    if (!app) {
      return sendError(res, `Application "${req.params.id}" not found.`, 404);
    }
    return sendSuccess(res, app, 'Application details retrieved.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to load application.', 500);
  }
};

export const decideApplication = async (req, res) => {
  try {
    const { stage, status, scheduledDate, notes } = req.body || {};
    const updated = await ApplicationModel.updateDecision(req.params.id, {
      stage,
      status,
      scheduledDate,
      notes,
    });
    if (!updated) {
      return sendError(res, `Application "${req.params.id}" not found.`, 404);
    }
    return sendSuccess(
      res,
      updated,
      'Candidate evaluation updated. Citizen tracker will reflect changes in real time.'
    );
  } catch (err) {
    return sendError(res, err.message || 'Unable to update application decision.', 400);
  }
};
