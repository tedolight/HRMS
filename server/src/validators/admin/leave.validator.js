import { body } from 'express-validator';
import { handleValidationErrors } from '../../middlewares/common/validation.middleware.js';

export const validateAdminLeave = [
  body('employeeId').trim().notEmpty().withMessage('employeeId is required.'),
  body('startDate').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('startDate must be YYYY-MM-DD.'),
  body('endDate').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('endDate must be YYYY-MM-DD.'),
  body('daysRequested').optional().isInt({ min: 1, max: 90 }).withMessage('daysRequested must be 1-90 days.'),
  handleValidationErrors,
];

export const validateLeaveStatus = [
  body('status')
    .trim()
    .toUpperCase()
    .isIn(['APPROVED', 'REJECTED', 'PENDING'])
    .withMessage('Status must be APPROVED, REJECTED, or PENDING.'),
  body('decisionReason').optional({ values: 'falsy' }).isString().isLength({ max: 1000 }),
  handleValidationErrors,
];
