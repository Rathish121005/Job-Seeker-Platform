const express = require('express');
const rateLimit = require('express-rate-limit');

const {
  signup,
  verifyEmailOTP,
  resendOTP,
  login,
  logout,
  getMe,
  forgotPassword,
  verifyResetOTP,
  resetPassword,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const {
  signupValidation,
  otpValidation,
  emailOnlyValidation,
  loginValidation,
  resetPasswordValidation,
} = require('../validators/authValidator');

const router = express.Router();

const createRateLimiter = (windowMinutes, maxRequests, message) =>
  rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    max: maxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message,
    },
  });

const signupLimiter = createRateLimiter(
  15,
  10,
  'Too many signup attempts from this IP. Please try again after 15 minutes.'
);

const loginLimiter = createRateLimiter(
  15,
  10,
  'Too many login attempts from this IP. Please try again after 15 minutes.'
);

const otpVerifyLimiter = createRateLimiter(
  15,
  15,
  'Too many verification attempts from this IP. Please try again after 15 minutes.'
);

const otpSendLimiter = createRateLimiter(
  15,
  6,
  'Too many OTP email requests from this IP. Please try again after 15 minutes.'
);

router.post('/signup', signupLimiter, signupValidation, signup);
router.post('/verify-email-otp', otpVerifyLimiter, otpValidation, verifyEmailOTP);
router.post('/resend-otp', otpSendLimiter, emailOnlyValidation, resendOTP);
router.post('/login', loginLimiter, loginValidation, login);
router.post('/logout', logout);
router.get('/me', protect, getMe);
router.post('/forgot-password', otpSendLimiter, emailOnlyValidation, forgotPassword);
router.post('/verify-reset-otp', otpVerifyLimiter, otpValidation, verifyResetOTP);
router.post('/reset-password', otpVerifyLimiter, resetPasswordValidation, resetPassword);

module.exports = router;
