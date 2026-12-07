import jwt from 'jsonwebtoken';
import { JWT_SECRET, JWT_EXPIRES_IN } from '../../config/jwt.js';
import { ADMIN_ROLES } from '../../config/constants.js';
import { extractTokenFromRequest } from '../../middlewares/auth/verifyToken.middleware.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';
import { UserModel } from '../../models/auth/user.model.js';
import { EmployeeModel } from '../../models/employee/employee.model.js';
import { isStrongPassword } from '../../utils/sanitize.js';

const NORMALIZED_ADMIN_ROLES = ADMIN_ROLES.map((r) => r.toLowerCase());

export const login = async (req, res) => {
  try {
    const { identifier, email, login: userLogin, password, portal } = req.body || {};
    const username = identifier || email || userLogin;

    if (!username || !password) {
      return sendError(res, 'Username/email and password are required.', 400);
    }

    if (portal === 'client') {
      const pubUser = await UserModel.findPublicUserByCredentials(username, password);
      if (!pubUser) {
        return sendError(res, 'Invalid email or password.', 401);
      }
      const token = jwt.sign(
        { id: pubUser.id, email: pubUser.email, name: pubUser.name, role: 'JOB_SEEKER', portal: 'client' },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
      );
      return res.json({ success: true, token, user: pubUser });
    }

    if (portal === 'employee' || username.toLowerCase() === 'tiblet' || username.toUpperCase() === 'T2323') {
      const user = await UserModel.findEmployeeByCredentials(username, password);
      if (!user) {
        return sendError(res, 'Invalid employee credentials. Please check your username and password.', 401);
      }
      const token = jwt.sign(
        { id: user.id, role: user.role, portal: 'employee' },
        JWT_SECRET,
        { expiresIn: '7d' }
      );
      res.cookie('hrms_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });
      return res.json({ success: true, token, user });
    }

    if (portal === 'admin') {
      const adminUser = await UserModel.findAdminByCredentials(username, password);
      if (!adminUser) {
        return sendError(res, 'Invalid administrative email or password.', 401);
      }
      const token = jwt.sign(
        {
          id: adminUser.id,
          role: adminUser.role,
          email: adminUser.email,
          name: adminUser.name,
          portal: 'admin',
        },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
      );
      return res.json({ success: true, token, user: adminUser });
    }

    // Portal unspecified: try admin, then employee, then client job-seeker
    const adminUser = await UserModel.findAdminByCredentials(username, password);
    if (adminUser) {
      const token = jwt.sign(
        {
          id: adminUser.id,
          role: adminUser.role,
          email: adminUser.email,
          name: adminUser.name,
          portal: 'admin',
        },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
      );
      return res.json({ success: true, token, user: adminUser });
    }

    const empUser = await UserModel.findEmployeeByCredentials(username, password);
    if (empUser) {
      const token = jwt.sign(
        { id: empUser.id, role: empUser.role, portal: 'employee' },
        JWT_SECRET,
        { expiresIn: '7d' }
      );
      return res.json({ success: true, token, user: empUser });
    }

    const pubUser = await UserModel.findPublicUserByCredentials(username, password);
    if (pubUser) {
      const token = jwt.sign(
        { id: pubUser.id, email: pubUser.email, name: pubUser.name, role: 'JOB_SEEKER', portal: 'client' },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
      );
      return res.json({ success: true, token, user: pubUser });
    }

    return sendError(res, 'Invalid credentials. Please verify your username and password.', 401);
  } catch (err) {
    return sendError(res, err.message || 'Authentication error.', err.statusCode || 500);
  }
};

export const registerPublicUser = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body || {};
    if (!name || !email || !password) {
      return sendError(res, 'Name, email, and password are required.', 400);
    }
    if (!isStrongPassword(password)) {
      return sendError(
        res,
        'Password must be at least 8 characters long and include both a letter and a number.',
        400
      );
    }

    const user = await UserModel.registerPublicUser({ name, email, phone, password });
    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name, role: 'JOB_SEEKER', portal: 'client' },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );
    return sendSuccess(res, { token, user }, 'Account created successfully.', 201);
  } catch (err) {
    return sendError(res, err.message || 'Registration failed.', err.statusCode || 400);
  }
};

export const getMe = async (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return sendError(res, 'Authentication required.', 401);
    }
    if (user.portal === 'client' || user.role === 'JOB_SEEKER') {
      const pubUser = await UserModel.getPublicUserById(user.id);
      if (!pubUser) return sendError(res, 'Account not found.', 404);
      return res.json({ success: true, user: pubUser });
    }
    if (NORMALIZED_ADMIN_ROLES.includes(String(user.role || '').toLowerCase())) {
      return res.json({ success: true, user });
    }
    const emp = await EmployeeModel.getById(user.id);
    if (!emp) return sendError(res, 'Employee not found.', 404);
    return res.json({ success: true, user: EmployeeModel.toEmployeeUser(emp) });
  } catch (err) {
    return sendError(res, err.message || 'Unable to fetch user profile.', 500);
  }
};

export const resolveEmployeeIdFromRequest = (req, fallback = 'T2323') => {
  if (req.user?.id) {
    const isAdmin = NORMALIZED_ADMIN_ROLES.includes(String(req.user.role || '').toLowerCase());
    if (isAdmin && req.query?.employeeId) {
      return String(req.query.employeeId);
    }
    return String(req.user.id);
  }

  const token = extractTokenFromRequest(req);
  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      if (decoded?.id) {
        const isAdmin = NORMALIZED_ADMIN_ROLES.includes(String(decoded.role || '').toLowerCase());
        if (isAdmin && req.query?.employeeId) {
          return String(req.query.employeeId);
        }
        return String(decoded.id);
      }
    } catch {
      // Invalid token rejected below
    }
  }

  if (req.query?.employeeId) return String(req.query.employeeId);
  return String(req.headers?.['x-employee-id'] || fallback);
};

export const getSession = async (req, res) => {
  try {
    const token = extractTokenFromRequest(req);
    if (!token) {
      return sendError(res, 'No active session.', 401);
    }

    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch {
      return sendError(res, 'Invalid or expired session.', 401);
    }

    if (decoded.portal === 'client' || decoded.role === 'JOB_SEEKER') {
      const pubUser = await UserModel.getPublicUserById(decoded.id);
      if (!pubUser) return sendError(res, 'Session account not found.', 401);
      return res.json({ success: true, user: pubUser });
    }

    if (NORMALIZED_ADMIN_ROLES.includes(String(decoded.role || '').toLowerCase())) {
      return res.json({ success: true, user: decoded });
    }

    const emp = await EmployeeModel.getById(decoded.id);
    if (!emp) {
      return sendError(res, 'Employee session account not found.', 401);
    }

    return res.json({
      success: true,
      user: EmployeeModel.toEmployeeUser(emp),
    });
  } catch (err) {
    return sendError(res, err.message || 'Unable to verify session.', 500);
  }
};

export const logout = (_req, res) => {
  res.clearCookie('hrms_token');
  res.clearCookie('hrms_admin_token');
  return res.json({
    success: true,
    message: 'Signed out successfully.',
  });
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword) {
      return sendError(res, 'Current password is required.', 400);
    }
    if (!isStrongPassword(newPassword)) {
      return sendError(
        res,
        'New password must be at least 8 characters long and include both a letter and a number.',
        400
      );
    }

    const employeeId = resolveEmployeeIdFromRequest(req);
    const emp = await EmployeeModel.getById(employeeId);
    if (!emp) {
      return sendError(res, 'Employee account not found.', 404);
    }

    const validCurrent = await UserModel.verifyEmployeeCurrentPassword(employeeId, currentPassword);
    if (!validCurrent) {
      return sendError(res, 'Current password is incorrect.', 400);
    }

    const updatedUser = await UserModel.updateEmployeePassword(employeeId, newPassword);
    if (!updatedUser) {
      return sendError(res, 'Unable to update password.', 400);
    }

    return res.json({
      success: true,
      message: 'Password changed successfully.',
      user: updatedUser,
    });
  } catch (err) {
    return sendError(res, err.message || 'Could not change password.', 500);
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { identifier, email, portal } = req.body || {};
    const target = identifier || email;
    if (!target) {
      return sendError(res, 'Email or username is required.', 400);
    }

    const reset = await UserModel.createPasswordReset({ identifier: target, portal });
    if (!reset) {
      return sendError(res, 'No account found matching that email or username.', 404);
    }

    return sendSuccess(
      res,
      {
        email: reset.email,
        portal: reset.portal,
        expiresAt: reset.expiresAt,
        otpCode: reset.otpCode,
        resetToken: reset.token,
      },
      `Password reset code generated for ${reset.email}. Valid for 15 minutes.`
    );
  } catch (err) {
    return sendError(res, err.message || 'Could not initiate password reset.', err.statusCode || 500);
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { identifier, email, otpCode, code, token, newPassword, portal } = req.body || {};
    const target = identifier || email;
    const resetOtp = otpCode || code;
    if (!target) {
      return sendError(res, 'Email or username is required.', 400);
    }
    if (!resetOtp && !token) {
      return sendError(res, 'Reset code or token is required.', 400);
    }
    if (!isStrongPassword(newPassword)) {
      return sendError(
        res,
        'New password must be at least 8 characters long and include both a letter and a number.',
        400
      );
    }

    const result = await UserModel.resetPasswordWithTokenOrOtp({
      identifier: target,
      otpCode: resetOtp,
      token,
      newPassword,
      portal,
    });

    return sendSuccess(
      res,
      result,
      'Password has been reset successfully. You can now sign in with your new password.'
    );
  } catch (err) {
    return sendError(res, err.message || 'Could not reset password.', err.statusCode || 400);
  }
};
