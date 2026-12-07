import { Router } from 'express';
import { getSettings, updateSettings } from '../../controllers/admin/settings.controller.js';
import { validateSettings } from '../../validators/admin/settings.validator.js';

const router = Router();

router.get('/', getSettings);
router.put('/', validateSettings, updateSettings);

export default router;
