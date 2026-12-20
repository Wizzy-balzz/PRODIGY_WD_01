import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  KeyRound,
  Lock,
  Database,
  UserCog,
  Activity,
  Check,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const SECURITY_FEATURES = [
  {
    icon: Lock,
    title: 'Adaptive bcrypt Hashing',
    description:
      'Credentials are salted and hashed with cost factor 12 before touching storage. Plaintext passwords never leave memory or enter API payloads.',
  },
  {
    icon: KeyRound,
    title: 'HttpOnly Session Cookies',
    description:
      'Server-side sessions live in MySQL behind HttpOnly, SameSite cookies with session ID regeneration on login to stop fixation attacks.',
  },
  {
    icon: UserCog,
    title: 'Backend RBAC Enforcement',
    description:
      'Every privileged route reloads user role and status straight from the database, preventing client-side tampering or stale-token escalation.',
  },
  {
    icon: Database,
    title: 'Parameterized SQL Layer',
    description:
      'Every query runs via mysql2 prepared statements with strict unique constraints, foreign keys, and indexed lookup columns.',
  },
  {
    icon: ShieldCheck,
    title: 'Rate Limiting & Validation',
    description:
      'Dedicated throttles protect login, registration, and reset flows while express-validator normalizes and enforces input rules server-side.',
  },
  {
    icon: Activity,
    title: 'Security Audit Trail',
    description:
      'Registrations, logins, failed attempts, password resets, and admin role changes are recorded with IP and agent metadata.',
  },
];

const ROLE_MATRIX = [
  { capability: 'Access personal dashboard & session overview', user: true, admin: true },
  { capability: 'Edit profile details & change password securely', user: true, admin: true },
  { capability: 'Revoke prior sessions via password reset', user: true, admin: true },
  { capability: 'Inspect platform metrics & registered users', user: false, admin: true },
  { capability: 'Promote / demote USER and ADMIN roles', user: false, admin: true },
  { capability: 'Suspend accounts & view global security audit logs', user: false, admin: true },
];

export function LandingPage() {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <div className="relative overflow-hidden">
      {/* Decorative vertical hairline glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-[520px] w-px -translate-x-1/2 bg-gradient-to-b from-champagne/25 via-champagne/5 to-transparent"
      />

      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24 lg:px-8 lg:pb-28">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-champagne/25 bg-champagne/[0.06] px-4 py-1.5">
            <Sparkles className="h-3.5 w-3.5 text-champagne" />
            <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-champagne-light">
              Prodigy InfoTech · Task 01 · Identity &amp; Access
            </span>
          </div>

          <h1 className="font-serif text-5xl font-medium leading-[1.06] text-ivory sm:text-6xl lg:text-7xl">
            Quietly Engineered
            <span className="block bg-gradient-to-r from-champagne-light via-champagne to-champagne-deep bg-clip-text italic text-transparent">
              Authentication
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-ivory-muted sm:text-lg">
            A full-stack user authentication and role-based access platform built with React,
            Node.js, Express, and MySQL—uniting cryptographic rigor with an understated editorial
            interface.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            {isAuthenticated ? (
              <>
                <Link to="/dashboard" className="btn-gold w-full sm:w-auto">
                  Open Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {isAdmin && (
                  <Link to="/admin" className="btn-outline-gold w-full sm:w-auto">
                    Admin Console
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link to="/register" className="btn-gold w-full sm:w-auto">
                  Create Account
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/login" className="btn-outline-gold w-full sm:w-auto">
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Architectural Spec Strip */}
        <div className="mx-auto mt-16 grid max-w-4xl grid-cols-2 divide-ivory/[0.08] overflow-hidden rounded-2xl border border-ivory/[0.09] bg-charcoal/70 backdrop-blur-md sm:grid-cols-4 sm:divide-x">
          {[
            { label: 'Password Hashing', value: 'bcrypt · 12 Rounds' },
            { label: 'Session Store', value: 'MySQL + HttpOnly' },
            { label: 'Authorization', value: 'USER & ADMIN RBAC' },
            { label: 'API Protection', value: 'Helmet · Rate Limit' },
          ].map((item) => (
            <div key={item.label} className="px-5 py-5 text-center">
              <p className="text-[10px] uppercase tracking-[0.2em] text-stone-subtle">{item.label}</p>
              <p className="mt-1.5 font-serif text-lg font-medium text-ivory-soft">{item.value}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="divider-gold" />
      </div>

      {/* Security Architecture Section */}
      <section id="architecture" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <span className="eyebrow-label">Defense in Depth</span>
            <h2 className="mt-3 font-serif text-4xl font-medium text-ivory sm:text-5xl">
              Security crafted into every layer
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-ivory-muted">
            Frontend guards improve navigation experience, while every security invariant is
            enforced strictly inside Express middleware and relational MySQL constraints.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SECURITY_FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="group rounded-2xl border border-ivory/[0.08] bg-charcoal/70 p-7 transition-all duration-300 hover:border-champagne/30 hover:bg-charcoal-soft"
              >
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-champagne/25 bg-champagne/[0.07] text-champagne-light transition-transform duration-300 group-hover:scale-105">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-serif text-2xl font-medium text-ivory">{feature.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ivory-muted">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="divider-gold" />
      </div>

      {/* RBAC Matrix Section */}
      <section id="roles" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow-label">Role-Based Access Control</span>
          <h2 className="mt-3 font-serif text-4xl font-medium text-ivory sm:text-5xl">
            Clear privilege boundaries
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-ivory-muted sm:text-base">
            Self-registered accounts always receive the standard <span className="text-ivory-soft">USER</span> role. Administrative elevation happens strictly through authenticated <span className="text-champagne-light">ADMIN</span> operations.
          </p>
        </div>

        <div className="luxury-card mx-auto mt-12 max-w-4xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-ivory/[0.09] bg-obsidian/50">
                  <th className="px-6 py-4 text-xs font-medium uppercase tracking-[0.18em] text-stone-subtle">
                    Capability
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-medium uppercase tracking-[0.18em] text-ivory-muted">
                    User
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-medium uppercase tracking-[0.18em] text-champagne-light">
                    Admin
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ivory/[0.06]">
                {ROLE_MATRIX.map((row) => (
                  <tr key={row.capability} className="transition-colors hover:bg-ivory/[0.02]">
                    <td className="px-6 py-4 text-ivory-soft">{row.capability}</td>
                    <td className="px-6 py-4 text-center">
                      {row.user ? (
                        <Check className="mx-auto h-4 w-4 text-emeraldSoft" />
                      ) : (
                        <span className="text-stone-subtle">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {row.admin ? (
                        <Check className="mx-auto h-4 w-4 text-champagne-light" />
                      ) : (
                        <span className="text-stone-subtle">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-champagne/20 bg-gradient-to-br from-charcoal-soft via-charcoal to-obsidian px-6 py-16 text-center sm:px-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-0 h-48 w-96 -translate-x-1/2 rounded-full bg-champagne/10 blur-3xl"
          />
          <span className="eyebrow-label relative">Ready to Explore</span>
          <h2 className="relative mt-3 font-serif text-4xl font-medium text-ivory sm:text-5xl">
            Experience the authentication suite
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ivory-muted">
            Register a new account to test bcrypt hashing, MySQL session persistence, profile
            management, and protected route enforcement firsthand.
          </p>
          <div className="relative mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link to={isAuthenticated ? '/dashboard' : '/register'} className="btn-gold">
              {isAuthenticated ? 'Go to Dashboard' : 'Get Started'}
              <ArrowRight className="h-4 w-4" />
            </Link>
            {!isAuthenticated && (
              <Link to="/login" className="btn-ghost-ivory">
                Already have an account? Sign In
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
