/**
 * Authentication Middleware
 * Protects routes that require user authentication
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Admin emails from environment variable (comma-separated)
const getAdminEmails = () => {
  const adminEmailsEnv = process.env.ADMIN_EMAILS || 'admin@greenkart.com,greenkart4u@gmail.com';
  return adminEmailsEnv.split(',').map(email => email.trim().toLowerCase());
};

/**
 * Check if an email is an admin email
 */
const isAdminEmail = (email) => {
  if (!email) return false;
  const adminEmails = getAdminEmails();
  return adminEmails.includes(email.toLowerCase());
};

/**
 * Protect routes - verify JWT token
 */
const protect = async (req, res, next) => {
  let token;

  // Check for token in Authorization header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Get token from header (Bearer TOKEN)
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Get user from token (Firebase returns user without password by default)
      req.user = await User.findById(decoded.id);

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'User not found',
        });
      }

      // Check if user is admin based on email
      req.user.isAdmin = isAdminEmail(req.user.email);

      next();
    } catch (error) {
      console.error('Auth middleware error:', error.message);
      return res.status(401).json({
        success: false,
        message: 'Not authorized, token invalid',
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, no token provided',
    });
  }
};

/**
 * Admin only middleware - checks both role AND email
 */
const admin = (req, res, next) => {
  // Check if user exists and is admin by role OR by admin email
  const isAdmin = req.user && (req.user.role === 'admin' || isAdminEmail(req.user.email));
  
  if (isAdmin) {
    next();
  } else {
    res.status(403).json({
      success: false,
      message: 'Not authorized as admin. Only authorized admin emails can access this feature.',
    });
  }
};

module.exports = { protect, admin, isAdminEmail };
