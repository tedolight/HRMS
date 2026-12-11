import { body, validationResult } from 'express-validator';
import { sendError } from '../../utils/apiResponse.js';

export const validateEnquiry = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required.')
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters.'),

  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required.')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail(),

  body('subject')
    .trim()
    .notEmpty()
    .withMessage('Subject is required.')
    .isLength({ min: 3, max: 150 })
    .withMessage('Subject must be between 3 and 150 characters.'),

  body('message')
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

