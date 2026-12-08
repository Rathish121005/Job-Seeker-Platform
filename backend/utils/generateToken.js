const jwt = require('jsonwebtoken');

/**
 * Generates a signed JWT containing only minimal identity and session-version claims.
 * @param {{ id: string, tokenVersion: number }} payload
 * @param {boolean} rememberMe
 * @returns {string}
 */
const generateToken = (payload, rememberMe = false) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured in environment variables.');
  }

  const expiresIn = rememberMe
    ? process.env.JWT_REMEMBER_EXPIRES_IN || '7d'
    : process.env.JWT_EXPIRES_IN || '1d';

  return jwt.sign(
    {
      id: payload.id,
      tokenVersion: payload.tokenVersion,
    },
    secret,
    {
      expiresIn,
      issuer: 'job-seeker-platform',
    }
  );
};

/**
 * Cookie options for secure HttpOnly JWT delivery.
 * @param {boolean} rememberMe
 * @returns {import('express').CookieOptions}
 */
const getAuthCookieOptions = (rememberMe = false) => {
  const isProduction = process.env.NODE_ENV === 'production';

  const options = {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/',
  };

  if (rememberMe) {
    options.maxAge = 7 * 24 * 60 * 60 * 1000; // 7 days
  }

  return options;
};

module.exports = {
  generateToken,
  getAuthCookieOptions,
};
