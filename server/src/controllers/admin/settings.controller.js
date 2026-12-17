import { dataStore } from '../../models/dataStore.js';
import { sendError, sendSuccess } from '../../utils/apiResponse.js';
import { isPublicLogo, publicEmailPattern, publicHelplinePattern } from '../../utils/publicProfile.js';

export const getSettings = (req, res) => {
  const settings = dataStore.getSettings();
  return sendSuccess(res, settings, 'System settings retrieved.');
};

export const updateSettings = async (req, res) => {
  const changes = { ...req.body };
  const publicFields = [
    { key: 'companyName', label: 'Company name', limit: 150, required: true },
    { key: 'officeAddress', label: 'Office address', limit: 500 },
    { key: 'publicEmail', label: 'Public email', limit: 254, pattern: publicEmailPattern },
    { key: 'publicHelpline', label: 'Public helpline', limit: 40, pattern: publicHelplinePattern },
  ];
  for (const { key, label, limit, required, pattern } of publicFields) {
    if (!Object.hasOwn(changes, key)) continue;
    const value = typeof changes[key] === 'string' ? changes[key].trim() : null;
    if (value === null || (required && !value) || value.length > limit || (value && pattern && !pattern.test(value))) {
      return sendError(res, `Enter a valid ${label.toLowerCase()}.`, 400);
    }
    changes[key] = value;
  }
  if (Object.hasOwn(changes, 'logoUrl') && changes.logoUrl !== null && !isPublicLogo(changes.logoUrl)) {
    return sendError(res, 'Upload a PNG or JPG logo up to 2 MB.', 400);
  }
  const updated = await dataStore.change(() => dataStore.updateSettings(changes));
  return sendSuccess(res, updated, 'System settings updated successfully.');
};
