import { Router } from 'express';
import {
  submitEnquiry,
  getEnquiryStatus,
} from '../../controllers/client/enquiry.controller.js';
import { validateEnquiry } from '../../validators/client/enquiry.validator.js';
import { createRateLimiter } from '../../middlewares/common/rateLimiter.middleware.js';

const router = Router();

const enquiryLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  keyPrefix: 'client-enquiry',
  message: 'Too many enquiries submitted from this IP. Please try again shortly.',
});

router.post('/', enquiryLimiter, validateEnquiry, submitEnquiry);
router.get('/:ticketId', getEnquiryStatus);

export default router;
