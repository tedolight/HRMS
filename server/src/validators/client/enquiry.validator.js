import { body, validationResult } from 'express-validator';
import { sendError } from '../../utils/apiResponse.js';

export const validateEnquiry = [
  body('fullName')
    .isString()
    .withMessage('Full name is required.')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Full name is required.')
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters.'),

  body('email')
    .isString()
    .withMessage('Email address is required.')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Email address is required.')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail(),

  body('phone')
    .optional({ values: 'null' })
    .isString()
    .bail()
    .trim()
    .isLength({ max: 40 })
    .withMessage('Phone number must be at most 40 characters.'),

  body('departmentId')
    .optional({ values: 'null' })
    .custom((value) => typeof value === 'string' || Number.isSafeInteger(value))
    .withMessage('Choose a valid department.')
    .bail()
    .trim()
    .isLength({ max: 80 })
    .withMessage('Choose a valid department.'),

  body('department')
    .optional({ values: 'null' })
    .isString()
    .bail()
    .trim()
    .isLength({ max: 150 })
    .withMessage('Choose a valid department.'),

  body('subject')
    .isString()
    .withMessage('Subject is required.')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Subject is required.')
    .isLength({ min: 3, max: 150 })
    .withMessage('Subject must be between 3 and 150 characters.'),

  body('message')
    .isString()
    .withMessage('Message content is required.')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Message content is required.')
    .isLength({ min: 10, max: 2000 })
    .withMessage('Message must be between 10 and 2000 characters.'),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendError(res, 'Validation failed. Please correct input errors.', 400, errors.array());
    }
    next();
  },
];

