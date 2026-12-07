import { Router } from 'express';
import {
  getAdminJobs,
  createOrUpdateJob,
  toggleJobStatus,
  deleteJob,
  getAdminApplications,
  getApplicationById,
  decideApplication,
} from '../../controllers/admin/recruitment.controller.js';
import {
  validateVacancy,
  validateApplicationDecision,
} from '../../validators/admin/recruitment.validator.js';

const router = Router();

router.get('/jobs', getAdminJobs);
router.post('/jobs', validateVacancy, createOrUpdateJob);
router.put('/jobs/:id', (req, res, next) => {
  req.body = { ...(req.body || {}), id: req.params.id };
  return next();
}, validateVacancy, createOrUpdateJob);
router.patch('/jobs/:id/status', toggleJobStatus);
router.delete('/jobs/:id', deleteJob);

router.get('/applications', getAdminApplications);
router.get('/applications/:id', getApplicationById);
router.patch('/applications/:id/decision', validateApplicationDecision, decideApplication);

router.get('/applicants', getAdminApplications);
router.get('/applicants/:id', getApplicationById);
router.patch('/applicants/:id/stage', validateApplicationDecision, decideApplication);

export default router;
