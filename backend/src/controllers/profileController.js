const { query } = require('../config/db');
const { PUBLIC_USER_COLUMNS, formatUser } = require('../middleware/auth');
const { hashPassword, verifyPassword } = require('../utils/password');
const { logAuditEvent } = require('../utils/auditLogger');

async function getProfile(req, res, next) {
  try {
    const sessionCountRows = await query(
      'SELECT COUNT(*) AS active_sessions FROM sessions WHERE user_id = ? AND expires_at > ?',
      [req.user.id, Date.now()]
    );

    const activeSessions = await query(
      `SELECT session_id, ip_address, user_agent, expires_at, created_at, updated_at
       FROM sessions
       WHERE user_id = ? AND expires_at > ?
       ORDER BY updated_at DESC`,
      [req.user.id, Date.now()]
    );

    const recentActivity = await query(
      `SELECT id, event_type, details, ip_address, created_at
       FROM auth_audit_logs
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT 8`,
      [req.user.id]
    );

    return res.status(200).json({
      success: true,
      data: {
        user: formatUser(req.user),
        security: {
          activeSessionCount: Number(sessionCountRows[0]?.active_sessions || 0),
          activeSessions: activeSessions.map((s) => ({
            idHint: s.session_id.slice(-8),
            isCurrent: s.session_id === req.sessionID,
            ipAddress: s.ip_address || 'Unknown',
            userAgent: s.user_agent || 'Unknown device',
            expiresAt: new Date(Number(s.expires_at)).toISOString(),
            lastSeenAt: s.updated_at,
          })),
          recentActivity: recentActivity.map((log) => ({
            id: log.id,
            eventType: log.event_type,
            details: log.details,
            ipAddress: log.ip_address || 'Unknown',
            createdAt: log.created_at,
          })),
        },
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const { fullName, jobTitle = null, bio = null } = req.body;

    // Only allow non-privileged profile attributes to be edited.
    await query(
      `UPDATE users
       SET full_name = ?, job_title = ?, bio = ?
       WHERE id = ?`,
      [fullName, jobTitle || null, bio || null, req.user.id]
    );

    const updatedRows = await query(
      `SELECT ${PUBLIC_USER_COLUMNS} FROM users WHERE id = ? LIMIT 1`,
      [req.user.id]
    );

    await logAuditEvent({
      userId: req.user.id,
      actorId: req.user.id,
      eventType: 'PROFILE_UPDATED',
      details: 'Updated personal profile details.',
      req,
    });

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      data: {
        user: formatUser(updatedRows[0]),
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;

    const rows = await query('SELECT password_hash FROM users WHERE id = ? LIMIT 1', [
      req.user.id,
    ]);
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'User account not found.' });
    }

    const matches = await verifyPassword(currentPassword, rows[0].password_hash);
    if (!matches) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect.',
      });
    }

    const isSame = await verifyPassword(newPassword, rows[0].password_hash);
    if (isSame) {
      return res.status(400).json({
        success: false,
        message: 'New password must be different from your current password.',
      });
    }

    const newHash = await hashPassword(newPassword);
    await query('UPDATE users SET password_hash = ? WHERE id = ?', [newHash, req.user.id]);

    // Revoke all other sessions while keeping the current active session alive.
    await query('DELETE FROM sessions WHERE user_id = ? AND session_id <> ?', [
      req.user.id,
      req.sessionID,
    ]);

    await logAuditEvent({
      userId: req.user.id,
      actorId: req.user.id,
      eventType: 'PASSWORD_CHANGED',
      details: 'Password changed; other active sessions revoked.',
      req,
    });

    return res.status(200).json({
      success: true,
      message: 'Password updated successfully. Other active sessions have been signed out.',
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
};
