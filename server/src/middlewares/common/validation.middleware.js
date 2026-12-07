import { validationResult } from 'express-validator';
import { sendError } from '../../utils/apiResponse.js';

export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const firstMsg = errors.array()[0]?.msg || 'Validation failed. Please correct input errors.';
    return sendError(res, firstMsg, 400, errors.array());
  }
  return next();
};
