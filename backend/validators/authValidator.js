const { body } = require('express-validator');
const { validatePasswordStrength } = require('../utils/passwordValidator');

const normalizeEmailOptions = {
  all_lowercase: true,
  gmail_lowercase: true,
  gmail_remove_dots: false,
  gmail_remove_subaddress: false,
  outlookdotcom_remove_subaddress: false,
  yahoo_remove_subaddress: false,
  icloud_remove_subaddress: false,
};

const strongPasswordValidation = (fieldName) =>
  body(fieldName)
    .notEmpty()
    .withMessage('Password is required.')
    .isString()
    .withMessage('Password must be a valid string.')
    .custom((value) => {
      const { isValid, errors } = validatePasswordStrength(value);
      if (!isValid) {
        throw new Error(errors[0]);
      }
      return true;
    });

const signupValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Full name is required.')
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters.'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required.')
    .isEmail()
    .withMessage('Please enter a valid email address.')
    .normalizeEmail(normalizeEmailOptions),
  strongPasswordValidation('password'),
];

const otpValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required.')
    .isEmail()
    .withMessage('Please enter a valid email address.')
    .normalizeEmail(normalizeEmailOptions),
  body('otp')
    .trim()
    .notEmpty()
    .withMessage('OTP code is required.')
    .matches(/^\d{6}$/)
    .withMessage('OTP must be a valid 6-digit numeric code.'),
];

const emailOnlyValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required.')
    .isEmail()
    .withMessage('Please enter a valid email address.')
    .normalizeEmail(normalizeEmailOptions),
];

const loginValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required.')
    .isEmail()
    .withMessage('Please enter a valid email address.')
    .normalizeEmail(normalizeEmailOptions),
  body('password')
    .notEmpty()
    .withMessage('Password is required.')
    .isString()
    .withMessage('Invalid password format.'),
  body('rememberMe')
    .optional()
    .isBoolean()
    .withMessage('rememberMe must be a boolean.'),
];

const resetPasswordValidation = [
  body('resetToken')
    .trim()
    .notEmpty()
    .withMessage('Reset authorization token is required.')
    .isLength({ min: 32, max: 256 })
    .withMessage('Invalid reset authorization token.'),
  strongPasswordValidation('newPassword'),
];

module.exports = {
  signupValidation,
  otpValidation,
  emailOnlyValidation,
  loginValidation,
  resetPasswordValidation,
};
