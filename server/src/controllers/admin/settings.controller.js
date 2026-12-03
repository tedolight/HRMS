import { dataStore } from '../../database/dataStore.js';
import { sendSuccess } from '../../utils/apiResponse.js';

export const getSettings = (req, res) => {
  const settings = dataStore.getSettings();
  return sendSuccess(res, settings, 'System settings retrieved.');
};

export const updateSettings = (req, res) => {
  const updated = dataStore.updateSettings(req.body);
  return sendSuccess(res, updated, 'System settings updated successfully.');
};
