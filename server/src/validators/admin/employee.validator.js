import { body } from 'express-validator';
import { handleValidationErrors } from '../../middlewares/common/validation.middleware.js';

export const validateCreateEmployee = [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Employee name (2-100 chars) is required.'),
  body('email').trim().isEmail().withMessage('Valid employee email is required.').normalizeEmail(),
  body('department').trim().notEmpty().withMessage('Department is mandatory.').isLength({ max: 120 }),
  body('basicSalary').optional({ values: 'falsy' }).isFloat({ min: 0, max: 1000000 }).withMessage('Salary must be a positive number.'),
  body('temporaryPassword')
    .optional({ values: 'falsy' })
    .matches(/^(?=.*[A-Za-z])(?=.*\d).{8,128}$/)
    .withMessage('Temporary password must be at least 8 characters and include a letter and number.'),
  handleValidationErrors,
];

export const validateUpdateEmployee = [
  body('name').optional().trim().isLength({ min: 2, max: 100 }),
  body('email').optional().trim().isEmail().normalizeEmail(),
  body('basicSalary').optional({ values: 'falsy' }).isFloat({ min: 0, max: 1000000 }),
  handleValidationErrors,
];

export const validateResetEmployeePassword = [
  body('temporaryPassword')
    .optional({ values: 'falsy' })
    .matches(/^(?=.*[A-Za-z])(?=.*\d).{8,128}$/)
    .withMessage('Temporary password must be at least 8 characters and include a letter and number.'),
  handleValidationErrors,
];
