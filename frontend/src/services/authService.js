import api from './api';

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const PASSWORD_CHECKS = [
  {
    id: 'length',
    label: 'At least 8 characters',
    test: (pwd) => pwd.length >= 8,
  },
  {
    id: 'uppercase',
    label: 'At least one uppercase letter (A-Z)',
    test: (pwd) => /[A-Z]/.test(pwd),
  },
  {
    id: 'lowercase',
    label: 'At least one lowercase letter (a-z)',
    test: (pwd) => /[a-z]/.test(pwd),
  },
  {
    id: 'number',
    label: 'At least one number (0-9)',
    test: (pwd) => /[0-9]/.test(pwd),
  },
  {
    id: 'special',
    label: 'At least one special character (!@#$%^&*...)',
    test: (pwd) => /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/.test(pwd),
  },
];

export const validatePassword = (password) => {
  const failed = PASSWORD_CHECKS.filter((rule) => !rule.test(password));
  return {
    isValid: failed.length === 0,
    firstError: failed[0]?.label || '',
  };
};

const authService = {
  signup: async ({ name, email, password }) => {
    const response = await api.post('/auth/signup', { name, email, password });
    return response.data;
  },

  verifyEmailOTP: async ({ email, otp }) => {
    const response = await api.post('/auth/verify-email-otp', { email, otp });
    return response.data;
  },

  resendOTP: async ({ email }) => {
    const response = await api.post('/auth/resend-otp', { email });
    return response.data;
  },

  login: async ({ email, password, rememberMe = false }) => {
    const response = await api.post('/auth/login', {
      email,
      password,
      rememberMe,
    });
    return response.data;
  },

  logout: async () => {
    const response = await api.post('/auth/logout');
    return response.data;
  },

  getMe: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  forgotPassword: async ({ email }) => {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },

  verifyResetOTP: async ({ email, otp }) => {
    const response = await api.post('/auth/verify-reset-otp', { email, otp });
    return response.data;
  },

  resetPassword: async ({ resetToken, newPassword }) => {
    const response = await api.post('/auth/reset-password', {
      resetToken,
      newPassword,
    });
    return response.data;
  },
};

export default authService;
