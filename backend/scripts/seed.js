const env = require('../src/config/env');
const { pool, query, ensureDatabaseAndSchema } = require('../src/config/db');
const { hashPassword } = require('../src/utils/password');

async function upsertUser({ fullName, email, password, role, jobTitle, bio }) {
  const existing = await query('SELECT id, role FROM users WHERE email = ? LIMIT 1', [email]);
  if (existing.length > 0) {
    console.log(`[db:seed] Skipping existing account: ${email} (${existing[0].role})`);
    return;
  }

  const passwordHash = await hashPassword(password);
  await query(
    `INSERT INTO users (full_name, email, password_hash, role, status, job_title, bio, terms_accepted_at)
     VALUES (?, ?, ?, ?, 'ACTIVE', ?, ?, UTC_TIMESTAMP())`,
    [fullName, email, passwordHash, role, jobTitle, bio]
  );

  console.log(`[db:seed] Created ${role} account: ${email}`);
}

async function seed() {
  await ensureDatabaseAndSchema();

  await upsertUser({
    fullName: env.seed.adminName,
    email: env.seed.adminEmail,
    password: env.seed.adminPassword,
    role: 'ADMIN',
    jobTitle: 'Security Architect',
    bio: 'Manages identity governance, role permissions, and platform audit oversight.',
  });

  await upsertUser({
    fullName: env.seed.userName,
    email: env.seed.userEmail,
    password: env.seed.userPassword,
    role: 'USER',
    jobTitle: 'Product Designer',
    bio: 'Standard workspace member demonstrating protected user-level access control.',
  });

  await pool.end();
  console.log('[db:seed] Completed successfully.');
}

seed().catch((err) => {
  console.error('[db:seed] Failed:', err.message);
  process.exit(1);
});
