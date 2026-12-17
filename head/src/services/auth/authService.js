import api from '../api/api.js';

function assertHeadDepartment(user) {
  const isHeadDept =
    user?.role === 'HEAD_DEPARTMENT' || user?.portalRole === 'Head Department';
  if (!user || !isHeadDept) {
    throw new Error('This portal is restricted to Head Department accounts.');
  }
  return user;
}

export async function signIn({ identifier, password }) {
  const { data } = await api.post('/auth/login', {
    identifier,
    password,
    portal: 'employee',
  });
  const user = assertHeadDepartment(data.user);
  if (data.token) {
    window.localStorage.setItem('hrms_head_token', data.token);
  }
  return user;
}

export async function restoreSession(signal) {
  try {
    const { data } = await api.get('/auth/session', { signal });
    return assertHeadDepartment(data.user);
  } catch (error) {
    if (error.response?.status === 401) {
      return null;
    }
    throw error;
  }
}

export async function signOut() {
  try {
    await api.post('/auth/logout');
  } catch (error) {
    if (error.response?.status !== 401) {
      throw error;
    }
  } finally {
    window.localStorage.removeItem('hrms_head_token');
  }
}

export async function changePassword({ currentPassword, newPassword }) {
  const { data } = await api.post('/auth/change-password', {
    currentPassword,
    newPassword,
  });
  if (data.token) {
    window.localStorage.setItem('hrms_head_token', data.token);
  }
  return assertHeadDepartment(data.user);
}
