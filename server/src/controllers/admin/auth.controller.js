import jwt from 'jsonwebtoken';
import { JWT_SECRET, JWT_EXPIRES_IN } from '../../config/jwt.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';
import { UserModel } from '../../models/auth/user.model.js';

export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return sendError(res, 'Email and password are required.', 400);
    }

    const user = await UserModel.findAdminByCredentials(email, password);
    if (!user) {
      return sendError(res, 'Invalid administrative email or password.', 401);
    }

    const payload = {
      id: user.id,
      userId: user.userId,
      email: user.email,
      name: user.name,
      role: user.role,
      department: user.department || 'Executive Governance',
      portal: 'admin',
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    res.cookie('hrms_admin_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 8 * 60 * 60 * 1000,
    });

    return sendSuccess(res, { token, user: payload }, 'Admin authenticated successfully.');
  } catch (err) {
    return sendError(res, err.message || 'Authentication failed.', 500);
  }
};

export const getAdminProfile = async (req, res) => {
  const admin = req.user || {};
  return sendSuccess(
    res,
    {
      id: admin.id || 'ADM-001',
      name: admin.name || 'HR Administrator',
      email: admin.email || 'admin@hadiya.gov.et',
      role: admin.role || 'HR_MANAGER',
      department: admin.department || 'Executive Governance',
      office: 'Kebele 02, Hossana, Central Ethiopia Regional State',
    },
    'Admin profile retrieved.'
  );
};
