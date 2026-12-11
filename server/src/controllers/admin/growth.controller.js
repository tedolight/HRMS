import { dataStore } from '../../database/dataStore.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

// --- REWARDS & RECOGNITIONS ---
export const getRewards = (req, res) => {
  const rewards = dataStore.getRewards();
  return sendSuccess(res, rewards, 'Rewards and recognitions retrieved.');
};

export const createReward = (req, res) => {
  const { employeeId, awardTitle, title, category, dateGranted, date, citation, description } = req.body;
  const resolvedTitle = awardTitle || title;
  if (!employeeId || !resolvedTitle) {
    return sendError(res, 'employeeId and awardTitle are required.', 400);
  }

  const employee = dataStore.getEmployeeById(employeeId);
  const reward = dataStore.addReward({
    employeeId,
    employeeName: employee ? employee.name : 'Staff Member',
    department: employee ? employee.department : 'General IT',
    awardTitle: resolvedTitle,
    category,
    dateGranted: dateGranted || date,
    citation: citation || description,
  });

  return sendSuccess(res, reward, 'Reward granted successfully.', 201);
};

export const deleteReward = (req, res) => {
  const deleted = dataStore.deleteReward(req.params.id);
  if (!deleted) {
    return sendError(res, `Reward "${req.params.id}" not found.`, 404);
  }
  return sendSuccess(res, null, 'Reward removed successfully.');
};

// --- DISCIPLINE & PENALTIES ---
export const getDiscipline = (req, res) => {
  const discipline = dataStore.getDiscipline();
  return sendSuccess(res, discipline, 'Disciplinary records retrieved.');
};

export const createDiscipline = (req, res) => {
  const { employeeId, offence, violation, penaltyType, sanction, actionDate, date, notes, description, status } = req.body;
  const resolvedOffence = offence || violation;
  const resolvedPenalty = penaltyType || sanction;
  if (!employeeId || !resolvedOffence || !resolvedPenalty) {
    return sendError(res, 'employeeId, offence, and penaltyType are required.', 400);
  }

  const employee = dataStore.getEmployeeById(employeeId);
  const dis = dataStore.addDiscipline({
    employeeId,
    employeeName: employee ? employee.name : 'Staff Member',
    department: employee ? employee.department : 'General IT',
    offence: resolvedOffence,
    penaltyType: resolvedPenalty,
    actionDate: actionDate || date,
    notes: notes || description,
    status,
  });

  return sendSuccess(res, dis, 'Disciplinary action recorded.', 201);
};

export const deleteDiscipline = (req, res) => {
  const deleted = dataStore.deleteDiscipline(req.params.id);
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

export const promoteEmployee = (req, res) => {
  const {
    employeeId,
    newGrade,
    previousGrade: bodyPrevGrade,
    newSalary,
    approvedBy,
    effectiveDate,
    milestoneType,
    eventType,
    description,
    status,
  } = req.body;
  if (!employeeId || !newGrade) {
    return sendError(res, 'employeeId and newGrade are required.', 400);
  }

  const employee = dataStore.getEmployeeById(employeeId);
  if (!employee) {
    return sendError(res, `Employee "${employeeId}" not found.`, 404);
  }

  const previousGrade = bodyPrevGrade || employee.grade;
  const previousSalary = employee.basicSalary;

  // Update employee profile unless scheduled for a future date
  if (status !== 'SCHEDULED') {
    dataStore.updateEmployee(employeeId, {
      grade: newGrade,
      basicSalary: Number(newSalary) || previousSalary,
    });
  }

  // Log career record
  const rec = dataStore.addCareerRecord({
    employeeId,
    employeeName: employee.name,
    milestoneType: milestoneType || 'PROMOTION',
    eventType: eventType || milestoneType || 'Promotion',
    previousGrade,
    newGrade,
    previousSalary,
    newSalary: Number(newSalary) || previousSalary,
    effectiveDate: effectiveDate || new Date().toISOString().split('T')[0],
    description: description || '',
    status: status || 'COMPLETED',
    approvedBy: approvedBy || 'Executive Committee',
  });

  return sendSuccess(res, { employee: dataStore.getEmployeeById(employeeId), careerRecord: rec }, 'Employee promoted successfully.', 201);
};

