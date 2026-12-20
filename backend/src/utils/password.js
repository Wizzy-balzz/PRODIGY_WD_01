const bcrypt = require('bcryptjs');
const env = require('../config/env');

// Pre-computed dummy hash used to equalize login response timing when email does not exist.
const DUMMY_HASH = bcrypt.hashSync('AurelianDummyTimingGuard#2026', env.bcryptRounds);

async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, env.bcryptRounds);
}

async function verifyPassword(plainPassword, passwordHash) {
  if (!passwordHash) {
    await bcrypt.compare(plainPassword, DUMMY_HASH);
    return false;
  }
  return bcrypt.compare(plainPassword, passwordHash);
}

module.exports = {
  hashPassword,
  verifyPassword,
};
