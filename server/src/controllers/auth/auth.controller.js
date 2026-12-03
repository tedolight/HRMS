import jwt from 'jsonwebtoken';
import { dataStore } from '../../database/dataStore.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

const JWT_SECRET = process.env.JWT_SECRET || 'hadiya-hrms-unified-secret-key-2026';

export const login = (req, res) => {
  const { identifier, email, login: userLogin, password, portal } = req.body;
  const username = identifier || email || userLogin;

  if (!username || !password) {
    return sendError(res, 'Username/email and password are required.', 400);
  }

  // Check if this is an employee login
  if (portal === 'employee' || username.toLowerCase() === 'tiblet' || username === 'T2323') {
    const user = dataStore.findEmployeeUser(username, password);
    if (!user) {
      return sendError(res, 'Invalid employee credentials. Please check your username and password.', 401);
    }

    const token = jwt.sign(
      { id: user.id, role: user.role, portal: 'employee' },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Set cookie as well for browsers that use credentials
    res.cookie('hrms_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.json({
      success: true,
      token,
      user,
    });
  }

  // Otherwise check admin login
  const adminUser = dataStore.findAdminUser(username, password);
  if (adminUser) {
    const token = jwt.sign(
      { id: adminUser.id, role: adminUser.role, email: adminUser.email, portal: 'admin' },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    return res.json({
      success: true,
      token,
      user: adminUser,
    });
  }

  // Fallback check employee even if portal not explicitly set
  const empUser = dataStore.findEmployeeUser(username, password);
  if (empUser) {
    const token = jwt.sign(
      { id: empUser.id, role: empUser.role, portal: 'employee' },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    return res.json({
      success: true,
      token,
      user: empUser,
    });
  }

  return sendError(res, 'Invalid credentials. Please verify your username and password.', 401);
};

export const resolveEmployeeIdFromRequest = (req, fallback = 'T2323') => {
  if (req.query?.employeeId) return String(req.query.employeeId);
  if (req.user?.id) return String(req.user.id);

  const rawCookieToken = req.headers.cookie
    ?.split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith('hrms_token='))
    ?.slice('hrms_token='.length);

  const token =
    req.headers.authorization?.replace(/^Bearer\s+/, '') ||
    req.cookies?.hrms_token ||
    rawCookieToken;

  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      if (decoded.id) return String(decoded.id);
    } catch {
      // keep x-employee-id fallback
    }
  }
  return String(req.headers['x-employee-id'] || fallback);
};

export const getSession = (req, res) => {
  const employeeId = resolveEmployeeIdFromRequest(req);

  const emp = (dataStore.data.employees || []).find((e) => String(e.id) === String(employeeId)) || {
    id: 'T2323',
    name: 'Tedwodros Kifle',
    email: 'tiblet',
    department: 'Cybersecurity & Quality Assurance',
    grade: 'Grade II (Associate)',
    basicSalary: 11200,
    status: 'Active',
  };

  const user = dataStore.mapToEmployeeUser(emp);
  return res.json({
    success: true,
    user,
  });
};

export const logout = (_req, res) => {
  res.clearCookie('hrms_token');
  return res.json({
    success: true,
    message: 'Signed out successfully.',
  });
};

export const changePassword = (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!newPassword || newPassword.length < 6) {
    return sendError(res, 'New password must be at least 6 characters.', 400);
  }

  const employeeId = resolveEmployeeIdFromRequest(req);
  const emp = (dataStore.data.employees || []).find((e) => String(e.id) === String(employeeId));
  if (!emp) {
    return sendError(res, 'Employee account not found.', 404);
  }

  const isCurrentValid =
    currentPassword === 'HRMS-demo-2026' ||
    (emp.password && emp.password === currentPassword);
  if (!isCurrentValid) {
    return sendError(res, 'Current password is incorrect.', 400);
  }

  const updatedUser = dataStore.updateEmployeePassword(employeeId, newPassword);
  if (!updatedUser) {
    return sendError(res, 'Unable to update password.', 400);
  }

  return res.json({
    success: true,
    message: 'Password changed successfully.',
    user: updatedUser,
  });
};
