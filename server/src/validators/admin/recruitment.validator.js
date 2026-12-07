import { body } from 'express-validator';
import { handleValidationErrors } from '../../middlewares/common/validation.middleware.js';

export const validateVacancy = [
  body('title')
    .if((_v, { req }) => !req.body?.id)
    .trim()
    .isLength({ min: 2, max: 150 })
    .withMessage('Job title must be between 2 and 150 characters.'),
  body('positions').optional().isInt({ min: 1, max: 500 }),
  body('deadline').optional().matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Deadline must be YYYY-MM-DD.'),
  body('status').optional().isIn(['OPEN', 'CLOSED']),
  handleValidationErrors,
];

export const validateApplicationDecision = [
  body('stage').optional().isInt({ min: 0, max: 10 }),
  body('status').optional().isString().isLength({ max: 60 }),
  body('scheduledDate').optional({ values: 'falsy' }).isString().isLength({ max: 150 }),
  body('notes').optional({ values: 'falsy' }).isString().isLength({ max: 2000 }),
  handleValidationErrors,
];
