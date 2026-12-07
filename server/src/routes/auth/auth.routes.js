import { Router } from 'express';
import {
  login,
  registerPublicUser,
  getMe,
  getSession,
  logout,
  changePassword,
  forgotPassword,
  resetPassword,
} from '../../controllers/auth/auth.controller.js';
import { verifyToken } from '../../middlewares/auth/verifyToken.middleware.js';
import { createRateLimiter } from '../../middlewares/common/rateLimiter.middleware.js';
import {
  validateLogin,
  validateRegister,
  validateChangePassword,
  validateForgotPassword,
  validateResetPassword,
} from '../../validators/auth/auth.validator.js';

const router = Router();

const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 25,
  keyPrefix: 'auth',
  message: 'Too many authentication attempts. Please wait 15 minutes and try again.',
});

const resetLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  keyPrefix: 'pwd-reset',
  message: 'Too many password reset attempts. Please try again later.',
});

router.post('/login', authLimiter, validateLogin, login);
router.post('/register', authLimiter, validateRegister, registerPublicUser);
router.post('/forgot-password', resetLimiter, validateForgotPassword, forgotPassword);
router.post('/reset-password', resetLimiter, validateResetPassword, resetPassword);
router.get('/me', verifyToken, getMe);
router.get('/session', getSession);
router.post('/logout', logout);
router.post('/change-password', verifyToken, validateChangePassword, changePassword);

export default router;
