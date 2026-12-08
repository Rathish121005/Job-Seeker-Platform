import api from './api';

const applicationService = {
  applyToJob: async (jobId, payload) => {
    const response = await api.post(`/applications/${jobId}`, payload);
    return response.data;
  },

  getMyApplications: async (params = {}) => {
    const cleanParams = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && String(value).trim() !== '') {
        cleanParams[key] = value;
      }
    });
    const response = await api.get('/applications/my', { params: cleanParams });
    return response.data;
  },

  getApplicationById: async (applicationId) => {
    const response = await api.get(`/applications/${applicationId}`);
    return response.data;
  },

  getApplicationStatus: async (applicationId) => {
    const response = await api.get(`/applications/${applicationId}/status`);
    return response.data;
  },
};

export default applicationService;
