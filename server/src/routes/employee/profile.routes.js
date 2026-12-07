import { Router } from 'express';
import { getProfile, updatePhoto, deletePhoto } from '../../controllers/employee/profile.controller.js';
import { uploadSinglePhoto } from '../../middlewares/common/upload.middleware.js';
import { validatePhotoUpdate } from '../../validators/employee/profile.validator.js';

const router = Router();
router.get('/', getProfile);
router.put('/photo', uploadSinglePhoto, validatePhotoUpdate, updatePhoto);
router.delete('/photo', deletePhoto);

export default router;
