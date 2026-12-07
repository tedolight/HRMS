import { body } from 'express-validator';
import { handleValidationErrors } from '../../middlewares/common/validation.middleware.js';

export const validateGeneratePayroll = [
  body('month').trim().matches(/^\d{4}-\d{2}$/).withMessage('Month must be formatted as YYYY-MM.'),
  body('preparedBy').optional({ values: 'falsy' }).isString().isLength({ max: 100 }),
  handleValidationErrors,
];

export const validatePayrollPolicy = [
  body('pensionRate').optional().isFloat({ min: 0, max: 50 }),
  body('employerPensionRate').optional().isFloat({ min: 0, max: 50 }),
  body('incomeTaxStatus').optional().isIn(['active', 'inactive']),
  body('pensionStatus').optional().isIn(['active', 'inactive']),
  handleValidationErrors,
];
