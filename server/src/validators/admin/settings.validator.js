import { body } from 'express-validator';
import { handleValidationErrors } from '../../middlewares/common/validation.middleware.js';

export const validateSettings = [
  body('organizationName').optional().trim().isLength({ min: 2, max: 200 }),
  body('email').optional({ values: 'falsy' }).trim().isEmail().normalizeEmail(),
  handleValidationErrors,
];

export const validateGrade = [
  body('name').trim().isLength({ min: 1, max: 60 }).withMessage('Grade name is required.'),
  body('salary').isFloat({ min: 0, max: 1000000 }).withMessage('Salary must be a positive number.'),
  handleValidationErrors,
];

export const validateAnnouncement = [
  body('title').trim().isLength({ min: 2, max: 150 }).withMessage('Announcement title is required.'),
  body('content').trim().isLength({ min: 2, max: 5000 }).withMessage('Announcement content is required.'),
  handleValidationErrors,
];
