import { body } from 'express-validator';
import { handleValidationErrors } from '../../middlewares/common/validation.middleware.js';
import { isSafeUrlOrPath } from '../../utils/sanitize.js';

export const validatePhotoUpdate = [
  body('photoUrl')
    .optional({ values: 'falsy' })
    .isString()
    .custom((val) => isSafeUrlOrPath(val, { allowDataImage: true }))
    .withMessage('Invalid or unsafe photo URL.'),
  handleValidationErrors,
];
