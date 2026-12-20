const { pool, query } = require('../config/db');
const { PUBLIC_USER_COLUMNS, formatUser } = require('../middleware/auth');
const { logAuditEvent } = require('../utils/auditLogger');

async function getStats(req, res, next) {
  try {
    const [totals] = await query(
      `SELECT
         COUNT(*) AS total_users,
         SUM(CASE WHEN status = 'ACTIVE' THEN 1 ELSE 0 END) AS active_users,
         SUM(CASE WHEN status = 'SUSPENDED' THEN 1 ELSE 0 END) AS suspended_users,
         SUM(CASE WHEN role = 'ADMIN' THEN 1 ELSE 0 END) AS admin_users,
         SUM(CASE WHEN created_at >= DATE_SUB(UTC_TIMESTAMP(), INTERVAL 7 DAY) THEN 1 ELSE 0 END) AS new_last_7_days
       FROM users`
    );

    const [sessionRow] = await query(
      'SELECT COUNT(*) AS active_sessions FROM sessions WHERE user_id IS NOT NULL AND expires_at > ?',
      [Date.now()]
    );

    return res.status(200).json({
      success: true,
      data: {
        totalUsers: Number(totals?.total_users || 0),
        activeUsers: Number(totals?.active_users || 0),
        suspendedUsers: Number(totals?.suspended_users || 0),
        adminUsers: Number(totals?.admin_users || 0),
        newLast7Days: Number(totals?.new_last_7_days || 0),
        activeSessions: Number(sessionRow?.active_sessions || 0),
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function listUsers(req, res, next) {
  try {
    const search = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const roleFilter = req.query.role === 'ADMIN' || req.query.role === 'USER' ? req.query.role : '';
    const statusFilter =
      req.query.status === 'ACTIVE' || req.query.status === 'SUSPENDED' ? req.query.status : '';
    const page = Math.max(Number.parseInt(req.query.page || '1', 10) || 1, 1);
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit || '20', 10) || 20, 1), 100);
    const offset = (page - 1) * limit;

    const conditions = [];
    const params = [];

    if (search) {
      conditions.push('(u.full_name LIKE ? OR u.email LIKE ?)');
      const likeTerm = `%${search}%`;
      params.push(likeTerm, likeTerm);
    }
    if (roleFilter) {
      conditions.push('u.role = ?');
      params.push(roleFilter);
    }
    if (statusFilter) {
      conditions.push('u.status = ?');
      params.push(statusFilter);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const countRows = await query(
      `SELECT COUNT(*) AS total FROM users u ${whereClause}`,
      params
    );
    const total = Number(countRows[0]?.total || 0);

    // Note: LIMIT and OFFSET are validated integers; interpolating safe integers avoids MySQL 8 prepared-stmt quirks.
    const userRows = await query(
      `SELECT
         u.${PUBLIC_USER_COLUMNS.split(', ').join(', u.')},
         (SELECT COUNT(*) FROM sessions s WHERE s.user_id = u.id AND s.expires_at > ?) AS active_sessions
       FROM users u
       ${whereClause}
       ORDER BY u.created_at DESC
       LIMIT ${limit} OFFSET ${offset}`,
      [Date.now(), ...params]
    );

    return res.status(200).json({
      success: true,
      data: {
        users: userRows.map((row) => ({
          ...formatUser(row),
          activeSessions: Number(row.active_sessions || 0),
        })),
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.max(Math.ceil(total / limit), 1),
        },
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function updateUserRole(req, res, next) {
  const connection = await pool.getConnection();
  try {
    const targetUserId = Number.parseInt(req.params.id, 10);
    const { role } = req.body;

    if (targetUserId === req.user.id && role !== 'ADMIN') {
      return res.status(400).json({
        success: false,
        message: 'You cannot demote your own administrator account.',
      });
    }

    await connection.beginTransaction();

    const [targetRows] = await connection.execute(
      `SELECT ${PUBLIC_USER_COLUMNS} FROM users WHERE id = ? LIMIT 1 FOR UPDATE`,
      [targetUserId]
    );

    if (!targetRows.length) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const target = targetRows[0];

    if (target.role === 'ADMIN' && role === 'USER' && target.status === 'ACTIVE') {
      const [adminRows] = await connection.execute(
        `SELECT COUNT(*) AS count FROM users WHERE role = 'ADMIN' AND status = 'ACTIVE' FOR UPDATE`
      );
      if (Number(adminRows[0].count) <= 1) {
        await connection.rollback();
        return res.status(400).json({
          success: false,
          message: 'Cannot demote the last active administrator.',
        });
      }
    }

    await connection.execute('UPDATE users SET role = ? WHERE id = ?', [role, targetUserId]);

    const [updatedRows] = await connection.execute(
      `SELECT ${PUBLIC_USER_COLUMNS} FROM users WHERE id = ? LIMIT 1`,
      [targetUserId]
    );

    await connection.commit();

    await logAuditEvent({
      userId: targetUserId,
      actorId: req.user.id,
      eventType: 'ROLE_UPDATED',
      details: `Changed role from ${target.role} to ${role}.`,
      req,
    });

    return res.status(200).json({
      success: true,
      message: `User role updated to ${role}.`,
      data: { user: formatUser(updatedRows[0]) },
    });
  } catch (err) {
    await connection.rollback();
    return next(err);
  } finally {
    connection.release();
  }
}

async function updateUserStatus(req, res, next) {
  const connection = await pool.getConnection();
  try {
    const targetUserId = Number.parseInt(req.params.id, 10);
    const { status } = req.body;

    if (targetUserId === req.user.id && status === 'SUSPENDED') {
      return res.status(400).json({
        success: false,
        message: 'You cannot suspend your own account while signed in.',
      });
    }

    await connection.beginTransaction();

    const [targetRows] = await connection.execute(
      `SELECT ${PUBLIC_USER_COLUMNS} FROM users WHERE id = ? LIMIT 1 FOR UPDATE`,
      [targetUserId]
    );

    if (!targetRows.length) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const target = targetRows[0];

    if (target.role === 'ADMIN' && status === 'SUSPENDED' && target.status === 'ACTIVE') {
      const [adminRows] = await connection.execute(
        `SELECT COUNT(*) AS count FROM users WHERE role = 'ADMIN' AND status = 'ACTIVE' FOR UPDATE`
      );
      if (Number(adminRows[0].count) <= 1) {
        await connection.rollback();
        return res.status(400).json({
          success: false,
          message: 'Cannot suspend the last active administrator.',
        });
      }
    }

    await connection.execute('UPDATE users SET status = ? WHERE id = ?', [status, targetUserId]);

    if (status === 'SUSPENDED') {
      await connection.execute('DELETE FROM sessions WHERE user_id = ?', [targetUserId]);
    }

    const [updatedRows] = await connection.execute(
      `SELECT ${PUBLIC_USER_COLUMNS} FROM users WHERE id = ? LIMIT 1`,
      [targetUserId]
    );

    await connection.commit();

    await logAuditEvent({
      userId: targetUserId,
      actorId: req.user.id,
      eventType: 'STATUS_UPDATED',
      details:
        status === 'SUSPENDED'
          ? 'Account suspended and all active sessions revoked.'
          : 'Account reactivated.',
      req,
    });

    return res.status(200).json({
      success: true,
      message: `Account status updated to ${status}.`,
      data: { user: formatUser(updatedRows[0]) },
    });
  } catch (err) {
    await connection.rollback();
    return next(err);
  } finally {
    connection.release();
  }
}

async function deleteUser(req, res, next) {
  const connection = await pool.getConnection();
  try {
    const targetUserId = Number.parseInt(req.params.id, 10);

    if (targetUserId === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own administrator account.',
      });
    }

    await connection.beginTransaction();

    const [targetRows] = await connection.execute(
      'SELECT id, email, role, status FROM users WHERE id = ? LIMIT 1 FOR UPDATE',
      [targetUserId]
    );

    if (!targetRows.length) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const target = targetRows[0];

    if (target.role === 'ADMIN' && target.status === 'ACTIVE') {
      const [adminRows] = await connection.execute(
        `SELECT COUNT(*) AS count FROM users WHERE role = 'ADMIN' AND status = 'ACTIVE' FOR UPDATE`
      );
      if (Number(adminRows[0].count) <= 1) {
        await connection.rollback();
        return res.status(400).json({
          success: false,
          message: 'Cannot delete the last active administrator.',
        });
      }
    }

    await connection.execute('DELETE FROM users WHERE id = ?', [targetUserId]);
    await connection.commit();

    await logAuditEvent({
      userId: null,
      actorId: req.user.id,
      eventType: 'USER_DELETED',
      details: `Deleted account ${target.email} (ID ${target.id}).`,
      req,
    });

    return res.status(200).json({
      success: true,
      message: 'User account deleted successfully.',
    });
  } catch (err) {
    await connection.rollback();
    return next(err);
  } finally {
    connection.release();
  }
}

async function getAuditLogs(req, res, next) {
  try {
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit || '30', 10) || 30, 1), 100);
    const logs = await query(
      `SELECT
         l.id,
         l.event_type,
         l.details,
         l.ip_address,
         l.created_at,
         u.email AS user_email,
         a.email AS actor_email
       FROM auth_audit_logs l
       LEFT JOIN users u ON u.id = l.user_id
       LEFT JOIN users a ON a.id = l.actor_id
       ORDER BY l.created_at DESC
       LIMIT ${limit}`
    );

    return res.status(200).json({
      success: true,
      data: {
        logs: logs.map((row) => ({
          id: row.id,
          eventType: row.event_type,
          details: row.details,
          ipAddress: row.ip_address || 'Unknown',
          userEmail: row.user_email || null,
          actorEmail: row.actor_email || null,
          createdAt: row.created_at,
        })),
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getStats,
  listUsers,
  updateUserRole,
  updateUserStatus,
  deleteUser,
  getAuditLogs,
};
