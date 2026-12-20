const { query } = require('../config/db');

function getClientMeta(req) {
  const forwarded = req.headers['x-forwarded-for'];
  const rawIp = typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : req.ip;
  const ipAddress = rawIp ? String(rawIp).slice(0, 45) : null;
  const userAgent = req.headers['user-agent']
    ? String(req.headers['user-agent']).slice(0, 255)
    : null;
  return { ipAddress, userAgent };
}

async function logAuditEvent({ userId = null, actorId = null, eventType, details = null, req }) {
  try {
    const { ipAddress, userAgent } = req ? getClientMeta(req) : { ipAddress: null, userAgent: null };
    await query(
      `INSERT INTO auth_audit_logs (user_id, actor_id, event_type, details, ip_address, user_agent)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        userId,
        actorId ?? userId,
        String(eventType).slice(0, 60),
        details ? String(details).slice(0, 255) : null,
        ipAddress,
        userAgent,
      ]
    );
  } catch (err) {
    // Audit logging must not crash primary authentication flows.
    console.error('[AuditLogger] Failed to write audit event:', err.message);
  }
}

module.exports = {
  getClientMeta,
  logAuditEvent,
};
