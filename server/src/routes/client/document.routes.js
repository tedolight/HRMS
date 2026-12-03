import { Router } from 'express';
import {
  getDocuments,
  getDocumentById,
  recordDownload,
  getCategories,
} from '../../controllers/client/document.controller.js';

const router = Router();

router.get('/', getDocuments);
router.get('/categories', getCategories);
router.get('/:id', getDocumentById);
router.post('/:id/download', recordDownload);

export default router;

