import { resolveEmployeeIdFromRequest } from '../auth/auth.controller.js';
import { EmployeeModel } from '../../models/employee/employee.model.js';
import { sendError } from '../../utils/apiResponse.js';
import { isSafeUrlOrPath } from '../../utils/sanitize.js';

export const getProfile = async (req, res) => {
  try {
    const employeeId = resolveEmployeeIdFromRequest(req);
    const data = await EmployeeModel.getProfile(employeeId);
    if (!data) {
      return sendError(res, 'Employee account not found.', 404);
    }
    return res.json(data);
  } catch (err) {
    return sendError(res, err.message || 'Unable to load profile.', err.statusCode || 500);
  }
};

export const updatePhoto = async (req, res) => {
  try {
    const employeeId = resolveEmployeeIdFromRequest(req);
    const photoUrl = req.uploadedFile?.url || req.body?.photoUrl || null;
    if (!photoUrl) {
      return sendError(res, 'A valid photo file or URL is required.', 400);
    }
    if (!isSafeUrlOrPath(photoUrl, { allowDataImage: true })) {
      return sendError(res, 'Unsupported or unsafe photo URL.', 400);
    }
    const updated = await EmployeeModel.updatePhoto(employeeId, {
      photoUrl,
      buffer: req.uploadedFile?.buffer || null,
      mimeType: req.uploadedFile?.mimeType || null,
      originalName: req.uploadedFile?.originalName || null,
    });
    if (!updated) {
      return sendError(res, 'Employee account not found.', 404);
    }
    return res.json(updated);
  } catch (err) {
    return sendError(res, err.message || 'Unable to update photo.', err.statusCode || 500);
  }
};

export const deletePhoto = async (req, res) => {
  try {
    const employeeId = resolveEmployeeIdFromRequest(req);
    const updated = await EmployeeModel.updatePhoto(employeeId, { photoUrl: null });
    if (!updated) {
      return sendError(res, 'Employee account not found.', 404);
    }
    return res.json(updated);
  } catch (err) {
    return sendError(res, err.message || 'Unable to delete photo.', err.statusCode || 500);
  }
};
