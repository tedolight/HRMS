import { sendError } from '../../utils/apiResponse.js';

export const checkRole = (...allowedRoles) => {
  const normalizedAllowed = allowedRoles.map((r) => String(r).trim().toLowerCase());

  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 'Authentication required.', 401);
    }

    const userRole = String(req.user.role || '').trim().toLowerCase();
    if (!normalizedAllowed.includes(userRole)) {
      return sendError(res, 'Access denied. Insufficient permissions for this resource.', 403);
    }

    return next();
  };
};

export default checkRole;
