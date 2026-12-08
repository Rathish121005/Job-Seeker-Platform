const PASSWORD_RULES = {
  minLength: 8,
  uppercase: /[A-Z]/,
  lowercase: /[a-z]/,
  number: /[0-9]/,
  specialChar: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/,
};

/**
 * Validates password strength against platform security requirements.
 * @param {string} password
 * @returns {{ isValid: boolean, errors: string[] }}
 */
const validatePasswordStrength = (password) => {
  const errors = [];

  if (typeof password !== 'string' || password.length < PASSWORD_RULES.minLength) {
    errors.push('Password must be at least 8 characters long.');
  }
  if (typeof password !== 'string' || !PASSWORD_RULES.uppercase.test(password)) {
    errors.push('Password must contain at least one uppercase letter.');
  }
  if (typeof password !== 'string' || !PASSWORD_RULES.lowercase.test(password)) {
    errors.push('Password must contain at least one lowercase letter.');
  }
  if (typeof password !== 'string' || !PASSWORD_RULES.number.test(password)) {
    errors.push('Password must contain at least one number.');
  }
  if (typeof password !== 'string' || !PASSWORD_RULES.specialChar.test(password)) {
    errors.push('Password must contain at least one special character.');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

module.exports = {
  PASSWORD_RULES,
  validatePasswordStrength,
};
