const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Protects private routes by validating the signed JWT from HttpOnly cookie
 * or Bearer Authorization header, verifying tokenVersion, and confirming account status.
 */
const protect = async (req, res, next) => {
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

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in.',
      });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error('JWT_SECRET is not configured.');
    }

    let decoded;
    try {
      decoded = jwt.verify(token, secret, {
        issuer: 'job-seeker-platform',
      });
    } catch (jwtError) {
      const message =
        jwtError.name === 'TokenExpiredError'
          ? 'Session expired. Please log in again.'
          : 'Invalid authentication token.';
      return res.status(401).json({
        success: false,
        message,
      });
    }

    const user = await User.findById(decoded.id).select(
      '_id name email isEmailVerified isActive tokenVersion createdAt updatedAt'
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User account no longer exists.',
      });
    }

    if (decoded.tokenVersion !== user.tokenVersion) {
      return res.status(401).json({
        success: false,
        message: 'Session has been invalidated. Please log in again.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Account is unavailable. Please contact support.',
      });
    }

    if (!user.isEmailVerified) {
      return res.status(403).json({
        success: false,
        message: 'Email verification is required to access this resource.',
      });
    }

    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      isEmailVerified: user.isEmailVerified,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };

    return next();
  } catch (error) {
    return next(error);
  }
};

/**
 * Mitigates CSRF on cookie-authenticated state-changing requests by verifying
 * the Origin header (when present in browser requests) matches CLIENT_URL.
 */
const verifyOriginForCookies = (req, res, next) => {
  const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
  if (safeMethods.includes(req.method)) {
    return next();
  }

  const origin = req.headers.origin;
  const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173';

  if (origin && origin !== allowedOrigin) {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: Cross-origin request blocked.',
    });
  }

  return next();
};

module.exports = {
  protect,
  verifyOriginForCookies,
};
