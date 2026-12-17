import { requireSession } from '../../services/auth/session.js';
import { Router } from 'express';
import {
  submitApplication,
  trackApplication,
  getAllApplications,
} from '../../controllers/client/application.controller.js';
import { validateApplication } from '../../validators/client/application.validator.js';

const router = Router();

// Submit job application (strictly numbers-only for national ID)
router.post('/', requireSession('applicant'), validateApplication, submitApplication);

// Real-time track application by Reference Number or National ID
router.get('/track/:refOrNationalId', trackApplication);
router.get('/track', trackApplication);

// All applications registry (for verification)
router.get('/', requireSession('admin'), getAllApplications);

export default router;

