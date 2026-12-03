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

const router = Router();

// Vacancies (Jobs)
router.get('/jobs', getAdminJobs);
router.post('/jobs', createOrUpdateJob);
router.patch('/jobs/:id/status', toggleJobStatus);
router.delete('/jobs/:id', deleteJob);

// Applications (Citizens applying from Client Portal)
router.get('/applications', getAdminApplications);
router.get('/applications/:id', getApplicationById);
router.patch('/applications/:id/decision', decideApplication);

export default router;

