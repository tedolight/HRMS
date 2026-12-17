import { requireSession } from '../../services/auth/session.js';
import { Router } from 'express';
import {
  login,
  getSession,
  logout,
  changePassword,
} from '../../controllers/auth/auth.controller.js';

const router = Router();

router.post('/login', login);
router.get('/session', requireSession('employee'), getSession);
router.post('/logout', logout);
router.post('/change-password', requireSession('employee'), changePassword);

export default router;
