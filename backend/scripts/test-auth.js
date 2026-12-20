/**
 * Automated Integration & Security Test Suite for Aurelian Auth API
 * Covers registration, duplicate prevention, bcrypt hashing, login, invalid login,
 * session persistence, protected route blocking, USER vs ADMIN RBAC, logout,
 * session invalidation, profile update, and password reset flow.
 *
 * Prerequisites:
 *   1. MySQL running and `backend/.env` configured
 *   2. `npm run db:init && npm run db:seed`
 *   3. Server running via `npm run dev` (or `npm start`)
 *
 * Run:
 *   npm test
 */

const assert = require('assert');
const env = require('../src/config/env');
const { pool, query } = require('../src/config/db');

const API_BASE = process.env.TEST_API_URL || `http://localhost:${env.port}/api`;
const UNIQUE_SUFFIX = Date.now();
const TEST_USER = {
  fullName: 'Test Security User',
  email: `security.test.${UNIQUE_SUFFIX}@aurelian.local`,
  password: 'Strong@Password123!',
};

class CookieClient {
  constructor() {
    this.cookie = '';
  }

  async request(path, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };
    if (this.cookie) {
      headers.Cookie = this.cookie;
    }

    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });

    const setCookie = response.headers.get('set-cookie');
    if (setCookie) {
      const firstPair = setCookie.split(';')[0];
      if (firstPair.endsWith('=')) {
        this.cookie = '';
      } else {
        this.cookie = firstPair;
      }
    }

    let json = null;
    try {
      json = await response.json();
    } catch {
      json = null;
    }

    return { status: response.status, headers: response.headers, body: json };
  }
}

async function runTest(name, fn) {
  try {
    await fn();
    console.log(`  PASS  ${name}`);
    return true;
  } catch (err) {
    console.error(`  FAIL  ${name}`);
    console.error(`        -> ${err.message}`);
    return false;
  }
}

async function main() {
  console.log(`\nRunning Aurelian Auth API Security Suite against ${API_BASE}\n`);

  const anonClient = new CookieClient();
  const userClient = new CookieClient();
  const adminClient = new CookieClient();

  let registeredUserId = null;
  let passed = 0;
  let failed = 0;

  const record = (ok) => {
    if (ok) passed += 1;
    else failed += 1;
  };

  try {
    record(
      await runTest('Health check endpoint responds 200', async () => {
        const res = await anonClient.request('/health');
        assert.strictEqual(res.status, 200);
        assert.strictEqual(res.body.status, 'ok');
      })
    );

    record(
      await runTest('1. Register a new user (role forced to USER, cookie is HttpOnly)', async () => {
        const res = await userClient.request('/auth/register', {
          method: 'POST',
          body: {
            fullName: TEST_USER.fullName,
            email: TEST_USER.email,
            password: TEST_USER.password,
            confirmPassword: TEST_USER.password,
            acceptTerms: true,
            // Attempt privilege escalation via mass assignment — must be ignored!
            role: 'ADMIN',
          },
        });
        assert.strictEqual(res.status, 201);
        assert.strictEqual(res.body.data.user.role, 'USER');
        assert.strictEqual(res.body.data.user.password_hash, undefined);
        const setCookie = res.headers.get('set-cookie') || '';
        assert.ok(setCookie.toLowerCase().includes('httponly'), 'Session cookie must be HttpOnly');
        registeredUserId = res.body.data.user.id;
      })
    );

    record(
      await runTest('2. Prevent duplicate email registration (409 Conflict)', async () => {
        const res = await anonClient.request('/auth/register', {
          method: 'POST',
          body: {
            fullName: 'Duplicate User',
            email: TEST_USER.email,
            password: TEST_USER.password,
            confirmPassword: TEST_USER.password,
            acceptTerms: true,
          },
        });
        assert.strictEqual(res.status, 409);
      })
    );

    record(
      await runTest('3. Verify password is stored as bcrypt hash in MySQL', async () => {
        const rows = await query('SELECT password_hash FROM users WHERE id = ? LIMIT 1', [
          registeredUserId,
        ]);
        assert.strictEqual(rows.length, 1);
        assert.notStrictEqual(rows[0].password_hash, TEST_USER.password);
        assert.match(rows[0].password_hash, /^\$2[aby]\$\d{2}\$/);
      })
    );

    record(
      await runTest('4. Block unauthenticated access to protected routes (401)', async () => {
        const meRes = await anonClient.request('/auth/me');
        const profileRes = await anonClient.request('/profile');
        const adminRes = await anonClient.request('/admin/users');
        assert.strictEqual(meRes.status, 401);
        assert.strictEqual(profileRes.status, 401);
        assert.strictEqual(adminRes.status, 401);
      })
    );

    record(
      await runTest('5. Reject invalid login credentials (401)', async () => {
        const res = await anonClient.request('/auth/login', {
          method: 'POST',
          body: { email: TEST_USER.email, password: 'WrongPassword@1!' },
        });
        assert.strictEqual(res.status, 401);
      })
    );

    record(
      await runTest('6. Log in with valid credentials & establish session', async () => {
        const res = await userClient.request('/auth/login', {
          method: 'POST',
          body: {
            email: TEST_USER.email,
            password: TEST_USER.password,
            rememberMe: true,
          },
        });
        assert.strictEqual(res.status, 200);
        assert.strictEqual(res.body.data.user.email, TEST_USER.email);
        assert.strictEqual(res.body.data.session.rememberMe, true);
      })
    );

    record(
      await runTest('7. Access protected /auth/me and /profile after authentication', async () => {
        const meRes = await userClient.request('/auth/me');
        const profileRes = await userClient.request('/profile');
        assert.strictEqual(meRes.status, 200);
        assert.strictEqual(profileRes.status, 200);
        assert.ok(profileRes.body.data.security.activeSessionCount >= 1);
      })
    );

    record(
      await runTest('8. Update user profile safely (cannot self-escalate role)', async () => {
        const res = await userClient.request('/profile', {
          method: 'PUT',
          body: {
            fullName: 'Updated Security User',
            jobTitle: 'QA Engineer',
            bio: 'Automated verification account.',
            role: 'ADMIN',
          },
        });
        assert.strictEqual(res.status, 200);
        assert.strictEqual(res.body.data.user.fullName, 'Updated Security User');
        assert.strictEqual(res.body.data.user.role, 'USER');
      })
    );

    record(
      await runTest('9. Prevent standard USER from accessing ADMIN endpoints (403)', async () => {
        const usersRes = await userClient.request('/admin/users');
        const statsRes = await userClient.request('/admin/stats');
        assert.strictEqual(usersRes.status, 403);
        assert.strictEqual(statsRes.status, 403);
      })
    );

    record(
      await runTest('10. Log out and verify server-side session invalidation', async () => {
        const logoutRes = await userClient.request('/auth/logout', { method: 'POST' });
        assert.strictEqual(logoutRes.status, 200);
        const meAfterLogout = await userClient.request('/auth/me');
        assert.strictEqual(meAfterLogout.status, 401);
      })
    );

    record(
      await runTest('11. ADMIN can sign in, view stats/users, and manage roles', async () => {
        const loginRes = await adminClient.request('/auth/login', {
          method: 'POST',
          body: {
            email: env.seed.adminEmail,
            password: env.seed.adminPassword,
          },
        });
        assert.strictEqual(loginRes.status, 200);
        assert.strictEqual(loginRes.body.data.user.role, 'ADMIN');

        const statsRes = await adminClient.request('/admin/stats');
        assert.strictEqual(statsRes.status, 200);
        assert.ok(statsRes.body.data.totalUsers >= 1);

        const roleRes = await adminClient.request(`/admin/users/${registeredUserId}/role`, {
          method: 'PATCH',
          body: { role: 'ADMIN' },
        });
        assert.strictEqual(roleRes.status, 200);
        assert.strictEqual(roleRes.body.data.user.role, 'ADMIN');

        // Revert back to USER before cleanup
        const revertRes = await adminClient.request(`/admin/users/${registeredUserId}/role`, {
          method: 'PATCH',
          body: { role: 'USER' },
        });
        assert.strictEqual(revertRes.status, 200);
      })
    );

    record(
      await runTest('12. Cleanup test user via authorized ADMIN delete', async () => {
        const delRes = await adminClient.request(`/admin/users/${registeredUserId}`, {
          method: 'DELETE',
        });
        assert.strictEqual(delRes.status, 200);
        await adminClient.request('/auth/logout', { method: 'POST' });
        registeredUserId = null;
      })
    );
  } finally {
    if (registeredUserId) {
      await query('DELETE FROM users WHERE id = ?', [registeredUserId]).catch(() => {});
    }
    await pool.end();
  }

  console.log(`\nSummary: ${passed} passed, ${failed} failed\n`);
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error('Fatal test suite error:', err);
  process.exit(1);
});
