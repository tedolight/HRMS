import api from '../api/api';

export const getNotifications = async () => api.get('/notifications');
export const markAsRead = async (id) => api.put(`/notifications/${id}/read`);
export default { getNotifications, markAsRead };

