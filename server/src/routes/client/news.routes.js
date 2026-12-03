import { Router } from 'express';
import {
  getNews,
  getNewsById,
  getCategories,
} from '../../controllers/client/news.controller.js';

const router = Router();

router.get('/', getNews);
router.get('/categories', getCategories);
router.get('/:id', getNewsById);

export default router;

