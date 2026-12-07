import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../../config/jwt.js';
import { sendError } from '../../utils/apiResponse.js';

export function extractTokenFromRequest(req) {
  const authHeader = req.headers?.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer && bearer !== 'null' && bearer !== 'undefined') {
      return bearer;
    }
  }

  if (req.cookies?.hrms_token) return req.cookies.hrms_token;
  if (req.cookies?.hrms_admin_token) return req.cookies.hrms_admin_token;

  const cookieHeader = req.headers?.cookie;
  if (typeof cookieHeader === 'string') {
    const cookies = cookieHeader.split(';').map((c) => c.trim());
    const empCookie = cookies.find((c) => c.startsWith('hrms_token='));
    if (empCookie) return decodeURIComponent(empCookie.slice('hrms_token='.length));
    const admCookie = cookies.find((c) => c.startsWith('hrms_admin_token='));
    if (admCookie) return decodeURIComponent(admCookie.slice('hrms_admin_token='.length));
  }

  return null;
}

export const verifyToken = (req, res, next) => {
  const token = extractTokenFromRequest(req);
  if (!token) {
    return sendError(res, 'Authentication required. Please sign in.', 401);
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    return next();
  } catch {
    return sendError(res, 'Invalid or expired authentication token.', 401);
  }
};

export default verifyToken;
