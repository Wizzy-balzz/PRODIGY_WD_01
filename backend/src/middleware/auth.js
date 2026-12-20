const { query } = require('../config/db');
const env = require('../config/env');

const PUBLIC_USER_COLUMNS =
  'id, full_name, email, role, status, job_title, bio, terms_accepted_at, last_login_at, created_at, updated_at';

function formatUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    role: row.role,
    status: row.status,
    jobTitle: row.job_title || '',
    bio: row.bio || '',
    termsAcceptedAt: row.terms_accepted_at,
    lastLoginAt: row.last_login_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * Verifies an active server-side session and loads fresh user details from MySQL
 * so role changes or account suspensions take effect immediately.
 */
async function requireAuth(req, res, next) {
  try {
    const userId = req.session?.userId;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please sign in to continue.',
      });
    }

    const rows = await query(
      `SELECT ${PUBLIC_USER_COLUMNS} FROM users WHERE id = ? LIMIT 1`,
      [userId]
    );

    if (!rows.length) {
      return req.session.destroy(() => {
        res.clearCookie(env.session.cookieName, {
          httpOnly: true,
          sameSite: env.session.cookieSameSite,
          secure: env.session.cookieSecure,
          path: '/',
        });
        return res.status(401).json({
          success: false,
          message: 'Session is no longer valid. Please sign in again.',
        });
      });
    }

    const user = rows[0];
    if (user.status !== 'ACTIVE') {
      return req.session.destroy(() => {
        res.clearCookie(env.session.cookieName, {
          httpOnly: true,
          sameSite: env.session.cookieSameSite,
          secure: env.session.cookieSecure,
          path: '/',
        });
        return res.status(403).json({
          success: false,
          message: 'Your account has been suspended. Please contact an administrator.',
        });
      });
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
}

/**
 * Strictly enforces role-based authorization on the backend.
 */
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You do not have permission to perform this action.',
      });
    }

    return next();
  };
}

module.exports = {
  PUBLIC_USER_COLUMNS,
  formatUser,
  requireAuth,
  requireRole,
};
