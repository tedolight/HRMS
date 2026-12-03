import { dataStore } from '../../database/dataStore.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

// --- VACANCIES (JOB POSTINGS) ---
export const getAdminJobs = (req, res) => {
  const { status, department } = req.query;
  let jobs = dataStore.getVacancies({ department, status: status || 'ALL' });
  if (status && status !== 'All' && status !== 'ALL') {
    jobs = jobs.filter((j) => j.status?.toUpperCase() === status.toUpperCase());
  }

  // Ensure departmentId and clean fields for admin store
  const formattedJobs = jobs.map((job) => {
    let deptId = job.departmentId;
    if (deptId === undefined || deptId === null) {
      const foundDept = dataStore.getDepartments().find((d) => d.name === job.department);
      deptId = foundDept ? foundDept.id : 11;
    }
    return {
      ...job,
      id: String(job.id),
      departmentId: deptId,
      deadline: typeof job.deadline === 'string' && job.deadline.length >= 10 ? job.deadline.slice(0, 10) : '2026-12-31',
      status: job.status || 'OPEN',
    };
  });

  return sendSuccess(res, { count: formattedJobs.length, jobs: formattedJobs }, 'Recruitment job postings retrieved.');
};

export const createOrUpdateJob = (req, res) => {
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

  const job = dataStore.saveVacancy({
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
  });

  return sendSuccess(res, job, 'Job vacancy saved and published to client portal.', 201);
};

export const toggleJobStatus = (req, res) => {
  const job = dataStore.toggleVacancyStatus(req.params.id);
  if (!job) {
    return sendError(res, `Job "${req.params.id}" not found.`, 404);
  }
  return sendSuccess(res, job, `Job status toggled to ${job.status}.`);
};

export const deleteJob = (req, res) => {
  const deleted = dataStore.deleteVacancy(req.params.id);
  if (!deleted) {
    return sendError(res, `Job "${req.params.id}" not found.`, 404);
  }
  return sendSuccess(res, null, 'Job vacancy removed.');
};

// --- CANDIDATE APPLICATIONS (SHARED WITH CLIENT PORTAL) ---
export const getAdminApplications = (req, res) => {
  const { jobId, status, stage } = req.query;
  let applications = dataStore.getApplications();

  if (jobId) applications = applications.filter((a) => a.jobId === jobId);
  if (status) applications = applications.filter((a) => a.status === status);
  if (stage !== undefined) applications = applications.filter((a) => String(a.stage) === String(stage));

  return sendSuccess(res, { count: applications.length, applications }, 'Applicant applications retrieved.');
};

export const getApplicationById = (req, res) => {
  const app = dataStore.getApplicationByRef(req.params.id) || dataStore.getApplicationByNationalId(req.params.id);
  if (!app) {
    return sendError(res, `Application "${req.params.id}" not found.`, 404);
  }
  return sendSuccess(res, app, 'Application details retrieved.');
};

export const decideApplication = (req, res) => {
  const { stage, status, scheduledDate, notes } = req.body;
  const updated = dataStore.updateApplicationDecision(req.params.id, {
    stage,
    status,
    scheduledDate,
    notes,
  });

  if (!updated) {
    return sendError(res, `Application "${req.params.id}" not found.`, 404);
  }

  return sendSuccess(res, updated, 'Candidate evaluation updated. Citizen tracker will reflect changes in real time.');
};

