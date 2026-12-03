import { Router } from 'express';
import {
  login,
  getSession,
  logout,
  changePassword,
} from '../../controllers/auth/auth.controller.js';

const router = Router();

router.post('/login', login);
router.get('/session', getSession);
router.post('/logout', logout);
router.post('/change-password', changePassword);

export default router;
