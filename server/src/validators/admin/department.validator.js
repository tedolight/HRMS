import { body } from 'express-validator';
import { handleValidationErrors } from '../../middlewares/common/validation.middleware.js';

export const validateDepartment = [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Department name (2-100 chars) is required.'),
  body('code').optional({ values: 'falsy' }).trim().isLength({ max: 20 }),
  body('description').optional({ values: 'falsy' }).isString().isLength({ max: 2000 }),
  handleValidationErrors,
];
