import { JobGradeModel } from '../../models/employee/grade.model.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

export const getJobGrades = async (_req, res) => {
  try {
    const grades = await JobGradeModel.getAll();
    return sendSuccess(res, grades, 'Civil service job grades retrieved.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to fetch grades.', 500);
  }
};

export const createJobGrade = async (req, res) => {
  try {
    const { name, salary } = req.body || {};
    if (!name || salary === undefined) {
      return sendError(res, 'Grade name and salary are required.', 400);
    }
    const grade = await JobGradeModel.create({ name, salary });
    return sendSuccess(res, grade, 'Job grade created.', 201);
  } catch (err) {
    return sendError(res, err.message || 'Unable to create grade.', 400);
  }
};

export const updateJobGrade = async (req, res) => {
  try {
    const updated = await JobGradeModel.update(req.params.id, req.body);
    if (!updated) {
      return sendError(res, `Grade "${req.params.id}" not found.`, 404);
    }
    return sendSuccess(res, updated, 'Job grade updated.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to update grade.', 400);
  }
};

export const deleteJobGrade = async (req, res) => {
  try {
    const deleted = await JobGradeModel.delete(req.params.id);
    if (!deleted) {
      return sendError(res, `Grade "${req.params.id}" not found.`, 404);
    }
    return sendSuccess(res, null, 'Job grade deleted.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to delete grade.', 500);
  }
};
