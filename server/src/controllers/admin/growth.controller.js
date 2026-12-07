import { RewardModel, DisciplineModel } from '../../models/employee/reward.model.js';
import { CareerMilestoneModel } from '../../models/employee/careerMilestone.model.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

export const getRewards = async (_req, res) => {
  try {
    const rewards = await RewardModel.getAll();
    return sendSuccess(res, rewards, 'Rewards and recognitions retrieved.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to load rewards.', 500);
  }
};

export const createReward = async (req, res) => {
  try {
    const { employeeId, awardTitle, title, category, dateGranted, date, citation, description } =
      req.body || {};
    const resolvedTitle = awardTitle || title;
    if (!employeeId || !resolvedTitle) {
      return sendError(res, 'employeeId and awardTitle are required.', 400);
    }
    const reward = await RewardModel.add({
      employeeId,
      awardTitle: resolvedTitle,
      category,
      dateGranted: dateGranted || date,
      citation: citation || description,
    });
    return sendSuccess(res, reward, 'Reward granted successfully.', 201);
  } catch (err) {
    return sendError(res, err.message || 'Unable to grant reward.', err.statusCode || 400);
  }
};

export const deleteReward = async (req, res) => {
  try {
    const deleted = await RewardModel.delete(req.params.id);
    if (!deleted) {
      return sendError(res, `Reward "${req.params.id}" not found.`, 404);
    }
    return sendSuccess(res, null, 'Reward removed successfully.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to delete reward.', 500);
  }
};

export const getDiscipline = async (_req, res) => {
  try {
    const discipline = await DisciplineModel.getAll();
    return sendSuccess(res, discipline, 'Disciplinary records retrieved.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to load disciplinary records.', 500);
  }
};

export const createDiscipline = async (req, res) => {
  try {
    const {
      employeeId,
      offence,
      violation,
      penaltyType,
      sanction,
      actionDate,
      date,
      notes,
      description,
      status,
    } = req.body || {};
    const resolvedOffence = offence || violation;
    const resolvedPenalty = penaltyType || sanction;
    if (!employeeId || !resolvedOffence || !resolvedPenalty) {
      return sendError(res, 'employeeId, offence, and penaltyType are required.', 400);
    }
    const dis = await DisciplineModel.add({
      employeeId,
      offence: resolvedOffence,
      penaltyType: resolvedPenalty,
      actionDate: actionDate || date,
      notes: notes || description,
      status,
    });
    return sendSuccess(res, dis, 'Disciplinary action recorded.', 201);
  } catch (err) {
    return sendError(res, err.message || 'Unable to record disciplinary action.', err.statusCode || 400);
  }
};

export const deleteDiscipline = async (req, res) => {
  try {
    const deleted = await DisciplineModel.delete(req.params.id);
    if (!deleted) {
      return sendError(res, `Disciplinary record "${req.params.id}" not found.`, 404);
    }
    return sendSuccess(res, null, 'Disciplinary record removed.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to delete disciplinary record.', 500);
  }
};

export const getCareerHistory = async (req, res) => {
  try {
    const { employeeId } = req.query;
    const history = await CareerMilestoneModel.getAll(employeeId);
    return sendSuccess(res, history, 'Career progression history retrieved.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to load career history.', 500);
  }
};

export const promoteEmployee = async (req, res) => {
  try {
    const { employeeId, newGrade } = req.body || {};
    if (!employeeId || !newGrade) {
      return sendError(res, 'employeeId and newGrade are required.', 400);
    }
    const result = await CareerMilestoneModel.promoteEmployee(req.body);
    if (!result) {
      return sendError(res, `Employee "${employeeId}" not found.`, 404);
    }
    return sendSuccess(res, result, 'Employee promoted successfully.', 201);
  } catch (err) {
    return sendError(res, err.message || 'Unable to promote employee.', err.statusCode || 400);
  }
};
