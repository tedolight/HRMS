import { dataStore } from '../../models/dataStore.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';
import { publicProfile } from '../../utils/publicProfile.js';

export const getPublicProfile = (req, res) => {
  return sendSuccess(res, publicProfile(dataStore.getSettings()), 'Public company profile retrieved.');
};

export const getDepartments = async (req, res) => {
  try {
    const departments = dataStore.getDepartments();
    return sendSuccess(res, departments, `Retrieved ${departments.length} directorates.`);
  } catch (error) {
    return sendError(res, error.message, 500);
  }
};

export const getDepartmentById = async (req, res) => {
  try {
    const { id } = req.params;
    const dept = dataStore.getDepartmentById(id);
    if (!dept) {
      return sendError(res, `Department with ID "${id}" was not found.`, 404);
    }
    return sendSuccess(res, dept, 'Department details retrieved successfully.');
  } catch (error) {
    return sendError(res, error.message, 500);
  }
};

export const getPortalOverview = async (req, res) => {
  try {
    const overview = dataStore.getOverview();
    return sendSuccess(res, overview, 'Portal summary indicators retrieved successfully.');
  } catch (error) {
    return sendError(res, error.message, 500);
  }
};

