# Aurelian — Secure User Authentication System

**Prodigy InfoTech · Full-Stack Web Development Internship · Task 01**

A full-stack user authentication, session management, and role-based access control (RBAC) platform built with **React**, **Node.js**, **Express**, and **MySQL**. Designed with a refined luxury-inspired dark editorial interface (deep charcoal, warm ivory, champagne gold, serif display typography) backed by real server-side security controls.

---

## 1. Project Objective

Deliver a production-style authentication platform that demonstrates end-to-end engineering across frontend UX, REST API design, relational database modeling, cryptographic password storage, stateful server-side sessions, and strict backend authorization.

---

## 2. Core Features

### Authentication & Sessions
- **User Registration** with full name, email, strong password policy, confirm password, terms acceptance, and duplicate-email prevention (`409 Conflict`).
- **Secure Password Hashing** via `bcryptjs` (cost factor 12; plaintext passwords are never stored, logged, or returned).
- **Secure Login** with show/hide password toggle, timing-attack mitigation, generic error responses (prevents user enumeration), and **Remember Me** (extends server-side session lifetime from 24 hours to 14 days without storing passwords in browser storage).
- **Session Management** using `express-session` with a custom **MySQL session store** (`sessions` table), `HttpOnly` + `SameSite=Lax` cookies, custom cookie name (`aurelian.sid`), `session.regenerate()` on login/register (session fixation defense), and full DB invalidation on logout.
- **Password Recovery Flow** using cryptographically random single-use tokens stored as **SHA-256 hashes** with 30-minute expiry (`password_reset_tokens` table). Changing or resetting a password automatically revokes prior active sessions.

### Authorization & Dashboards
- **Backend RBAC Middleware** (`requireAuth`, `requireRole('ADMIN')`) that reloads user role and account status directly from MySQL on every request.
- **Mass Assignment Protection**: self-registration hardcodes `role = 'USER'` server-side; profile updates restrict editable columns strictly to `full_name`, `job_title`, and `bio`.
- **User Dashboard** displaying personalized greeting, role and status badges, session expiry, active devices/sessions list, recent personal security activity, and sign-out.
- **Profile Page** supporting personal detail updates and current-password-verified password rotation (revokes all other active sessions).
- **Admin Dashboard** (`ADMIN` only) with platform metrics, searchable/filterable user directory, role promotion/demotion, account suspension/reactivation (immediately revokes user sessions), user deletion, and global security audit logs. Includes safeguards preventing self-lockout or removing the last active administrator.
- **Access Denied (403) & Not Found (404)** pages with clear navigation.

---

## 3. Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, React Router v6, Vite 6, Tailwind CSS 3, Lucide Icons |
| **Typography & Theme** | Cormorant Garamond + Inter, deep charcoal / warm ivory / champagne gold |
| **Backend** | Node.js (18+), Express 4, `express-session`, `express-validator`, `helmet`, `cors`, `express-rate-limit` |
| **Security & Auth** | `bcryptjs` (pure-JS Blowfish bcrypt, cost factor 12), Node `crypto` (SHA-256 reset tokens), HttpOnly cookies |
| **Database** | MySQL 8+ via `mysql2/promise` parameterized prepared statements |

> **Why `bcryptjs`?** It produces standard bcrypt hashes (`$2a$` / `$2b$` compatible) with identical algorithmic security while avoiding native C++ addon compilation failures on Windows machines without Visual Studio Build Tools.

---

## 4. Folder Structure

```text
task1/
├── .env.example
├── .gitignore
├── package.json
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── database/
│   │   └── schema.sql                 # Standalone MySQL DDL
│   ├── scripts/
│   │   ├── init-db.js                 # Idempotent DB & table bootstrap
│   │   ├── seed.js                    # Seeds initial ADMIN and USER accounts
│   │   └── test-auth.js               # Automated end-to-end API security test suite
│   └── src/
│       ├── server.js                  # Entry point + graceful shutdown
│       ├── app.js                     # Express middleware, CORS, session, routes
│       ├── config/
│       │   ├── env.js                 # Environment variable loading & checks
│       │   └── db.js                  # MySQL pool + parameterized query helper
│       ├── session/
│       │   └── mysqlSessionStore.js   # Custom MySQL-backed express-session store
│       ├── middleware/
│       │   ├── auth.js                # requireAuth, requireRole, formatUser
│       │   ├── rateLimiter.js         # Global, login, register, reset limiters
│       │   ├── validate.js            # express-validator schemas
│       │   └── errorHandler.js        # Safe 404 and centralized error handler
│       ├── controllers/
│       │   ├── authController.js
│       │   ├── profileController.js
│       │   └── adminController.js
│       ├── routes/
│       │   ├── authRoutes.js
│       │   ├── profileRoutes.js
│       │   └── adminRoutes.js
│       └── utils/
│           ├── password.js            # bcrypt hash/verify + timing guard
│           ├── token.js               # Reset token generation & SHA-256 hashing
│           └── auditLogger.js         # Security audit log writer
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js                 # Proxies /api -> http://localhost:5000
    ├── tailwind.config.js
    ├── postcss.config.js
    └── src/
        ├── main.jsx
        ├── index.css
        ├── App.jsx
        ├── api/client.js              # Fetch wrapper with credentials: 'include'
        ├── context/AuthContext.jsx
        ├── components/
        │   ├── BrandMark.jsx
        │   ├── Navbar.jsx
        │   ├── Footer.jsx
        │   ├── ProtectedRoute.jsx
        │   ├── FormField.jsx
        │   ├── PasswordStrength.jsx
        │   ├── StatusBadge.jsx
        │   ├── ConfirmModal.jsx
        │   └── FullPageLoader.jsx
        └── pages/
            ├── LandingPage.jsx
            ├── RegisterPage.jsx
            ├── LoginPage.jsx
            ├── ForgotPasswordPage.jsx
            ├── ResetPasswordPage.jsx
            ├── DashboardPage.jsx
            ├── ProfilePage.jsx
            ├── AdminDashboardPage.jsx
            ├── AccessDeniedPage.jsx
            └── NotFoundPage.jsx
```

---

## 5. Database Schema

The schema defines four normalized InnoDB tables (`utf8mb4_unicode_ci`) with foreign keys, unique constraints, and indexes (`backend/database/schema.sql`):

1. **`users`** — `id`, `full_name`, `email` (`UNIQUE`), `password_hash`, `role` (`ENUM('USER','ADMIN')`), `status` (`ENUM('ACTIVE','SUSPENDED')`), `job_title`, `bio`, `terms_accepted_at`, `last_login_at`, `created_at`, `updated_at`.
2. **`sessions`** — `session_id` (`PK`), `user_id` (`FK -> users.id ON DELETE CASCADE`), `expires_at`, `data`, `ip_address`, `user_agent`, `created_at`, `updated_at`.
3. **`password_reset_tokens`** — `id`, `user_id` (`FK -> users.id ON DELETE CASCADE`), `token_hash` (`UNIQUE CHAR(64)`), `expires_at`, `used_at`, `created_at`.
4. **`auth_audit_logs`** — `id`, `user_id`, `actor_id`, `event_type`, `details`, `ip_address`, `user_agent`, `created_at`.

---

## 6. Setup & Installation

### Prerequisites
- **Node.js** 18.11+ and **npm**
- **MySQL** 8.0+ (running locally or remotely)

### Step 1 — Install Dependencies
```bash
npm run install:all
```

### Step 2 — Configure Environment Variables
Copy `backend/.env.example` to `backend/.env` and update your MySQL credentials and a strong random `SESSION_SECRET`:

```bash
# PowerShell
Copy-Item backend\.env.example backend\.env

# Generate a strong session secret
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

> Never commit `backend/.env` or real credentials to Git.

### Step 3 — Initialize & Seed the Database
You can either run the Node bootstrap script (creates database + tables automatically) or import `backend/database/schema.sql` directly in MySQL Workbench / CLI:

```bash
npm run db:init
npm run db:seed
```

Default seed accounts (change them inside `backend/.env` before seeding):
- **Admin:** `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`
- **User:** `SEED_USER_EMAIL` / `SEED_USER_PASSWORD`

### Step 4 — Run Development Servers
Open two terminals:

```bash
# Terminal 1 — Backend API (http://localhost:5000)
npm run dev:backend

# Terminal 2 — Frontend App (http://localhost:5173)
npm run dev:frontend
```

Vite automatically proxies `/api` requests to `http://localhost:5000`, keeping session cookies same-origin during local development.

---

## 7. API Documentation

Base URL: `/api`

### Auth Endpoints
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | API health check |
| `POST` | `/api/auth/register` | Public | Register a new `USER` account and start session |
| `POST` | `/api/auth/login` | Public | Authenticate credentials and issue HttpOnly session cookie |
| `POST` | `/api/auth/logout` | Public/Auth | Destroy session in MySQL and clear session cookie |
| `GET` | `/api/auth/me` | Authenticated | Return current user and session metadata |
| `POST` | `/api/auth/forgot-password` | Public | Generate single-use password reset token (returns `devResetUrl` only in dev mode) |
| `POST` | `/api/auth/reset-password` | Public | Validate reset token, update password, revoke all sessions |

### Profile Endpoints (Authenticated)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/profile` | Authenticated | Profile details, active sessions, personal audit events |
| `PUT` | `/api/profile` | Authenticated | Update `fullName`, `jobTitle`, `bio` |
| `PUT` | `/api/profile/password` | Authenticated | Verify current password, rotate hash, revoke other sessions |

### Admin Endpoints (`ADMIN` Role Required)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/admin/stats` | `ADMIN` | Total/active/suspended/admin counts & live sessions |
| `GET` | `/api/admin/users` | `ADMIN` | Paginated user list with `?q=`, `?role=`, `?status=` filters |
| `PATCH` | `/api/admin/users/:id/role` | `ADMIN` | Promote or demote user (`USER` / `ADMIN`) |
| `PATCH` | `/api/admin/users/:id/status` | `ADMIN` | Suspend or activate user (suspending revokes sessions) |
| `DELETE` | `/api/admin/users/:id` | `ADMIN` | Delete user account and cascade sessions |
| `GET` | `/api/admin/audit-logs` | `ADMIN` | Recent security audit log events |

---

## 8. Automated Testing

With MySQL running, seeded, and the backend server started:

```bash
npm run test:backend
```

`backend/scripts/test-auth.js` verifies:
1. Health check endpoint
2. User registration, forced `USER` role (mass assignment resistance), and `HttpOnly` cookie flag
3. Duplicate email rejection (`409`)
4. Direct MySQL verification that password is stored as a bcrypt hash
5. Unauthenticated route blocking (`401` on `/auth/me`, `/profile`, `/admin/users`)
6. Invalid login rejection (`401`)
7. Valid login + Remember Me session creation
8. Protected `/auth/me` and `/profile` access
9. Safe profile updates without role escalation
10. Standard `USER` blocked from `ADMIN` endpoints (`403`)
11. Logout and server-side session invalidation (`401` on subsequent `/auth/me`)
12. `ADMIN` login, stats retrieval, role promotion/demotion, and test user cleanup

> **Execution Note:** Automated test execution and screenshot capture were **not run inside the agent session** because `run_command` could not spawn PowerShell in the host environment (`powershell` missing from `%PATH%`). Run the commands in Section 6 & 8 locally once PowerShell/terminal is available to verify and capture screenshots for your submission.

---

## 9. Internship Evaluation Summary

- **Objective:** Build a complete, secure user authentication and RBAC system for Prodigy InfoTech Task 01.
- **Security Mechanisms:** bcrypt cost-12 hashing, custom MySQL session store, `HttpOnly` + `SameSite` cookies, session regeneration on login, SHA-256 single-use password reset tokens, backend-enforced RBAC with live DB re-checks, parameterized SQL queries, Helmet headers, CORS allowlist, rate limiting, and audit logging.
- **Key Challenges & Solutions:**
  - *Session fixation & stale roles:* solved via `req.session.regenerate()` on auth transitions and reloading user role/status from MySQL inside `requireAuth`.
  - *Privilege escalation:* solved by hardcoding `'USER'` on registration, restricting editable fields on profile updates, and protecting the last active administrator with row-level `FOR UPDATE` transactions.
  - *Password recovery without SMTP in dev:* solved with hashed single-use reset tokens and a development-only `devResetUrl` strictly disabled when `NODE_ENV=production`.
- **Key Learning Outcomes:** Designing defense-in-depth authentication flows, modeling normalized relational schemas for identity/sessions/audit trails, and pairing strict backend security with a cohesive commercial-grade React UI.
#   P R O D I G Y _ W D _ 0 1  
 