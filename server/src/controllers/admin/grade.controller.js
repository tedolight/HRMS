import { dataStore } from '../../database/dataStore.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

export const getJobGrades = (req, res) => {
  const grades = dataStore.getJobGrades();
  return sendSuccess(res, grades, 'Civil service job grades retrieved.');
};

export const createJobGrade = (req, res) => {
  const { name, salary } = req.body;
  if (!name || salary === undefined) {
    return sendError(res, 'Grade name and salary are required.', 400);
  }
  const grade = dataStore.addJobGrade({ name, salary });
  return sendSuccess(res, grade, 'Job grade created.', 201);
};

export const updateJobGrade = (req, res) => {
  const updated = dataStore.updateJobGrade(req.params.id, req.body);
  if (!updated) {
    return sendError(res, `Grade "${req.params.id}" not found.`, 404);
  }
  return sendSuccess(res, updated, 'Job grade updated.');
};

export const deleteJobGrade = (req, res) => {
  const deleted = dataStore.deleteJobGrade(req.params.id);
  if (!deleted) {
    return sendError(res, `Grade "${req.params.id}" not found.`, 404);
  }
  return sendSuccess(res, null, 'Job grade deleted.');
};

