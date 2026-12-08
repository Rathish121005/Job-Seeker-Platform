import api from './api';

const jobService = {
  getJobs: async (params = {}) => {
    const cleanParams = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && String(value).trim() !== '') {
        cleanParams[key] = value;
      }
    });
    const response = await api.get('/jobs', { params: cleanParams });
    return response.data;
  },

  getFeaturedJobs: async () => {
    const response = await api.get('/jobs/featured');
    return response.data;
  },

  getRecommendedJobs: async () => {
    const response = await api.get('/jobs/recommended');
    return response.data;
  },

  getRecentlyViewedJobs: async () => {
    const response = await api.get('/jobs/recently-viewed');
    return response.data;
  },

  getPreferences: async () => {
    const response = await api.get('/jobs/preferences');
    return response.data;
  },

  updatePreferences: async (preferences) => {
    const response = await api.put('/jobs/preferences', preferences);
    return response.data;
  },

  getJobById: async (jobId) => {
    const response = await api.get(`/jobs/${jobId}`);
    return response.data;
  },

  getRelatedJobs: async (jobId) => {
    const response = await api.get(`/jobs/${jobId}/related`);
    return response.data;
  },
};

export default jobService;
