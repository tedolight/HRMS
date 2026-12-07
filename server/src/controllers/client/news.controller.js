import { NewsService } from '../../services/client/news.service.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

export const getNews = async (req, res) => {
  try {
    const { q, category } = req.query;
    const news = await NewsService.getNews({ q, category });
    return sendSuccess(res, news, `Retrieved ${news.length} news bulletins.`);
  } catch (error) {
    return sendError(res, error.message, 500);
  }
};

export const getNewsById = async (req, res) => {
  try {
    const { id } = req.params;
    const item = await NewsService.getNewsById(id);
    return sendSuccess(res, item, 'News bulletin retrieved successfully.');
  } catch (error) {
    return sendError(res, error.message, 404);
  }
};

export const getCategories = async (_req, res) => {
  try {
    const categories = NewsService.getCategories();
    return sendSuccess(res, categories, 'News categories retrieved successfully.');
  } catch (error) {
    return sendError(res, error.message, 500);
  }
};
