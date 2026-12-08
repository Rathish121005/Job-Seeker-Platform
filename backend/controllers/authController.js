const crypto = require('crypto');
const bcrypt = require('bcrypt');
const { validationResult } = require('express-validator');

const User = require('../models/User');
const OTP = require('../models/OTP');
const PasswordReset = require('../models/PasswordReset');
const {
  OTP_EXPIRY_MINUTES,
  OTP_MAX_ATTEMPTS,
  OTP_RESEND_COOLDOWN_SECONDS,
  generateOTP,
  hashOTP,
  verifyOTPHash,
} = require('../utils/generateOTP');
const { generateToken, getAuthCookieOptions } = require('../utils/generateToken');
const {
  sendVerificationOTPEmail,
  sendPasswordResetOTPEmail,
} = require('../services/emailService');

const BCRYPT_SALT_ROUNDS = 12;
// Precomputed bcrypt hash used when a login email does not exist to keep response timing uniform
const DUMMY_PASSWORD_HASH =
  '$2b$12$C6UzMDM.H6dfI/f/IKxGhu5h0K8gJ1R1t2n2K9pG1iW9X9x8s1Y6a';

const formatValidationError = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));
    res.status(400).json({
      success: false,
      message: formatted[0].message,
      errors: formatted,
    });
    return true;
  }
  return false;
};

/**
 * POST /api/auth/signup
 * Registers a new unverified user or safely recovers an unverified pending registration.
 */
const signup = async (req, res, next) => {
  try {
    if (formatValidationError(req, res)) return;

    const { name, email, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser && existingUser.isEmailVerified) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    const hashedPassword = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

    // Handle existing unverified account via safe registration recovery
    if (existingUser && !existingUser.isEmailVerified) {
      const latestOtp = await OTP.findOne({ userId: existingUser._id }).sort({
        createdAt: -1,
      });

      if (latestOtp) {
        const secondsElapsed = Math.floor(
          (Date.now() - latestOtp.lastSentAt.getTime()) / 1000
        );
        if (secondsElapsed < OTP_RESEND_COOLDOWN_SECONDS) {
          const retryAfterSeconds = OTP_RESEND_COOLDOWN_SECONDS - secondsElapsed;
          return res.status(429).json({
            success: false,
            message: `A verification code was recently sent. Please wait ${retryAfterSeconds}s or verify your email.`,
            retryAfterSeconds,
            requiresVerification: true,
            email: existingUser.email,
          });
        }
      }

      existingUser.name = name.trim();
      existingUser.password = hashedPassword;
      await existingUser.save();

      await OTP.updateMany(
        { userId: existingUser._id, isUsed: false },
        { isUsed: true }
      );

      const otp = generateOTP();
      const otpHash = await hashOTP(otp);
      const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

      const otpDoc = await OTP.create({
        userId: existingUser._id,
        email: existingUser.email,
        otpHash,
        expiresAt,
        maxAttempts: OTP_MAX_ATTEMPTS,
        lastSentAt: new Date(),
      });

      try {
        await sendVerificationOTPEmail(existingUser.email, otp);
      } catch (_mailError) {
        await OTP.deleteOne({ _id: otpDoc._id });
        return res.status(502).json({
          success: false,
          message:
            'Unable to send verification email right now. Please check email settings and try again.',
        });
      }

      return res.status(200).json({
        success: true,
        message:
          'Account pending verification. A new verification code has been sent to your email.',
        email: existingUser.email,
        requiresVerification: true,
        cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
      });
    }

    // Create brand-new unverified user
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      isEmailVerified: false,
    });

    const otp = generateOTP();
    const otpHash = await hashOTP(otp);
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    const otpDoc = await OTP.create({
      userId: user._id,
      email: user.email,
      otpHash,
      expiresAt,
      maxAttempts: OTP_MAX_ATTEMPTS,
      lastSentAt: new Date(),
    });

    try {
      await sendVerificationOTPEmail(user.email, otp);
    } catch (_mailError) {
      // Roll back unverified user and OTP if email delivery fails on initial signup
      await OTP.deleteOne({ _id: otpDoc._id });
      await User.deleteOne({ _id: user._id });
      return res.status(502).json({
        success: false,
        message:
          'Failed to send verification email. Please verify SMTP configuration and try again.',
      });
    }

    return res.status(201).json({
      success: true,
      message:
        'Account created successfully. Please check your email for the 6-digit verification code.',
      email: user.email,
      requiresVerification: true,
      cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/auth/verify-email-otp
 * Verifies the 6-digit OTP and activates the user account.
 */
const verifyEmailOTP = async (req, res, next) => {
  try {
    if (formatValidationError(req, res)) return;

    const normalizedEmail = req.body.email.toLowerCase().trim();
    const submittedOtp = req.body.otp.trim();

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account found with this email address.',
      });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({
        success: false,
        message: 'Email address is already verified. You can log in.',
      });
    }

    const otpRecord = await OTP.findOne({
      userId: user._id,
      isUsed: false,
    }).sort({ createdAt: -1 });

    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: 'No active verification code found. Please request a new OTP.',
      });
    }

    if (otpRecord.expiresAt <= new Date()) {
      otpRecord.isUsed = true;
      await otpRecord.save();
      return res.status(400).json({
        success: false,
        message: 'Verification code has expired. Please request a new OTP.',
      });
    }

    if (otpRecord.attempts >= otpRecord.maxAttempts) {
      otpRecord.isUsed = true;
      await otpRecord.save();
      return res.status(429).json({
        success: false,
        message:
          'Maximum verification attempts exceeded. Please request a new OTP.',
      });
    }

    const isMatch = await verifyOTPHash(submittedOtp, otpRecord.otpHash);
    if (!isMatch) {
      otpRecord.attempts += 1;
      const attemptsRemaining = Math.max(
        0,
        otpRecord.maxAttempts - otpRecord.attempts
      );
      if (attemptsRemaining === 0) {
        otpRecord.isUsed = true;
      }
      await otpRecord.save();

      if (attemptsRemaining === 0) {
        return res.status(429).json({
          success: false,
          message:
            'Too many incorrect verification attempts. Please request a new OTP.',
          attemptsRemaining: 0,
        });
      }

      return res.status(400).json({
        success: false,
        message: `Invalid verification code. ${attemptsRemaining} attempt${
          attemptsRemaining === 1 ? '' : 's'
        } remaining.`,
        attemptsRemaining,
      });
    }

    // Activate account and invalidate all OTPs for this user
    user.isEmailVerified = true;
    await user.save();

    await OTP.deleteMany({ userId: user._id });

    return res.status(200).json({
      success: true,
      message: 'Email verified successfully. You can now log in.',
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/auth/resend-otp
 * Invalidates prior OTPs, enforces resend cooldown, and sends a fresh 6-digit OTP.
 */
const resendOTP = async (req, res, next) => {
  try {
    if (formatValidationError(req, res)) return;

    const normalizedEmail = req.body.email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account found with this email address.',
      });
    }

    if (user.isEmailVerified) {
      return res.status(400).json({
        success: false,
        message: 'Email address is already verified. Please log in.',
      });
    }

    const latestOtp = await OTP.findOne({ userId: user._id }).sort({
      createdAt: -1,
    });

    if (latestOtp) {
      const secondsElapsed = Math.floor(
        (Date.now() - latestOtp.lastSentAt.getTime()) / 1000
      );
      if (secondsElapsed < OTP_RESEND_COOLDOWN_SECONDS) {
        const retryAfterSeconds = OTP_RESEND_COOLDOWN_SECONDS - secondsElapsed;
        return res.status(429).json({
          success: false,
          message: `Please wait ${retryAfterSeconds} seconds before requesting a new code.`,
          retryAfterSeconds,
        });
      }
    }

    await OTP.updateMany({ userId: user._id, isUsed: false }, { isUsed: true });

    const otp = generateOTP();
    const otpHash = await hashOTP(otp);
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    const newOtpDoc = await OTP.create({
      userId: user._id,
      email: user.email,
      otpHash,
      expiresAt,
      maxAttempts: OTP_MAX_ATTEMPTS,
      lastSentAt: new Date(),
    });

    try {
      await sendVerificationOTPEmail(user.email, otp);
    } catch (_mailError) {
      await OTP.deleteOne({ _id: newOtpDoc._id });
      return res.status(502).json({
        success: false,
        message: 'Failed to send verification email. Please try again shortly.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'A new verification code has been sent to your email.',
      cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/auth/login
 * Authenticates verified users with bcrypt and issues an HttpOnly signed JWT cookie.
 */
const login = async (req, res, next) => {
  try {
    if (formatValidationError(req, res)) return;

    const normalizedEmail = req.body.email.toLowerCase().trim();
    const { password, rememberMe = false } = req.body;

    const user = await User.findOne({ email: normalizedEmail }).select(
      '+password'
    );

    // Run bcrypt comparison even if user doesn't exist to prevent timing-based email enumeration
    const passwordToCompare = user ? user.password : DUMMY_PASSWORD_HASH;
    const isPasswordValid = await bcrypt.compare(password, passwordToCompare);

    if (!user || !isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account is currently unavailable. Please contact support.',
      });
    }

    if (!user.isEmailVerified) {
      return res.status(403).json({
        success: false,
        message: 'Please verify your email address before logging in.',
        requiresVerification: true,
        email: user.email,
      });
    }

    const token = generateToken(
      {
        id: user._id.toString(),
        tokenVersion: user.tokenVersion,
      },
      Boolean(rememberMe)
    );

    res.cookie('token', token, getAuthCookieOptions(Boolean(rememberMe)));

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/auth/logout
 * Clears the HttpOnly authentication cookie.
 */
const logout = async (_req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  });

  return res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
};

/**
 * GET /api/auth/me
 * Protected route returning the currently authenticated user's safe profile details.
 */
const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: req.user,
  });
};

/**
 * POST /api/auth/forgot-password
 * Generates a password reset OTP and sends it via Gmail without leaking email existence.
 */
const forgotPassword = async (req, res, next) => {
  try {
    if (formatValidationError(req, res)) return;

    const normalizedEmail = req.body.email.toLowerCase().trim();
    const genericMessage =
      'If an account with that email exists, a password reset code has been sent.';

    const user = await User.findOne({ email: normalizedEmail });

    if (user && user.isActive) {
      const latestReset = await PasswordReset.findOne({
        userId: user._id,
      }).sort({ createdAt: -1 });

      let withinCooldown = false;
      if (latestReset) {
        const secondsElapsed = Math.floor(
          (Date.now() - latestReset.lastSentAt.getTime()) / 1000
        );
        if (secondsElapsed < OTP_RESEND_COOLDOWN_SECONDS) {
          withinCooldown = true;
        }
      }

      if (!withinCooldown) {
        await PasswordReset.updateMany(
          { userId: user._id, isUsed: false },
          { isUsed: true }
        );

        const otp = generateOTP();
        const otpHash = await hashOTP(otp);
        const now = Date.now();
        const otpExpiresAt = new Date(now + OTP_EXPIRY_MINUTES * 60 * 1000);
        const expiresAt = new Date(now + 20 * 60 * 1000);

        const resetDoc = await PasswordReset.create({
          userId: user._id,
          email: user.email,
          otpHash,
          otpExpiresAt,
          expiresAt,
          maxAttempts: OTP_MAX_ATTEMPTS,
          lastSentAt: new Date(),
        });

        try {
          await sendPasswordResetOTPEmail(user.email, otp);
        } catch (_mailError) {
          await PasswordReset.deleteOne({ _id: resetDoc._id });
          return res.status(502).json({
            success: false,
            message:
              'Unable to process password reset email right now. Please try again later.',
          });
        }
      }
    }

    return res.status(200).json({
      success: true,
      message: genericMessage,
      cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/auth/verify-reset-otp
 * Verifies the password reset OTP and issues a short-lived scoped resetToken.
 */
const verifyResetOTP = async (req, res, next) => {
  try {
    if (formatValidationError(req, res)) return;

    const normalizedEmail = req.body.email.toLowerCase().trim();
    const submittedOtp = req.body.otp.trim();

    const resetRecord = await PasswordReset.findOne({
      email: normalizedEmail,
      isUsed: false,
      otpVerified: false,
    }).sort({ createdAt: -1 });

    if (!resetRecord) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset verification code.',
      });
    }

    if (resetRecord.otpExpiresAt <= new Date()) {
      resetRecord.isUsed = true;
      await resetRecord.save();
      return res.status(400).json({
        success: false,
        message: 'Reset code has expired. Please request a new one.',
      });
    }

    if (resetRecord.attempts >= resetRecord.maxAttempts) {
      resetRecord.isUsed = true;
      await resetRecord.save();
      return res.status(429).json({
        success: false,
        message: 'Too many incorrect attempts. Please request a new reset code.',
      });
    }

    const isMatch = await verifyOTPHash(submittedOtp, resetRecord.otpHash);
    if (!isMatch) {
      resetRecord.attempts += 1;
      const attemptsRemaining = Math.max(
        0,
        resetRecord.maxAttempts - resetRecord.attempts
      );
      if (attemptsRemaining === 0) {
        resetRecord.isUsed = true;
      }
      await resetRecord.save();

      if (attemptsRemaining === 0) {
        return res.status(429).json({
          success: false,
          message:
            'Too many incorrect attempts. Please request a new reset code.',
          attemptsRemaining: 0,
        });
      }

      return res.status(400).json({
        success: false,
        message: `Invalid reset code. ${attemptsRemaining} attempt${
          attemptsRemaining === 1 ? '' : 's'
        } remaining.`,
        attemptsRemaining,
      });
    }

    // Issue short-lived reset authorization token (10 minutes) and invalidate OTP reuse
    const rawResetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenHash = crypto
      .createHash('sha256')
      .update(rawResetToken)
      .digest('hex');

    resetRecord.otpVerified = true;
    resetRecord.resetTokenHash = resetTokenHash;
    resetRecord.resetTokenExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await resetRecord.save();

    return res.status(200).json({
      success: true,
      message: 'OTP verified. You may now set your new password.',
      resetToken: rawResetToken,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/auth/reset-password
 * Validates the scoped resetToken, updates password hash, invalidates active JWT sessions,
 * and leaves isEmailVerified untouched so unverified accounts are never activated.
 */
const resetPassword = async (req, res, next) => {
  try {
    if (formatValidationError(req, res)) return;

    const { resetToken, newPassword } = req.body;
    const resetTokenHash = crypto
      .createHash('sha256')
      .update(resetToken.trim())
      .digest('hex');

    const resetRecord = await PasswordReset.findOne({
      resetTokenHash,
      otpVerified: true,
      isUsed: false,
    });

    if (
      !resetRecord ||
      !resetRecord.resetTokenExpiresAt ||
      resetRecord.resetTokenExpiresAt <= new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired password reset token.',
      });
    }

    const user = await User.findById(resetRecord.userId).select('+password');
    if (!user || !user.isActive) {
      return res.status(400).json({
        success: false,
        message: 'Unable to reset password for this account.',
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, BCRYPT_SALT_ROUNDS);

    // Update password and increment tokenVersion to invalidate all existing JWT sessions
    // Note: isEmailVerified is intentionally NOT modified here.
    user.password = hashedPassword;
    user.tokenVersion += 1;
    await user.save();

    await PasswordReset.updateMany(
      { userId: user._id },
      { isUsed: true, resetTokenHash: null }
    );

    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });

    return res.status(200).json({
      success: true,
      message:
        'Password has been reset successfully. Please log in with your new password.',
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  signup,
  verifyEmailOTP,
  resendOTP,
  login,
  logout,
  getMe,
  forgotPassword,
  verifyResetOTP,
  resetPassword,
};
