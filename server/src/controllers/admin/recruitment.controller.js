import { dataStore } from '../../models/dataStore.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';
import { applicationProgress, applicationStageKey, applicationStages } from '../../utils/applicationProgress.js';

// --- VACANCIES (JOB POSTINGS) ---
export const getAdminJobs = (req, res) => {
  const { status, department } = req.query;
  let jobs = dataStore.getVacancies({ department, status: status || 'ALL' });
  if (status && status !== 'All' && status !== 'ALL') {
    jobs = jobs.filter((j) => j.status?.toUpperCase() === status.toUpperCase());
  }

  // Ensure departmentId and clean fields for admin store
  const applicantCounts = new Map();
  for (const { jobId } of dataStore.getApplications()) {
    if (jobId == null) continue;
    const key = String(jobId);
    applicantCounts.set(key, (applicantCounts.get(key) || 0) + 1);
  }
  const formattedJobs = jobs.map((job) => {
    let deptId = job.departmentId;
    if (deptId === undefined || deptId === null) {
      const foundDept = dataStore.getDepartments().find((d) => d.name === job.department);
      deptId = foundDept ? foundDept.id : 11;
    }
    return {
      ...job,
      id: String(job.id),
      applicantCount: applicantCounts.get(String(job.id)) || 0,
      departmentId: deptId,
      deadline: typeof job.deadline === 'string' && job.deadline.length >= 10 ? job.deadline.slice(0, 10) : '2026-12-31',
      status: job.status || 'OPEN',
    };
  });

  return sendSuccess(res, { count: formattedJobs.length, jobs: formattedJobs }, 'Recruitment job postings retrieved.');
};

export const createOrUpdateJob = async (req, res) => {
  const { id, title, type, level, positions, deadline, status, description, requirements } = req.body;
  let department = req.body.department;
  let departmentId = req.body.departmentId;

  if (!department && departmentId !== undefined) {
    const foundDept = dataStore.getDepartmentById(departmentId);
    if (foundDept) {
      department = foundDept.name;
    }
  }

  if (!departmentId && department) {
    const foundDept = dataStore.getDepartments().find((d) => d.name?.toLowerCase() === department.toLowerCase());
    if (foundDept) {
      departmentId = foundDept.id;
    }
  }

  if (!title) {
    return sendError(res, 'Job title is mandatory.', 400);
  }
  if (!department) {
    department = 'Database & Cloud Administration';
    departmentId = departmentId || 4;
  }

  const job = await dataStore.change(() => dataStore.saveVacancy({
    id,
    title,
    department,
    departmentId: departmentId || 11,
    type: type || 'Full Time',
    level: level || 'Mid-level',
    positions: Number(positions) || 1,
    deadline: deadline || '2026-12-31',
    status: status || 'OPEN',
    description: description || '',
    requirements: Array.isArray(requirements) ? requirements : ['Degree in technical or related field', 'Relevant professional experience'],
  }));

  return sendSuccess(res, job, 'Job vacancy saved and published to client portal.', 201);
};

export const toggleJobStatus = async (req, res) => {
  const job = await dataStore.change(() => dataStore.toggleVacancyStatus(req.params.id));
  if (!job) {
    return sendError(res, `Job "${req.params.id}" not found.`, 404);
  }
  return sendSuccess(res, job, `Job status toggled to ${job.status}.`);
};

export const deleteJob = async (req, res) => {
  const deleted = await dataStore.change(() => dataStore.deleteVacancy(req.params.id));
  if (!deleted) {
    return sendError(res, `Job "${req.params.id}" not found.`, 404);
  }
  return sendSuccess(res, null, 'Job vacancy removed.');
};

// --- CANDIDATE APPLICATIONS (SHARED WITH CLIENT PORTAL) ---
const withProgress = (application) => ({ ...application, progress: applicationProgress(application) });

export const getAdminApplications = (req, res) => {
  const { jobId, status, stage } = req.query;
  let applications = dataStore.getApplications().map(withProgress);

  if (jobId) applications = applications.filter((a) => String(a.jobId) === jobId);
  if (status) applications = applications.filter((a) => a.status === status || a.progress.key === applicationStageKey(status));
  if (stage !== undefined) applications = applications.filter((a) => String(a.progress.index) === String(stage) || a.progress.key === stage);

  return sendSuccess(res, { count: applications.length, applications, stages: applicationStages }, 'Applicant applications retrieved.');
};

export const getApplicationById = (req, res) => {
  const app = dataStore.findApplication(req.params.id);
  if (!app) {
    return sendError(res, `Application "${req.params.id}" not found.`, 404);
  }
  return sendSuccess(res, withProgress(app), 'Application details retrieved.');
};

export const decideApplication = async (req, res) => {
  const { stage, status, scheduledDate, notes } = req.body || {};
  const stageKey = applicationStageKey(stage);
  const statusKey = applicationStageKey(status);
  if ((stage !== undefined && !stageKey) || (status !== undefined && !statusKey)) {
    return sendError(res, 'Select a valid hiring stage.', 400);
  }
  const updated = await dataStore.change(() => dataStore.updateApplicationDecision(req.params.id, {
    stageKey: statusKey === 'rejected' ? statusKey : stageKey ?? statusKey,
    scheduledDate,
    notes,
  }));

  if (!updated) {
    return sendError(res, `Application "${req.params.id}" not found.`, 404);
  }

  return sendSuccess(res, withProgress(updated), 'Application progress updated.');
};

