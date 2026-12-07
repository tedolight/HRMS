import { api } from '../auth/authService';

export async function getDepartments() {
  try {
    const { data } = await api.get('/client/departments');
    return { success: true, data: data.departments || data };
  } catch (error) {
    const message =
      error.response?.data?.message || 'Failed to fetch departments.';
    return { success: false, error: message };
  }
}

export async function getServices() {
  try {
    const { data } = await api.get('/client/services');
    return { success: true, data: data.services || data };
  } catch (error) {
    const message =
      error.response?.data?.message || 'Failed to fetch services.';
    return { success: false, error: message };
  }
}

export async function getDocuments() {
  try {
    const { data } = await api.get('/client/documents');
    return { success: true, data: data.documents || data };
  } catch (error) {
    const message =
      error.response?.data?.message || 'Failed to fetch documents.';
    return { success: false, error: message };
  }
}
