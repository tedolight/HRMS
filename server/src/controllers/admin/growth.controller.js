import { dataStore, publicEmployee } from '../../models/dataStore.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';
import { dateInEastAfrica, isDateOnly } from '../../utils/leaveDates.js';
import { submissionError } from '../../utils/employeeSubmission.js';

// --- REWARDS & RECOGNITIONS ---
export const getRewards = async (_req, res) => {
  const rewards = await dataStore.withSnapshot(() => dataStore.getRewards(), { refreshGrowth: true });
  return sendSuccess(res, rewards, 'Rewards and recognitions retrieved.');
};

export const createReward = async (req, res) => {
  const { employeeId, awardTitle, title, category, dateGranted, date, citation, description } = req.body;
  const resolvedTitle = awardTitle || title;
  if (!employeeId || !resolvedTitle) {
    return sendError(res, 'employeeId and awardTitle are required.', 400);
  }

  const reward = await dataStore.change(() => {
    const employee = dataStore.getEmployeeById(employeeId);
    if (!employee) throw submissionError('Employee not found.', 404);
    return dataStore.addReward({
      employeeId: employee.id,
      employeeName: employee.name,
      department: employee.department,
      awardTitle: resolvedTitle,
      category,
      dateGranted: dateGranted || date,
      citation: citation || description,
    });
  }, { refreshGrowth: true });

  return sendSuccess(res, reward, 'Reward granted successfully.', 201);
};

export const deleteReward = async (req, res) => {
  const deleted = await dataStore.change(() => dataStore.deleteReward(req.params.id), { refreshGrowth: true });
  if (!deleted) {
    return sendError(res, `Reward "${req.params.id}" not found.`, 404);
  }
  return sendSuccess(res, null, 'Reward removed successfully.');
};

// --- DISCIPLINE & PENALTIES ---
export const getDiscipline = async (_req, res) => {
  const discipline = await dataStore.withSnapshot(() => dataStore.getDiscipline(), { refreshGrowth: true });
  return sendSuccess(res, discipline, 'Disciplinary records retrieved.');
};

export const createDiscipline = async (req, res) => {
  const { employeeId, offence, violation, penaltyType, sanction, actionDate, date, notes, description, status } = req.body;
  const resolvedOffence = offence || violation;
  const resolvedPenalty = penaltyType || sanction;
  if (!employeeId || !resolvedOffence || !resolvedPenalty) {
    return sendError(res, 'employeeId, offence, and penaltyType are required.', 400);
  }

  const dis = await dataStore.change(() => {
    const employee = dataStore.getEmployeeById(employeeId);
    if (!employee) throw submissionError('Employee not found.', 404);
    return dataStore.addDiscipline({
      employeeId: employee.id,
      employeeName: employee.name,
      department: employee.department,
      offence: resolvedOffence,
      penaltyType: resolvedPenalty,
      actionDate: actionDate || date,
      notes: notes || description,
      status,
    });
  }, { refreshGrowth: true });

  return sendSuccess(res, dis, 'Disciplinary action recorded.', 201);
};

export const deleteDiscipline = async (req, res) => {
  const deleted = await dataStore.change(() => dataStore.deleteDiscipline(req.params.id), { refreshGrowth: true });
  if (!deleted) {
    return sendError(res, `Disciplinary record "${req.params.id}" not found.`, 404);
  }
  return sendSuccess(res, null, 'Disciplinary record removed.');
};

// --- CAREER TRACKING ---
export const getCareerHistory = (req, res) => {
  const { employeeId } = req.query;
  const history = dataStore.getCareerRecords(employeeId);
  return sendSuccess(res, history, 'Career progression history retrieved.');
};

const milestoneTypes = ['PROMOTION', 'STEP_INCREMENT', 'GRADE_CHANGE', 'AWARD_MILESTONE'];

export const createCareerMilestone = async (req, res) => {
  const { employeeId, milestoneType, newGrade, effectiveDate, description } = req.body || {};
  if (typeof employeeId !== 'string' || !milestoneTypes.includes(milestoneType) ||
      typeof newGrade !== 'string' || !newGrade.trim() || typeof effectiveDate !== 'string') {
    return sendError(res, 'Employee, milestone type, target grade, and effective date are required.', 400);
  }
  if (!isDateOnly(effectiveDate) || effectiveDate < '1900-01-01' || effectiveDate > '2100-12-31') {
    return sendError(res, 'Enter a valid effective date.', 400);
  }
  if (newGrade.trim().length > 200) return sendError(res, 'Target grade must be 200 characters or fewer.', 400);
  if (description != null && (typeof description !== 'string' || description.trim().length > 5000)) {
    return sendError(res, 'Description must be 5,000 characters or fewer.', 400);
  }
  const record = await dataStore.change(() => {
    const employee = dataStore.getEmployeeById(employeeId);
    if (!employee) throw submissionError('Employee not found.', 404);
    return dataStore.addCareerRecord({
      employeeId: employee.id,
      employeeName: employee.name,
      milestoneType,
      previousGrade: employee.grade,
      newGrade: newGrade.trim(),
      effectiveDate,
      description: description?.trim() || '',
      status: effectiveDate > dateInEastAfrica(Date.now()) ? 'SCHEDULED' : 'HISTORICAL',
    });
  });
  return sendSuccess(res, record, 'Career milestone saved.', 201);
};

export const cancelCareerMilestone = async (req, res) => {
  const record = await dataStore.change(() => {
    const milestone = dataStore.getCareerRecords().find((entry) => String(entry.id) === req.params.id);
    if (!milestone) throw submissionError('Career milestone not found.', 404);
    if (milestone.status !== 'SCHEDULED') throw submissionError('Only scheduled milestones can be cancelled.', 409);
    milestone.status = 'CANCELLED';
    return milestone;
  });
  return sendSuccess(res, record, 'Career milestone cancelled.');
};

export const promoteEmployee = async (req, res) => {
  const { employeeId, newGrade, newSalary, approvedBy, effectiveDate } = req.body;
  if (!employeeId || !newGrade) {
    return sendError(res, 'employeeId and newGrade are required.', 400);
  }

  const promotion = await dataStore.change(() => {
    const employee = dataStore.getEmployeeById(employeeId);
    if (!employee) throw submissionError(`Employee "${employeeId}" not found.`, 404);
    const salary = Number(newSalary) || employee.basicSalary;
    const updated = dataStore.updateEmployee(employeeId, { grade: newGrade, basicSalary: salary });
    const record = dataStore.addCareerRecord({
      employeeId,
      employeeName: employee.name,
      eventType: 'Promotion',
      previousGrade: employee.grade,
      newGrade,
      previousSalary: employee.basicSalary,
      newSalary: salary,
      effectiveDate: effectiveDate || new Date().toISOString().split('T')[0],
      approvedBy: approvedBy || 'Executive Committee',
    });
    return { employee: publicEmployee(updated.employee), careerRecord: record };
  });
  return sendSuccess(res, promotion, 'Employee promoted successfully.');
};

