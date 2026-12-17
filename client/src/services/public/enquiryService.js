import { api } from '../auth/authService';

export async function submitEnquiry(data) {
  try {
    const { data: response } = await api.post('/client/enquiries', data);
    return { success: true, data: response.data };
  } catch (error) {
    const response = error.response?.data;
    const message =
      response?.errors?.[0]?.msg || response?.message || 'Unable to send your enquiry. Please try again.';
    return { success: false, error: message };
  }
}
