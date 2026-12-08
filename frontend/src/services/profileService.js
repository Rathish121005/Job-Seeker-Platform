import api from './api';

const makeProfileRequestData = (payload, assets = {}) => {
  if (!assets.profilePicture && !assets.resume) return payload;
  const formData = new FormData();
  formData.append('profileData', JSON.stringify(payload));
  if (assets.profilePicture) formData.append('profilePicture', assets.profilePicture);
  if (assets.resume) formData.append('resume', assets.resume);
  return formData;
};

const profileRequestConfig = (data) =>
  data instanceof FormData
    ? { headers: { 'Content-Type': 'multipart/form-data' } }
    : undefined;

export const createProfile = async (payload, assets) => {
  const data = makeProfileRequestData(payload, assets);
  const response = await api.post('/profile/onboarding', data, profileRequestConfig(data));
  return response.data;
};

export const getProfile = async () => {
  const response = await api.get('/profile/me');
  return response.data;
};

export const updateProfile = async (payload, assets) => {
  const data = makeProfileRequestData(payload, assets);
  const response = await api.put('/profile/me', data, profileRequestConfig(data));
  return response.data;
};

export const uploadResume = async (file, onUploadProgress) => {
  const formData = new FormData();
  formData.append('resume', file);
  const response = await api.post('/profile/resume', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress,
  });
  return response.data;
};

export const getResume = async () => {
  const response = await api.get('/profile/resume');
  return response.data;
};

export const downloadResume = async () => {
  const response = await api.get('/profile/resume/download', { responseType: 'blob' });
  return response.data;
};

export const deleteResume = async () => {
  const response = await api.delete('/profile/resume');
  return response.data;
};

export const getProfilePicture = async () => {
  const response = await api.get('/profile/picture', { responseType: 'blob' });
  return response.data;
};