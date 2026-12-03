import { dataStore } from '../../database/dataStore.js';
import { sendSuccess, sendError } from '../../utils/apiResponse.js';

export const adminLogin = (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return sendError(res, 'Email and password are required.', 400);
  }

  // Support demo credentials and registered admin users
  const cleanEmail = email.trim().toLowerCase();
  const isDemo =
    (cleanEmail === 'admin@hadiya.gov.et' ||
     cleanEmail === 'admin@hadiyast.gov.et' ||
     cleanEmail === 'admin') &&
    password === 'HRMS-demo-2026';

  const user = dataStore.findAdminUser(email, password) || (isDemo ? {
    id: 'ADM-001',
    name: 'Ato Besufekad Ermias',
    email: 'admin@hadiya.gov.et',
    role: 'HR Admin',
    department: 'Executive Direction',
  } : null);

  if (!user) {
    return sendError(res, 'Invalid credentials. For demo access use admin@hadiya.gov.et / HRMS-demo-2026', 401);
  }

  const token = `adm_token_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

  return sendSuccess(
    res,
    {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
      },
    },
    'Admin authenticated successfully.'
  );
};

export const getAdminProfile = (req, res) => {
  return sendSuccess(
    res,
    {
      id: 'ADM-001',
      name: 'Ato Besufekad Ermias',
      email: 'admin@hadiya.gov.et',
      role: 'HR Admin',
      department: 'Executive Governance',
      office: 'Kebele 02, Hossana, Central Ethiopia Regional State',
    },
    'Admin profile retrieved.'
  );
};

