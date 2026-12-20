const session = require('express-session');
const { pool } = require('../config/db');

/**
 * Custom MySQL-backed session store compatible with express-session.
 * Stores session_id, user_id (indexed for instant revocation), expiry timestamp, and serialized JSON payload.
 */
class MySQLSessionStore extends session.Store {
  constructor(options = {}) {
    super();
    this.defaultTtlMs = options.defaultTtlMs || 24 * 60 * 60 * 1000;
    this.cleanupIntervalMs = options.cleanupIntervalMs || 15 * 60 * 1000;
    this.cleanupTimer = setInterval(() => {
      this.cleanupExpired().catch((err) => {
        console.error('[SessionStore] Cleanup error:', err.message);
      });
    }, this.cleanupIntervalMs);

    if (typeof this.cleanupTimer.unref === 'function') {
      this.cleanupTimer.unref();
    }
  }

  getExpiration(sessionData) {
    if (sessionData?.cookie?.expires) {
      return new Date(sessionData.cookie.expires).getTime();
    }
    const maxAge = sessionData?.cookie?.maxAge;
    return Date.now() + (typeof maxAge === 'number' ? maxAge : this.defaultTtlMs);
  }

  get(sid, callback) {
    pool
      .execute(
        'SELECT data, expires_at FROM sessions WHERE session_id = ? LIMIT 1',
        [sid]
      )
      .then(([rows]) => {
        if (!rows.length) return callback(null, null);
        const row = rows[0];
        if (Number(row.expires_at) <= Date.now()) {
          return this.destroy(sid, () => callback(null, null));
        }
        const parsed = JSON.parse(row.data);
        return callback(null, parsed);
      })
      .catch((err) => callback(err));
  }

  set(sid, sessionData, callback) {
    const expiresAt = this.getExpiration(sessionData);
    const userId = sessionData.userId || null;
    const ipAddress = sessionData.ipAddress ? String(sessionData.ipAddress).slice(0, 45) : null;
    const userAgent = sessionData.userAgent ? String(sessionData.userAgent).slice(0, 255) : null;
    const serialized = JSON.stringify(sessionData);

    pool
      .execute(
        `INSERT INTO sessions (session_id, user_id, expires_at, data, ip_address, user_agent)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           user_id = VALUES(user_id),
           expires_at = VALUES(expires_at),
           data = VALUES(data),
           ip_address = VALUES(ip_address),
           user_agent = VALUES(user_agent)`,
        [sid, userId, expiresAt, serialized, ipAddress, userAgent]
      )
      .then(() => callback && callback(null))
      .catch((err) => callback && callback(err));
  }

  touch(sid, sessionData, callback) {
    const expiresAt = this.getExpiration(sessionData);
    pool
      .execute(
        'UPDATE sessions SET expires_at = ? WHERE session_id = ?',
        [expiresAt, sid]
      )
      .then(() => callback && callback(null))
      .catch((err) => callback && callback(err));
  }

  destroy(sid, callback) {
    pool
      .execute('DELETE FROM sessions WHERE session_id = ?', [sid])
      .then(() => callback && callback(null))
      .catch((err) => callback && callback(err));
  }

  async cleanupExpired() {
    await pool.execute('DELETE FROM sessions WHERE expires_at <= ?', [Date.now()]);
  }

  async revokeUserSessions(userId, exceptSessionId = null) {
    if (exceptSessionId) {
      await pool.execute(
        'DELETE FROM sessions WHERE user_id = ? AND session_id <> ?',
        [userId, exceptSessionId]
      );
    } else {
      await pool.execute('DELETE FROM sessions WHERE user_id = ?', [userId]);
    }
  }

  stopCleanup() {
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer);
    }
  }
}

module.exports = MySQLSessionStore;
