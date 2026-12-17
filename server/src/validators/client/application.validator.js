import { body, validationResult } from 'express-validator';
import { sendError } from '../../utils/apiResponse.js';

export const validateApplication = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required.')
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters.'),

  body('nationalId')
    .custom((value) => typeof value === 'string' && /^[0-9]{16}$/.test(value))
    .withMessage('National ID must be exactly 16 digits.'),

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
    .withMessage('Phone number is required.'),

  body('jobId')
    .trim()
    .notEmpty()
    .withMessage('Job ID is required.'),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendError(res, 'Validation failed. Please correct input errors.', 400, errors.array());
    }
    next();
  },
];

