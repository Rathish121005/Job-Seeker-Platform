import api from './api';

const normalizeBlobError = async (error) => {
  if (error?.response?.data instanceof Blob && error.response.data.type?.includes('json')) {
    try {
      error.response.data = JSON.parse(await error.response.data.text());
    } catch {
      // Keep original error if blob is not valid JSON
    }
  }
  throw error;
};

const applicationService = {
  applyToJob: async (jobId, payload, resumeFile = null, onUploadProgress = undefined) => {
    if (resumeFile) {
      const formData = new FormData();
      formData.append('coverLetter', payload.coverLetter || '');
      if (payload.phone) formData.append('phone', payload.phone);
      if (payload.portfolioUrl) formData.append('portfolioUrl', payload.portfolioUrl);
      formData.append('resumeSource', 'custom');
      formData.append('resume', resumeFile);

      const response = await api.post(`/applications/${jobId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress,
      });
      return response.data;
    }

    const response = await api.post(`/applications/${jobId}`, {
      ...payload,
      resumeSource: 'profile',
    });
    return response.data;
  },

  previewTemporaryResume: async (file) => {
    const formData = new FormData();
    formData.append('resume', file);
    const response = await api.post('/applications/resume/preview', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data?.data;
  },

  previewApplicationResume: async (applicationId, mimeType) => {
    try {
      if (mimeType === 'application/pdf') {
        const response = await api.get(`/applications/${applicationId}/resume/preview`, {
          responseType: 'blob',
        });
        return { previewType: 'pdf', blob: response.data };
      }
      const response = await api.get(`/applications/${applicationId}/resume/preview`);
      return response.data?.data;
    } catch (error) {
      return normalizeBlobError(error);
    }
  },

  downloadApplicationResume: async (applicationId) => {
    try {
      const response = await api.get(`/applications/${applicationId}/resume/download`, {
        responseType: 'blob',
      });
      return response.data;
    } catch (error) {
      return normalizeBlobError(error);
    }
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
