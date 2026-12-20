const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';

const sessionSecret =
  process.env.SESSION_SECRET ||
  (isProduction ? '' : 'dev-only-insecure-secret-change-in-env-file-aurelian-2026');

if (isProduction && (!sessionSecret || sessionSecret.length < 32)) {
  throw new Error(
    'SESSION_SECRET must be set to a cryptographically strong value (>= 32 chars) in production.'
  );
}

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const dbHost = process.env.DB_HOST || '127.0.0.1';
const isLocalDbHost = ['127.0.0.1', 'localhost', '::1'].includes(dbHost.toLowerCase());

// 1. Optional TLS/SSL configuration (preferred for production & remote MySQL)
const dbSslEnabled = process.env.DB_SSL_ENABLED === 'true';
const dbSslCaPath = process.env.DB_SSL_CA_PATH ? process.env.DB_SSL_CA_PATH.trim() : '';
const dbSslRejectUnauthorized = process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false';

let dbSsl = undefined;
if (dbSslEnabled) {
  dbSsl = {
    rejectUnauthorized: dbSslRejectUnauthorized,
  };
  if (dbSslCaPath) {
    const resolvedCaPath = path.resolve(path.resolve(__dirname, '../..'), dbSslCaPath);
    dbSsl.ca = fs.readFileSync(resolvedCaPath, 'utf8');
  }
}

// 2. Optional pinned RSA public key for caching_sha2_password without TLS
const dbServerPublicKeyPath = process.env.DB_SERVER_PUBLIC_KEY_PATH
  ? process.env.DB_SERVER_PUBLIC_KEY_PATH.trim()
  : '';
let dbServerPublicKey = undefined;
if (dbServerPublicKeyPath) {
  const resolvedKeyPath = path.resolve(path.resolve(__dirname, '../..'), dbServerPublicKeyPath);
  dbServerPublicKey = fs.readFileSync(resolvedKeyPath, 'utf8');
}

// 3. Public key retrieval fallback (local development only; NEVER silently enabled in production)
const requestedAllowPublicKeyRetrieval = process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL;
const hasSecureDbChannel = Boolean(dbSsl || dbServerPublicKey);

if (isProduction && requestedAllowPublicKeyRetrieval === 'true' && !hasSecureDbChannel) {
  throw new Error(
    'DB_ALLOW_PUBLIC_KEY_RETRIEVAL=true is disallowed in production without TLS. Configure DB_SSL_ENABLED=true or DB_SERVER_PUBLIC_KEY_PATH instead.'
  );
}

const dbAllowPublicKeyRetrieval =
  !hasSecureDbChannel &&
  !isProduction &&
  (requestedAllowPublicKeyRetrieval === 'true' ||
    (isLocalDbHost && requestedAllowPublicKeyRetrieval !== 'false'));

const env = {
  nodeEnv,
  isProduction,
  port: Number.parseInt(process.env.PORT || '5000', 10),
  allowedOrigins,
  db: {
    host: dbHost,
    port: Number.parseInt(process.env.DB_PORT || '3306', 10),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'aurelian_auth',
    connectionLimit: Number.parseInt(process.env.DB_CONNECTION_LIMIT || '10', 10),
    ssl: dbSsl,
    serverPublicKey: dbServerPublicKey,
    allowPublicKeyRetrieval: dbAllowPublicKeyRetrieval,
  },
  session: {
    secret: sessionSecret,
    cookieName: process.env.SESSION_COOKIE_NAME || 'aurelian.sid',
    cookieSecure:
      process.env.COOKIE_SECURE !== undefined
        ? process.env.COOKIE_SECURE === 'true'
        : isProduction,
    cookieSameSite: process.env.COOKIE_SAME_SITE || 'lax',
    ttlMs: Number.parseInt(process.env.SESSION_TTL_HOURS || '24', 10) * 60 * 60 * 1000,
    rememberTtlMs:
      Number.parseInt(process.env.SESSION_REMEMBER_DAYS || '14', 10) * 24 * 60 * 60 * 1000,
  },
  bcryptRounds: Math.min(Math.max(Number.parseInt(process.env.BCRYPT_ROUNDS || '12', 10), 10), 14),
  devReturnResetLink: !isProduction && process.env.DEV_RETURN_RESET_LINK === 'true',
  seed: {
    adminName: process.env.SEED_ADMIN_NAME || 'System Administrator',
    adminEmail: (process.env.SEED_ADMIN_EMAIL || 'admin@aurelian.local').toLowerCase(),
    adminPassword: process.env.SEED_ADMIN_PASSWORD || 'ChangeMe@Admin2026!',
    userName: process.env.SEED_USER_NAME || 'Elena Vance',
    userEmail: (process.env.SEED_USER_EMAIL || 'user@aurelian.local').toLowerCase(),
    userPassword: process.env.SEED_USER_PASSWORD || 'ChangeMe@User2026!',
  },
};

module.exports = env;
