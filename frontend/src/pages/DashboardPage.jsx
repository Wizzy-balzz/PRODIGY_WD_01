import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  UserCircle2,
  LogOut,
  Clock,
  Laptop,
  Activity,
  ArrowRight,
  Calendar,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { RoleBadge, StatusBadge } from '../components/StatusBadge';

function formatDateTime(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function formatEventLabel(eventType) {
  return String(eventType || '')
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function DashboardPage() {
  const { user, session, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const [details, setDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .get('/profile')
      .then((res) => {
        if (active) setDetails(res.data.security);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load security activity.');
      })
      .finally(() => {
        if (active) setLoadingDetails(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-6 border-b border-ivory/[0.08] pb-8 md:flex-row md:items-end">
        <div>
          <span className="eyebrow-label">Protected Member Workspace</span>
          <h1 className="mt-2 font-serif text-4xl font-medium text-ivory sm:text-5xl">
            Welcome back,{' '}
            <span className="italic text-champagne-light">
              {user.fullName.split(' ')[0]}
            </span>
          </h1>
          <p className="mt-2 text-sm text-ivory-muted">
            Your identity has been verified via an encrypted HttpOnly session stored in MySQL.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link to="/profile" className="btn-outline-gold py-2.5">
            <UserCircle2 className="h-4 w-4" />
            Manage Profile
          </Link>
          {isAdmin && (
            <Link to="/admin" className="btn-gold py-2.5">
              <ShieldCheck className="h-4 w-4" />
              Admin Console
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="btn-ghost-ivory border-crimsonSoft/30 text-crimsonSoft hover:border-crimsonSoft/60 hover:bg-crimsonSoft/[0.08] hover:text-crimsonSoft"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="luxury-card-subtle p-5">
          <p className="text-[11px] uppercase tracking-[0.18em] text-stone-subtle">Access Role</p>
          <div className="mt-3">
            <RoleBadge role={user.role} />
          </div>
          <p className="mt-3 text-xs text-ivory-muted">
            {isAdmin ? 'Full administrative & RBAC control' : 'Standard member permissions'}
          </p>
        </div>

        <div className="luxury-card-subtle p-5">
          <p className="text-[11px] uppercase tracking-[0.18em] text-stone-subtle">Account Status</p>
          <div className="mt-3">
            <StatusBadge status={user.status} />
          </div>
          <p className="mt-3 text-xs text-ivory-muted">Verified against live database state</p>
        </div>

        <div className="luxury-card-subtle p-5">
          <p className="text-[11px] uppercase tracking-[0.18em] text-stone-subtle">Active Sessions</p>
          <p className="mt-2 font-serif text-3xl font-medium text-ivory">
            {loadingDetails ? '—' : details?.activeSessionCount ?? 1}
          </p>
          <p className="mt-1 text-xs text-ivory-muted">
            {session?.rememberMe ? 'Extended 14-day cookie' : 'Standard 24-hour cookie'}
          </p>
        </div>

        <div className="luxury-card-subtle p-5">
          <p className="text-[11px] uppercase tracking-[0.18em] text-stone-subtle">Member Since</p>
          <p className="mt-2 font-serif text-2xl font-medium text-ivory">
            {new Date(user.createdAt).toLocaleDateString(undefined, {
              month: 'short',
              year: 'numeric',
            })}
          </p>
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-ivory-muted">
            <Calendar className="h-3.5 w-3.5 text-champagne/80" />
            Last login {formatDateTime(user.lastLoginAt)}
          </p>
        </div>
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-crimsonSoft/35 bg-crimsonSoft/[0.08] px-4 py-3 text-sm text-crimsonSoft">
          {error}
        </div>
      )}

      {/* Main Content Grid */}
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* Account Details Card */}
        <section className="luxury-card p-6 sm:p-7 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-medium text-ivory">Identity Profile</h2>
            <Link
              to="/profile"
              className="inline-flex items-center gap-1 text-xs text-champagne-light hover:underline"
            >
              Edit
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="my-4 divider-gold" />

          <dl className="space-y-4 text-sm">
            <div>
              <dt className="text-[11px] uppercase tracking-[0.18em] text-stone-subtle">
                Full Name
              </dt>
              <dd className="mt-1 text-ivory-soft">{user.fullName}</dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-[0.18em] text-stone-subtle">
                Email Address
              </dt>
              <dd className="mt-1 text-ivory-soft">{user.email}</dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-[0.18em] text-stone-subtle">
                Title / Role Note
              </dt>
              <dd className="mt-1 text-ivory-muted">
                {user.jobTitle || 'Not specified — add one in Profile'}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-[0.18em] text-stone-subtle">Bio</dt>
              <dd className="mt-1 leading-relaxed text-ivory-muted">
                {user.bio || 'No biography added yet.'}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-[0.18em] text-stone-subtle">
                Current Session Expires
              </dt>
              <dd className="mt-1 flex items-center gap-2 text-ivory-muted">
                <Clock className="h-3.5 w-3.5 text-champagne/80" />
                {session?.expiresAt ? formatDateTime(session.expiresAt) : 'Active session'}
              </dd>
            </div>
          </dl>
        </section>

        {/* Sessions & Audit Activity */}
        <div className="space-y-6 lg:col-span-7">
          <section className="luxury-card p-6 sm:p-7">
            <div className="flex items-center gap-2.5">
              <Laptop className="h-4 w-4 text-champagne-light" />
              <h2 className="font-serif text-2xl font-medium text-ivory">Active Sessions</h2>
            </div>
            <p className="mt-1 text-xs text-ivory-muted">
              Changing your password immediately invalidates every other session listed below.
            </p>

            <div className="mt-5 space-y-3">
              {loadingDetails ? (
                <p className="text-sm text-stone-subtle">Loading active sessions...</p>
              ) : details?.activeSessions?.length ? (
                details.activeSessions.map((item) => (
                  <div
                    key={item.idHint}
                    className="flex flex-col justify-between gap-2 rounded-xl border border-ivory/[0.08] bg-obsidian/60 px-4 py-3 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-ivory-soft">
                          Session ···{item.idHint}
                        </span>
                        {item.isCurrent && (
                          <span className="rounded-full border border-emeraldSoft/40 bg-emeraldSoft/10 px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-emeraldSoft">
                            Current
                          </span>
                        )}
                      </div>
                      <p className="mt-1 truncate text-xs text-stone-subtle">
                        {item.userAgent}
                      </p>
                    </div>
                    <div className="shrink-0 text-left text-[11px] text-ivory-muted sm:text-right">
                      <p>IP: {item.ipAddress}</p>
                      <p className="text-stone-subtle">
                        Expires {formatDateTime(item.expiresAt)}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-stone-subtle">No active session records found.</p>
              )}
            </div>
          </section>

          <section className="luxury-card p-6 sm:p-7">
            <div className="flex items-center gap-2.5">
              <Activity className="h-4 w-4 text-champagne-light" />
              <h2 className="font-serif text-2xl font-medium text-ivory">Recent Security Activity</h2>
            </div>

            <div className="mt-5 divide-y divide-ivory/[0.06]">
              {loadingDetails ? (
                <p className="text-sm text-stone-subtle">Loading activity log...</p>
              ) : details?.recentActivity?.length ? (
                details.recentActivity.map((log) => (
                  <div
                    key={log.id}
                    className="flex flex-col justify-between gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-sm text-ivory-soft">{formatEventLabel(log.eventType)}</p>
                      <p className="text-xs text-stone-subtle">{log.details}</p>
                    </div>
                    <div className="shrink-0 text-[11px] text-ivory-muted sm:text-right">
                      <p>{formatDateTime(log.createdAt)}</p>
                      <p className="text-stone-subtle">{log.ipAddress}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-stone-subtle">No security events recorded yet.</p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
