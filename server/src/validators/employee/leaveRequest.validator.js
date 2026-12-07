import { body } from 'express-validator';
import { handleValidationErrors } from '../../middlewares/common/validation.middleware.js';

export const validateEmployeeLeaveRequest = [
  body('startDate').trim().matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Valid start date (YYYY-MM-DD) is required.'),
  body('endDate').trim().matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Valid end date (YYYY-MM-DD) is required.'),
  body('daysRequested').optional().isInt({ min: 1, max: 90 }).withMessage('Requested days must be between 1 and 90.'),
  body('reason').optional({ values: 'falsy' }).trim().isLength({ max: 1000 }),
  handleValidationErrors,
];
