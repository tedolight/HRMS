import api from '../api/api';
import useAdminStore from '../../store';

export const recruitmentService = {
  getJobs: async () => {
    try {
      return await api.get('/admin/recruitment/jobs');
    } catch {
      return useAdminStore.getState().jobs;
    }
  },

  createJob: async (jobData) => {
    try {
      return await api.post('/admin/recruitment/jobs', jobData);
    } catch {
      useAdminStore.getState().addJob(jobData);
      return jobData;
    }
  },

  updateJob: async (id, updated) => {
    try {
      return await api.put(`/admin/recruitment/jobs/${id}`, updated);
    } catch {
      useAdminStore.getState().updateJob(id, updated);
      return { id, ...updated };
    }
  },

  deleteJob: async (id) => {
    try {
      return await api.delete(`/admin/recruitment/jobs/${id}`);
    } catch {
      useAdminStore.getState().deleteJob(id);
      return { success: true, id };
    }
  },

  getApplicants: async (jobId) => {
    try {
      return await api.get(`/admin/recruitment/applications`, { params: { jobId } });
    } catch {
      const all = useAdminStore.getState().applicants;
      return jobId ? all.filter((a) => a.jobId === jobId) : all;
    }
  },

  updateApplicantStage: async (id, stage, status) => {
    try {
      return await api.patch(`/admin/recruitment/applications/${id}/decision`, { stage, status });
    } catch {
      useAdminStore.getState().updateApplicantStage(id, stage, status);
      return { success: true, id, stage, status };
    }
  },
};

export default recruitmentService;
