import { body } from 'express-validator';
import { handleValidationErrors } from '../../middlewares/common/validation.middleware.js';

const PASSWORD_RULE =
  /^(?=.*[A-Za-z])(?=.*\d).{8,128}$/;

export const validateLogin = [
  body(['identifier', 'email', 'login'])
    .optional({ values: 'falsy' })
    .isString()
    .trim()
    .isLength({ min: 1, max: 150 })
    .withMessage('Username or email must be between 1 and 150 characters.'),
  body('password')
    .isString()
    .notEmpty()
    .withMessage('Password is required.')
    .isLength({ max: 128 })
    .withMessage('Password is too long.'),
  body('portal')
    .optional()
    .isIn(['admin', 'employee', 'client'])
    .withMessage('Invalid portal value.'),
  handleValidationErrors,
];

export const validateRegister = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Full name is required.')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters.'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required.')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail(),
  body('phone')
    .optional({ values: 'falsy' })
    .trim()
    .matches(/^[+\d\s()-]{6,20}$/)
    .withMessage('Please provide a valid phone number.'),
  body('password')
    .isString()
    .matches(PASSWORD_RULE)
    .withMessage('Password must be at least 8 characters long and include both a letter and a number.'),
  handleValidationErrors,
];

export const validateChangePassword = [
  body('currentPassword')
    .isString()
    .notEmpty()
    .withMessage('Current password is required.'),
  body('newPassword')
    .isString()
    .matches(PASSWORD_RULE)
    .withMessage('New password must be at least 8 characters long and include both a letter and a number.'),
  handleValidationErrors,
];

export const validateForgotPassword = [
  body(['identifier', 'email'])
    .optional({ values: 'falsy' })
    .isString()
    .trim()
    .isLength({ min: 2, max: 150 })
    .withMessage('Email or username is required.'),
  body('portal')
    .optional()
    .isIn(['admin', 'employee', 'client'])
    .withMessage('Invalid portal value.'),
  handleValidationErrors,
];

export const validateResetPassword = [
  body(['identifier', 'email'])
    .optional({ values: 'falsy' })
    .isString()
    .trim()
    .isLength({ min: 2, max: 150 })
    .withMessage('Email or username is required.'),
  body(['otpCode', 'code'])
    .optional({ values: 'falsy' })
    .isString()
    .trim()
    .matches(/^\d{6}$/)
    .withMessage('Verification code must be a 6-digit number.'),
  body('token')
    .optional({ values: 'falsy' })
    .isString()
    .trim()
    .isLength({ min: 16, max: 256 })
    .withMessage('Invalid reset token format.'),
  body('newPassword')
    .isString()
    .matches(PASSWORD_RULE)
    .withMessage('New password must be at least 8 characters long and include both a letter and a number.'),
  body('portal')
    .optional()
    .isIn(['admin', 'employee', 'client'])
    .withMessage('Invalid portal value.'),
  handleValidationErrors,
];
