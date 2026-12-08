const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Optional authentication middleware for public endpoints that personalize
 * responses (saved state, applied state, skill match) when a valid session exists.
 * Never blocks unauthenticated visitors.
 */
const optionalAuth = async (req, _res, next) => {
  try {
    let token = null;

    if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    } else if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer ')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token || !process.env.JWT_SECRET) {
      req.user = null;
      return next();
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET, {
        issuer: 'job-seeker-platform',
      });
    } catch {
      req.user = null;
      return next();
    }

    const user = await User.findById(decoded.id).select(
      '_id name email isEmailVerified isActive tokenVersion'
    );

    if (
      !user ||
      !user.isActive ||
      !user.isEmailVerified ||
      decoded.tokenVersion !== user.tokenVersion
    ) {
      req.user = null;
      return next();
    }

    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      isEmailVerified: user.isEmailVerified,
    };

    return next();
  } catch {
    req.user = null;
    return next();
  }
};

module.exports = { optionalAuth };
