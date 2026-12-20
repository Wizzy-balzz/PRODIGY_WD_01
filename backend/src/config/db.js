const mysql = require('mysql2/promise');
const env = require('./env');

// Shared MySQL connection options supporting caching_sha2_password securely:
// 1. Prefer TLS (`env.db.ssl`)
// 2. Or a pinned trusted RSA public key (`env.db.serverPublicKey`)
// 3. Only in local non-production dev without TLS/pinned key, allow public key retrieval
const baseConnectionConfig = {
  host: env.db.host,
  port: env.db.port,
  user: env.db.user,
  password: env.db.password,
  charset: 'utf8mb4',
  ...(env.db.ssl ? { ssl: env.db.ssl } : {}),
  ...(env.db.serverPublicKey ? { serverPublicKey: env.db.serverPublicKey } : {}),
  ...(env.db.allowPublicKeyRetrieval ? { allowPublicKeyRetrieval: true } : {}),
};

const pool = mysql.createPool({
  ...baseConnectionConfig,
  database: env.db.database,
  waitForConnections: true,
  connectionLimit: env.db.connectionLimit,
  queueLimit: 0,
  timezone: 'Z',
});

/**
 * Ensures the target database and all required tables exist idempotently.
 */
async function ensureDatabaseAndSchema() {
  // Connect without selecting database first so CREATE DATABASE succeeds on fresh setups.
  const bootstrapConnection = await mysql.createConnection(baseConnectionConfig);

  const safeDbName = env.db.database.replace(/[^a-zA-Z0-9_]/g, '');
  if (!safeDbName) {
    await bootstrapConnection.end();
    throw new Error('Invalid DB_NAME environment variable.');
  }

  try {
    await bootstrapConnection.query(
      `CREATE DATABASE IF NOT EXISTS \`${safeDbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
  } finally {
    await bootstrapConnection.end();
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      full_name VARCHAR(120) NOT NULL,
      email VARCHAR(191) NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      role ENUM('USER', 'ADMIN') NOT NULL DEFAULT 'USER',
      status ENUM('ACTIVE', 'SUSPENDED') NOT NULL DEFAULT 'ACTIVE',
      job_title VARCHAR(120) NULL DEFAULT NULL,
      bio VARCHAR(500) NULL DEFAULT NULL,
      terms_accepted_at DATETIME NULL DEFAULT NULL,
      last_login_at DATETIME NULL DEFAULT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uq_users_email (email),
      KEY idx_users_role (role),
      KEY idx_users_status (status),
      KEY idx_users_created_at (created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS sessions (
      session_id VARCHAR(128) NOT NULL,
      user_id BIGINT UNSIGNED NULL DEFAULT NULL,
      expires_at BIGINT UNSIGNED NOT NULL,
      data MEDIUMTEXT NOT NULL,
      ip_address VARCHAR(45) NULL DEFAULT NULL,
      user_agent VARCHAR(255) NULL DEFAULT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (session_id),
      KEY idx_sessions_user_id (user_id),
      KEY idx_sessions_expires_at (expires_at),
      CONSTRAINT fk_sessions_user
        FOREIGN KEY (user_id) REFERENCES users (id)
        ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      user_id BIGINT UNSIGNED NOT NULL,
      token_hash CHAR(64) NOT NULL,
      expires_at DATETIME NOT NULL,
      used_at DATETIME NULL DEFAULT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uq_reset_token_hash (token_hash),
      KEY idx_reset_user_id (user_id),
      KEY idx_reset_expires_at (expires_at),
      CONSTRAINT fk_reset_tokens_user
        FOREIGN KEY (user_id) REFERENCES users (id)
        ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS auth_audit_logs (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      user_id BIGINT UNSIGNED NULL DEFAULT NULL,
      actor_id BIGINT UNSIGNED NULL DEFAULT NULL,
      event_type VARCHAR(60) NOT NULL,
      details VARCHAR(255) NULL DEFAULT NULL,
      ip_address VARCHAR(45) NULL DEFAULT NULL,
      user_agent VARCHAR(255) NULL DEFAULT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_audit_user_id (user_id),
      KEY idx_audit_event_type (event_type),
      KEY idx_audit_created_at (created_at),
      CONSTRAINT fk_audit_user
        FOREIGN KEY (user_id) REFERENCES users (id)
        ON DELETE SET NULL,
      CONSTRAINT fk_audit_actor
        FOREIGN KEY (actor_id) REFERENCES users (id)
        ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}

async function query(sql, params = []) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}

module.exports = {
  pool,
  query,
  ensureDatabaseAndSchema,
};
