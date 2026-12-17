import { addJobGrade, deleteJobGrade as removeJobGrade, listJobGrades, updateJobGrade as saveJobGrade } from '../../models/employee/grade.model.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

const validName = (name) => typeof name === 'string' && !!name.trim() && [...name].length <= 100;
const validSalary = (salary) =>
  (typeof salary === 'number' || (typeof salary === 'string' && !!salary.trim())) &&
  Math.abs(Number(salary)) <= 9999999999.99;

export const getJobGrades = async (req, res) => {
  const grades = await listJobGrades();
  return sendSuccess(res, grades, 'Civil service job grades retrieved.');
};

export const createJobGrade = async (req, res) => {
  const { name, salary } = req.body || {};
  if (!validName(name) || !validSalary(salary)) {
    return sendError(res, 'Enter a valid grade name and salary.', 400);
  }
  const grade = await addJobGrade({ name, salary: Number(salary) });
  return sendSuccess(res, grade, 'Job grade created.', 201);
};

export const updateJobGrade = async (req, res) => {
  const { name, salary } = req.body || {};
  if ((name !== undefined && !validName(name)) || (salary !== undefined && !validSalary(salary))) {
    return sendError(res, 'Enter a valid grade name and salary.', 400);
  }
  const updated = await saveJobGrade(req.params.id, { name, salary: salary === undefined ? undefined : Number(salary) });
  if (!updated) {
    return sendError(res, `Grade "${req.params.id}" not found.`, 404);
  }
  return sendSuccess(res, updated, 'Job grade updated.');
};

export const deleteJobGrade = async (req, res) => {
  const deleted = await removeJobGrade(req.params.id);
  if (!deleted) {
    return sendError(res, `Grade "${req.params.id}" not found.`, 404);
  }
  return sendSuccess(res, null, 'Job grade deleted.');
};

