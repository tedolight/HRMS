import { dataStore } from '../../database/dataStore.js';
import { resolveEmployeeIdFromRequest } from '../auth/auth.controller.js';

export const getProfile = (req, res) => {
  const employeeId = resolveEmployeeIdFromRequest(req);
  const data = dataStore.getEmployeeProfile(employeeId);
  return res.json(data);
};

export const updatePhoto = (req, res) => {
  const employeeId = resolveEmployeeIdFromRequest(req);
  const data = dataStore.getEmployeeProfile(employeeId);
  return res.json(data);
};

export const deletePhoto = (req, res) => {
  const employeeId = resolveEmployeeIdFromRequest(req);
  const data = dataStore.getEmployeeProfile(employeeId);
  data.profile.photoUrl = null;
  return res.json(data);
};
