import { SettingsModel } from '../../models/attendance/attendanceSetting.model.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

export const getSettings = async (_req, res) => {
  try {
    const settings = await SettingsModel.getGeneralSettings();
    return sendSuccess(res, settings, 'System settings retrieved.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to retrieve settings.', 500);
  }
};

export const updateSettings = async (req, res) => {
  try {
    const updated = await SettingsModel.updateGeneralSettings(req.body);
    return sendSuccess(res, updated, 'System settings updated successfully.');
  } catch (err) {
    return sendError(res, err.message || 'Unable to update settings.', 400);
  }
};
