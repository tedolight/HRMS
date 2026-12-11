import { Router } from 'express';
import {
  submitEnquiry,
  getEnquiryStatus,
} from '../../controllers/client/enquiry.controller.js';
import { validateEnquiry } from '../../validators/client/enquiry.validator.js';

const router = Router();

// Submit public enquiry or feedback
router.post('/', validateEnquiry, submitEnquiry);

// Track enquiry by ticket reference
router.get('/:ticketId', getEnquiryStatus);

export default router;

