import { body } from 'express-validator';
import { handleValidationErrors } from '../../middlewares/common/validation.middleware.js';

export const validateAdminAttendance = [
  body('employeeId').trim().notEmpty().withMessage('employeeId is required.').isLength({ max: 50 }),
  body('status').optional().trim().isIn(['Present', 'Absent', 'Late', 'On Leave', 'PRESENT', 'ABSENT', 'LATE', 'ON_LEAVE']),
  handleValidationErrors,
];

export const validateAttendanceSettings = [
  body('startTime').optional().matches(/^\d{2}:\d{2}$/).withMessage('startTime must be HH:MM.'),
  body('endTime').optional().matches(/^\d{2}:\d{2}$/).withMessage('endTime must be HH:MM.'),
  body('gracePeriod').optional().isInt({ min: 0, max: 180 }).withMessage('gracePeriod must be 0-180 minutes.'),
  handleValidationErrors,
];
