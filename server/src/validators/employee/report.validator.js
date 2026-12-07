import { body } from 'express-validator';
import { handleValidationErrors } from '../../middlewares/common/validation.middleware.js';
import { isSafeUrlOrPath } from '../../utils/sanitize.js';

export const validateEmployeeReport = [
  body('title').trim().isLength({ min: 2, max: 200 }).withMessage('Report title (2-200 chars) is required.'),
  body('content').trim().isLength({ min: 3, max: 5000 }).withMessage('Report content is required.'),
  body('attachmentUrl')
    .optional({ values: 'falsy' })
    .isString()
    .custom((val) => isSafeUrlOrPath(val))
    .withMessage('Attachment URL is invalid.'),
  handleValidationErrors,
];
