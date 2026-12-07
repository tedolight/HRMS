import { ReportModel } from '../../models/report/report.model.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

export const getReports = async (_req, res) => {
  try {
    const reports = await ReportModel.getAll();
    return sendSuccess(res, reports, 'Reports retrieved successfully.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to retrieve reports.', 500);
  }
};

export const addReport = async (req, res) => {
  try {
    const { title, content } = req.body || {};
    if (!title || !content) {
      return sendError(res, 'Title and content are required.', 400);
    }
    const newReport = await ReportModel.add(req.body);
    return sendSuccess(res, newReport, 'Report submitted successfully.', 201);
  } catch (err) {
    return sendError(res, err.message || 'Unable to submit report.', 400);
  }
};
