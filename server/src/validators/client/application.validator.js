import { body } from 'express-validator';
import { handleValidationErrors } from '../../middlewares/common/validation.middleware.js';

export const validateApplication = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required.')
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters.'),
  body('nationalId')
    .trim()
    .notEmpty()
    .withMessage('National ID number is required.')
    .matches(/^\d{4,20}$/)
    .withMessage('National ID must contain 4 to 20 digits only.'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required.')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail(),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required.')
    .matches(/^[+\d\s()-]{6,20}$/)
    .withMessage('Please provide a valid phone number.'),
  body('jobId')
    .trim()
    .notEmpty()
    .withMessage('Job ID is required.')
    .isLength({ max: 50 }),
  body('coverNote')
    .optional({ values: 'falsy' })
    .isString()
    .isLength({ max: 4000 })
    .withMessage('Cover note must not exceed 4000 characters.'),
  handleValidationErrors,
];
