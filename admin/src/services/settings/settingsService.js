import api from '../api/api';
import useAdminStore from '../../store';

export const settingsService = {
  getSettings: async () => {
    try {
      return await api.get('/admin/settings');
    } catch {
      return useAdminStore.getState().settings;
    }
  },

  updateSettings: async (settingsData) => {
    try {
      return await api.put('/admin/settings', settingsData);
    } catch {
      useAdminStore.getState().updateSettings(settingsData);
      return settingsData;
    }
  },
};

export default settingsService;
