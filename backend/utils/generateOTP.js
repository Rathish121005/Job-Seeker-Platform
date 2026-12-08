const crypto = require('crypto');
const bcrypt = require('bcrypt');

const OTP_EXPIRY_MINUTES = 5;
const OTP_MAX_ATTEMPTS = 5;
const OTP_RESEND_COOLDOWN_SECONDS = 60;

/**
 * Generates a cryptographically secure 6-digit numeric OTP.
 * Uses crypto.randomInt so distribution is uniform across 100000..999999.
 * @returns {string} 6-digit numeric OTP string
 */
const generateOTP = () => {
  return crypto.randomInt(100000, 1000000).toString();
};

/**
 * Hashes an OTP with bcrypt before persisting to MongoDB.
 * @param {string} otp
 * @returns {Promise<string>}
 */
const hashOTP = async (otp) => {
  return bcrypt.hash(otp, 10);
};

/**
 * Compares a plaintext OTP against a stored bcrypt OTP hash.
 * @param {string} otp
 * @param {string} otpHash
 * @returns {Promise<boolean>}
 */
const verifyOTPHash = async (otp, otpHash) => {
  return bcrypt.compare(otp, otpHash);
};

module.exports = {
  OTP_EXPIRY_MINUTES,
  OTP_MAX_ATTEMPTS,
  OTP_RESEND_COOLDOWN_SECONDS,
  generateOTP,
  hashOTP,
  verifyOTPHash,
};
