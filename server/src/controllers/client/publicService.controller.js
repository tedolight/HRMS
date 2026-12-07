import { PublicServiceService } from '../../services/client/publicService.service.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

export const getServices = async (req, res) => {
  try {
    const { q, category } = req.query;
    const services = await PublicServiceService.getServices({ q, category });
    return sendSuccess(res, services, `Retrieved ${services.length} public services.`);
  } catch (error) {
    return sendError(res, error.message, 500);
  }
};

export const getServiceById = async (req, res) => {
  try {
    const { id } = req.params;
    const service = await PublicServiceService.getServiceById(id);
    return sendSuccess(res, service, 'Service charter details retrieved successfully.');
  } catch (error) {
    return sendError(res, error.message, 404);
  }
};

export const getCategories = async (_req, res) => {
  try {
    const categories = PublicServiceService.getCategories();
    return sendSuccess(res, categories, 'Service categories retrieved successfully.');
  } catch (error) {
    return sendError(res, error.message, 500);
  }
};
