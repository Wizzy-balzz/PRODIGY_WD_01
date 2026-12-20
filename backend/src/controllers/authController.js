const { pool, query } = require('../config/db');
const env = require('../config/env');
const { PUBLIC_USER_COLUMNS, formatUser } = require('../middleware/auth');
const { hashPassword, verifyPassword } = require('../utils/password');
const { generateResetToken, hashToken } = require('../utils/token');
const { getClientMeta, logAuditEvent } = require('../utils/auditLogger');

function createAuthenticatedSession(req, user, rememberMe = false) {
  return new Promise((resolve, reject) => {
    const { ipAddress, userAgent } = getClientMeta(req);
    const maxAge = rememberMe ? env.session.rememberTtlMs : env.session.ttlMs;

    req.session.regenerate((regenErr) => {
      if (regenErr) return reject(regenErr);

      req.session.userId = user.id;
      req.session.role = user.role;
      req.session.rememberMe = Boolean(rememberMe);
      req.session.ipAddress = ipAddress;
      req.session.userAgent = userAgent;
      req.session.cookie.maxAge = maxAge;

      return req.session.save((saveErr) => {
        if (saveErr) return reject(saveErr);
        return resolve({
          expiresAt: req.session.cookie.expires || new Date(Date.now() + maxAge),
          rememberMe: Boolean(rememberMe),
        });
      });
    });
  });
}

async function register(req, res, next) {
  try {
    const { fullName, email, password } = req.body;

    const existing = await query('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    const passwordHash = await hashPassword(password);

    // Role is always assigned server-side as 'USER' to prevent privilege escalation.
    const result = await query(
      `INSERT INTO users (full_name, email, password_hash, role, status, terms_accepted_at, last_login_at)
       VALUES (?, ?, ?, 'USER', 'ACTIVE', UTC_TIMESTAMP(), UTC_TIMESTAMP())`,
      [fullName, email, passwordHash]
    );

    const rows = await query(
      `SELECT ${PUBLIC_USER_COLUMNS} FROM users WHERE id = ? LIMIT 1`,
      [result.insertId]
    );
    const user = rows[0];

    const sessionMeta = await createAuthenticatedSession(req, user, false);

    await logAuditEvent({
      userId: user.id,
      actorId: user.id,
      eventType: 'REGISTER',
      details: 'New account registered with standard USER role.',
      req,
    });

    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      data: {
        user: formatUser(user),
        session: sessionMeta,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password, rememberMe = false } = req.body;

    const rows = await query(
      `SELECT ${PUBLIC_USER_COLUMNS}, password_hash FROM users WHERE email = ? LIMIT 1`,
      [email]
    );

    if (!rows.length) {
      // Equalize timing to protect against user enumeration attacks.
      await verifyPassword(password, null);
      await logAuditEvent({
        userId: null,
        actorId: null,
        eventType: 'LOGIN_FAILED',
        details: `Failed sign-in attempt for unknown email (${email}).`,
        req,
      });
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const userRow = rows[0];
    const passwordMatches = await verifyPassword(password, userRow.password_hash);

    if (!passwordMatches) {
      await logAuditEvent({
        userId: userRow.id,
        actorId: userRow.id,
        eventType: 'LOGIN_FAILED',
        details: 'Incorrect password supplied.',
        req,
      });
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    if (userRow.status !== 'ACTIVE') {
      await logAuditEvent({
        userId: userRow.id,
        actorId: userRow.id,
        eventType: 'LOGIN_BLOCKED_SUSPENDED',
        details: 'Sign-in blocked because account is suspended.',
        req,
      });
      return res.status(403).json({
        success: false,
        message: 'Your account has been suspended. Please contact an administrator.',
      });
    }

    await query('UPDATE users SET last_login_at = UTC_TIMESTAMP() WHERE id = ?', [userRow.id]);

    const refreshedRows = await query(
      `SELECT ${PUBLIC_USER_COLUMNS} FROM users WHERE id = ? LIMIT 1`,
      [userRow.id]
    );
    const user = refreshedRows[0];

    const sessionMeta = await createAuthenticatedSession(req, user, rememberMe);

    await logAuditEvent({
      userId: user.id,
      actorId: user.id,
      eventType: 'LOGIN_SUCCESS',
      details: rememberMe ? 'Signed in with extended Remember Me session.' : 'Signed in.',
      req,
    });

    return res.status(200).json({
      success: true,
      message: 'Signed in successfully.',
      data: {
        user: formatUser(user),
        session: sessionMeta,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function logout(req, res, next) {
  try {
    const userId = req.session?.userId || null;

    if (userId) {
      await logAuditEvent({
        userId,
        actorId: userId,
        eventType: 'LOGOUT',
        details: 'User signed out and invalidated session.',
        req,
      });
    }

    const clearSessionCookie = () => {
      res.clearCookie(env.session.cookieName, {
        httpOnly: true,
        sameSite: env.session.cookieSameSite,
        secure: env.session.cookieSecure,
        path: '/',
      });
    };

    if (!req.session) {
      clearSessionCookie();
      return res.status(200).json({ success: true, message: 'Signed out successfully.' });
    }

    return req.session.destroy((err) => {
      if (err) return next(err);
      clearSessionCookie();
      return res.status(200).json({
        success: true,
        message: 'Signed out successfully.',
      });
    });
  } catch (err) {
    return next(err);
  }
}

async function getCurrentUser(req, res) {
  return res.status(200).json({
    success: true,
    data: {
      user: formatUser(req.user),
      session: {
        expiresAt: req.session.cookie.expires || null,
        rememberMe: Boolean(req.session.rememberMe),
      },
    },
  });
}

async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    const genericMessage =
      'If an account exists for that email address, a password reset link has been generated.';

    const rows = await query(
      'SELECT id, status FROM users WHERE email = ? LIMIT 1',
      [email]
    );

    let devResetUrl = null;

    if (rows.length && rows[0].status === 'ACTIVE') {
      const userId = rows[0].id;
      const { rawToken, tokenHash } = generateResetToken();

      // Remove prior unused tokens for this user before issuing a new single-use token.
      await query(
        'DELETE FROM password_reset_tokens WHERE user_id = ? AND used_at IS NULL',
        [userId]
      );

      await query(
        `INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
         VALUES (?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 30 MINUTE))`,
        [userId, tokenHash]
      );

      await logAuditEvent({
        userId,
        actorId: userId,
        eventType: 'PASSWORD_RESET_REQUESTED',
        details: 'Single-use password reset token generated (30-minute expiry).',
        req,
      });

      if (env.devReturnResetLink) {
        const primaryOrigin = env.allowedOrigins[0] || 'http://localhost:5173';
        devResetUrl = `${primaryOrigin}/reset-password?token=${rawToken}`;
      }
    }

    const payload = {
      success: true,
      message: genericMessage,
    };

    if (devResetUrl) {
      payload.devResetUrl = devResetUrl;
    }

    return res.status(200).json(payload);
  } catch (err) {
    return next(err);
  }
}

async function resetPassword(req, res, next) {
  const connection = await pool.getConnection();
  try {
    const { token, password } = req.body;
    const tokenHash = hashToken(token);

    await connection.beginTransaction();

    const [tokenRows] = await connection.execute(
      `SELECT id, user_id, expires_at, used_at
       FROM password_reset_tokens
       WHERE token_hash = ?
       LIMIT 1
       FOR UPDATE`,
      [tokenHash]
    );

    if (!tokenRows.length) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired password reset link.',
      });
    }

    const resetRecord = tokenRows[0];
    if (resetRecord.used_at || new Date(resetRecord.expires_at).getTime() <= Date.now()) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: 'This password reset link has expired or already been used.',
      });
    }

    const passwordHash = await hashPassword(password);

    await connection.execute(
      'UPDATE users SET password_hash = ? WHERE id = ?',
      [passwordHash, resetRecord.user_id]
    );

    await connection.execute(
      'UPDATE password_reset_tokens SET used_at = UTC_TIMESTAMP() WHERE id = ?',
      [resetRecord.id]
    );

    // Revoke every existing session for security after password recovery.
    await connection.execute('DELETE FROM sessions WHERE user_id = ?', [resetRecord.user_id]);

    await connection.commit();

    await logAuditEvent({
      userId: resetRecord.user_id,
      actorId: resetRecord.user_id,
      eventType: 'PASSWORD_RESET_COMPLETED',
      details: 'Password reset succeeded; all prior sessions revoked.',
      req,
    });

    return res.status(200).json({
      success: true,
      message: 'Password updated successfully. You can now sign in with your new password.',
    });
  } catch (err) {
    await connection.rollback();
    return next(err);
  } finally {
    connection.release();
  }
}

module.exports = {
  register,
  login,
  logout,
  getCurrentUser,
  forgotPassword,
  resetPassword,
};
