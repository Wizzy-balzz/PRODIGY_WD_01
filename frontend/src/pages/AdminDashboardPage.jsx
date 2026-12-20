import { useCallback, useEffect, useState } from 'react';
import {
  Users,
  ShieldCheck,
  Activity,
  Search,
  Trash2,
  Ban,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { RoleBadge, StatusBadge } from '../components/StatusBadge';
import { ConfirmModal } from '../components/ConfirmModal';

function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatDateTime(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function AdminDashboardPage() {
  const { user: currentUser } = useAuth();

  const [activeTab, setActiveTab] = useState('users');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [modalAction, setModalAction] = useState(null);
  const [modalBusy, setModalBusy] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('q', search.trim());
      if (roleFilter) params.set('role', roleFilter);
      if (statusFilter) params.set('status', statusFilter);

      const [statsRes, usersRes, logsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get(`/admin/users?${params.toString()}`),
        api.get('/admin/audit-logs?limit=40'),
      ]);

      setStats(statsRes.data);
      setUsers(usersRes.data.users);
      setAuditLogs(logsRes.data.logs);
    } catch (err) {
      setError(err.message || 'Unable to load administrative data.');
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(loadData, 180);
    return () => clearTimeout(timer);
  }, [loadData]);

  const executeAction = async () => {
    if (!modalAction) return;
    setModalBusy(true);
    setError('');
    setNotice('');

    try {
      if (modalAction.type === 'role') {
        const res = await api.patch(`/admin/users/${modalAction.user.id}/role`, {
          role: modalAction.nextRole,
        });
        setNotice(res.message);
      } else if (modalAction.type === 'status') {
        const res = await api.patch(`/admin/users/${modalAction.user.id}/status`, {
          status: modalAction.nextStatus,
        });
        setNotice(res.message);
      } else if (modalAction.type === 'delete') {
        const res = await api.delete(`/admin/users/${modalAction.user.id}`);
        setNotice(res.message);
      }
      setModalAction(null);
      await loadData();
    } catch (err) {
      setError(err.message || 'Operation failed.');
      setModalAction(null);
    } finally {
      setModalBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-5 border-b border-ivory/[0.08] pb-8 md:flex-row md:items-end">
        <div>
          <span className="eyebrow-label">Administrator Console · RBAC Protected</span>
          <h1 className="mt-2 font-serif text-4xl font-medium text-ivory sm:text-5xl">
            Identity Governance
          </h1>
          <p className="mt-2 text-sm text-ivory-muted">
            Inspect registered accounts, manage role assignments, and monitor platform security events.
          </p>
        </div>

        <button type="button" onClick={loadData} className="btn-ghost-ivory self-start md:self-auto">
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Metrics */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Accounts', value: stats?.totalUsers ?? '—', sub: `${stats?.newLast7Days ?? 0} joined this week` },
          { label: 'Active Users', value: stats?.activeUsers ?? '—', sub: `${stats?.suspendedUsers ?? 0} suspended` },
          { label: 'Administrators', value: stats?.adminUsers ?? '—', sub: 'Protected RBAC tier' },
          { label: 'Live Sessions', value: stats?.activeSessions ?? '—', sub: 'Persisted in MySQL' },
        ].map((card) => (
          <div key={card.label} className="luxury-card-subtle p-5">
            <p className="text-[11px] uppercase tracking-[0.18em] text-stone-subtle">{card.label}</p>
            <p className="mt-2 font-serif text-4xl font-medium text-ivory">{card.value}</p>
            <p className="mt-1 text-xs text-ivory-muted">{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Alerts */}
      {notice && (
        <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-emeraldSoft/35 bg-emeraldSoft/[0.08] px-4 py-3 text-sm text-emeraldSoft">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}
      {error && (
        <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-crimsonSoft/35 bg-crimsonSoft/[0.08] px-4 py-3 text-sm text-crimsonSoft">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="mt-8 flex items-center gap-2 border-b border-ivory/[0.08]">
        <button
          type="button"
          onClick={() => setActiveTab('users')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
            activeTab === 'users'
              ? 'border-champagne text-champagne-light'
              : 'border-transparent text-ivory-muted hover:text-ivory'
          }`}
        >
          <Users className="h-4 w-4" />
          User Directory ({users.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('audit')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
            activeTab === 'audit'
              ? 'border-champagne text-champagne-light'
              : 'border-transparent text-ivory-muted hover:text-ivory'
          }`}
        >
          <Activity className="h-4 w-4" />
          Security Audit Logs
        </button>
      </div>

      {activeTab === 'users' ? (
        <section className="luxury-card mt-6 overflow-hidden">
          {/* Filters */}
          <div className="flex flex-col gap-3 border-b border-ivory/[0.08] bg-obsidian/45 p-5 md:flex-row md:items-center md:justify-between">
            <div className="relative w-full md:max-w-sm">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-subtle" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or email..."
                className="luxury-input py-2.5 pl-10"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                aria-label="Filter by role"
                className="luxury-input w-auto py-2.5 pr-8 text-xs"
              >
                <option value="">All Roles</option>
                <option value="ADMIN">ADMIN</option>
                <option value="USER">USER</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by status"
                className="luxury-input w-auto py-2.5 pr-8 text-xs"
              >
                <option value="">All Statuses</option>
                <option value="ACTIVE">ACTIVE</option>
                <option value="SUSPENDED">SUSPENDED</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead>
                <tr className="border-b border-ivory/[0.08] bg-obsidian/30 text-[11px] uppercase tracking-[0.18em] text-stone-subtle">
                  <th className="px-5 py-3.5 font-medium">User</th>
                  <th className="px-5 py-3.5 font-medium">Role</th>
                  <th className="px-5 py-3.5 font-medium">Status</th>
                  <th className="px-5 py-3.5 font-medium">Sessions</th>
                  <th className="px-5 py-3.5 font-medium">Joined</th>
                  <th className="px-5 py-3.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ivory/[0.06]">
                {loading && users.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-sm text-stone-subtle">
                      Loading users...
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-sm text-stone-subtle">
                      No accounts match the selected filters.
                    </td>
                  </tr>
                ) : (
                  users.map((row) => {
                    const isSelf = row.id === currentUser.id;
                    const nextRole = row.role === 'ADMIN' ? 'USER' : 'ADMIN';
                    const nextStatus = row.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';

                    return (
                      <tr key={row.id} className="transition-colors hover:bg-ivory/[0.02]">
                        <td className="px-5 py-4">
                          <p className="font-medium text-ivory-soft">
                            {row.fullName}
                            {isSelf && (
                              <span className="ml-2 text-[10px] uppercase tracking-[0.14em] text-champagne">
                                (You)
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-stone-subtle">{row.email}</p>
                        </td>
                        <td className="px-5 py-4">
                          <RoleBadge role={row.role} />
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge status={row.status} />
                        </td>
                        <td className="px-5 py-4 text-xs text-ivory-muted">{row.activeSessions}</td>
                        <td className="px-5 py-4 text-xs text-ivory-muted">
                          {formatDate(row.createdAt)}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              disabled={isSelf}
                              onClick={() =>
                                setModalAction({ type: 'role', user: row, nextRole })
                              }
                              title={isSelf ? 'Cannot change your own role' : `Set role to ${nextRole}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-champagne/30 bg-champagne/[0.05] px-2.5 py-1.5 text-[11px] font-medium text-champagne-light transition-colors hover:bg-champagne/[0.14] disabled:cursor-not-allowed disabled:opacity-35"
                            >
                              <ShieldCheck className="h-3.5 w-3.5" />
                              Make {nextRole}
                            </button>

                            <button
                              type="button"
                              disabled={isSelf}
                              onClick={() =>
                                setModalAction({ type: 'status', user: row, nextStatus })
                              }
                              title={isSelf ? 'Cannot suspend yourself' : `${nextStatus === 'SUSPENDED' ? 'Suspend' : 'Activate'} account`}
                              className="rounded-lg border border-ivory/[0.12] p-1.5 text-ivory-muted transition-colors hover:border-ivory/35 hover:text-ivory disabled:cursor-not-allowed disabled:opacity-35"
                            >
                              {row.status === 'ACTIVE' ? (
                                <Ban className="h-3.5 w-3.5" />
                              ) : (
                                <CheckCircle2 className="h-3.5 w-3.5 text-emeraldSoft" />
                              )}
                            </button>

                            <button
                              type="button"
                              disabled={isSelf}
                              onClick={() => setModalAction({ type: 'delete', user: row })}
                              title={isSelf ? 'Cannot delete your own account' : 'Delete user'}
                              className="rounded-lg border border-crimsonSoft/25 p-1.5 text-crimsonSoft/80 transition-colors hover:border-crimsonSoft/60 hover:bg-crimsonSoft/10 hover:text-crimsonSoft disabled:cursor-not-allowed disabled:opacity-30"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section className="luxury-card mt-6 divide-y divide-ivory/[0.06] overflow-hidden">
          {auditLogs.length === 0 ? (
            <p className="p-8 text-center text-sm text-stone-subtle">No audit logs recorded yet.</p>
          ) : (
            auditLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-col justify-between gap-2 px-6 py-4 transition-colors hover:bg-ivory/[0.02] sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded border border-champagne/25 bg-champagne/[0.08] px-2 py-0.5 text-[10px] font-medium tracking-[0.14em] text-champagne-light">
                      {log.eventType}
                    </span>
                    <span className="text-xs text-ivory-soft">
                      {log.userEmail || log.actorEmail || 'Anonymous'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-ivory-muted">{log.details}</p>
                </div>
                <div className="shrink-0 text-[11px] text-stone-subtle sm:text-right">
                  <p className="text-ivory-muted">{formatDateTime(log.createdAt)}</p>
                  <p>IP: {log.ipAddress}</p>
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {/* Confirmation Modal */}
      <ConfirmModal
        open={Boolean(modalAction)}
        busy={modalBusy}
        variant={modalAction?.type === 'delete' || modalAction?.nextStatus === 'SUSPENDED' ? 'danger' : 'gold'}
        title={
          modalAction?.type === 'role'
            ? `Change role to ${modalAction.nextRole}?`
            : modalAction?.type === 'status'
              ? modalAction.nextStatus === 'SUSPENDED'
                ? 'Suspend user account?'
                : 'Reactivate user account?'
              : 'Delete user permanently?'
        }
        description={
          modalAction?.type === 'role'
            ? `Update permissions for ${modalAction.user.fullName} (${modalAction.user.email}) from ${modalAction.user.role} to ${modalAction.nextRole}. This takes effect immediately on their next request.`
            : modalAction?.type === 'status'
              ? modalAction.nextStatus === 'SUSPENDED'
                ? `Suspending ${modalAction.user.email} immediately revokes all active MySQL sessions and blocks future logins.`
                : `Reactivating ${modalAction.user.email} restores normal sign-in access.`
              : `This permanently deletes ${modalAction?.user?.email} and cascades removal of all associated sessions. This action cannot be undone.`
        }
        confirmLabel={
          modalAction?.type === 'delete'
            ? 'Delete Account'
            : modalAction?.type === 'role'
              ? `Update to ${modalAction.nextRole}`
              : modalAction?.nextStatus === 'SUSPENDED'
                ? 'Suspend Account'
                : 'Reactivate'
        }
        onConfirm={executeAction}
        onClose={() => !modalBusy && setModalAction(null)}
      />
    </div>
  );
}
