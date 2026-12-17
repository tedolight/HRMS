import { dataStore } from '../../models/dataStore.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

export const getReports = (req, res) => {
  const reports = dataStore.getReports();
  return sendSuccess(res, reports, 'Reports retrieved successfully.');
};

export const addReport = async (req, res) => {
  const { title, content, employeeId, submittedBy } = req.body;
  if (!title || !content) {
    return sendError(res, 'Title and content are required.', 400);
  }
  const newReport = await dataStore.change(() => dataStore.addReport(req.body));
  return sendSuccess(res, newReport, 'Report submitted successfully.', 201);
};
