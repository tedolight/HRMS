import { ApplicationService } from '../../services/client/application.service.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

export const submitApplication = async (req, res) => {
  try {
    const result = await ApplicationService.submitApplication(req.body, req.account);
    return sendSuccess(
      res,
      result,
      'Your application has been registered successfully into the recruitment registry.',
      201
    );
  } catch (error) {
    return sendError(res, error.message, error.statusCode || error.status || 500);
  }
};

export const trackApplication = async (req, res) => {
  try {
    const query = req.params.refOrNationalId || req.query.q;
    if (!query) {
      return sendError(res, 'Reference number or National ID is required for tracking.', 400);
    }

    const trackingResult = ApplicationService.trackApplication(query);
    if (!trackingResult) {
      return sendError(
        res,
        `No application records matched "${query}". Please verify your reference code or National ID.`,
        404
      );
    }

    return sendSuccess(res, trackingResult, 'Application tracking record retrieved successfully.');
  } catch (error) {
    return sendError(res, error.message, error.statusCode || error.status || 500);
  }
};

export const getAllApplications = async (req, res) => {
  try {
    const apps = ApplicationService.getAllApplications();
    return sendSuccess(res, apps, `Retrieved ${apps.length} applications.`);
  } catch (error) {
    return sendError(res, error.message, error.statusCode || error.status || 500);
  }
};

