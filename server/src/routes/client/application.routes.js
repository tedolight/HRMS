import { Router } from 'express';
import {
  submitApplication,
  trackApplication,
  getAllApplications,
} from '../../controllers/client/application.controller.js';
import { validateApplication } from '../../validators/client/application.validator.js';
import { createRateLimiter } from '../../middlewares/common/rateLimiter.middleware.js';

const router = Router();

const appLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  keyPrefix: 'client-app',
  message: 'Too many applications submitted from this IP. Please wait before submitting again.',
});

router.post('/', appLimiter, validateApplication, submitApplication);
router.get('/track/:refOrNationalId', trackApplication);
router.get('/track', trackApplication);
router.get('/', getAllApplications);

export default router;
