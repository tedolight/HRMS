import { Router } from 'express';
import { getProfile, updatePhoto, deletePhoto } from '../../controllers/employee/profile.controller.js';

const router = Router();
router.get('/', getProfile);
router.put('/photo', updatePhoto);
router.delete('/photo', deletePhoto);

export default router;
