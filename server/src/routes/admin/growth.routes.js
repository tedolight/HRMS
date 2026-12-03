import { Router } from 'express';
import {
  getRewards,
  createReward,
  deleteReward,
  getDiscipline,
  createDiscipline,
  deleteDiscipline,
  getCareerHistory,
  promoteEmployee,
} from '../../controllers/admin/growth.controller.js';

const router = Router();

// Rewards
router.get('/rewards', getRewards);
router.post('/rewards', createReward);
router.delete('/rewards/:id', deleteReward);

// Discipline
router.get('/discipline', getDiscipline);
router.post('/discipline', createDiscipline);
router.delete('/discipline/:id', deleteDiscipline);

// Career
router.get('/career', getCareerHistory);
router.post('/career', promoteEmployee);
router.post('/career/promote', promoteEmployee);

export default router;

