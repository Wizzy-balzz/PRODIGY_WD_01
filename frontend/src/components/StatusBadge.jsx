import { Shield, User, CheckCircle2, Ban } from 'lucide-react';

export function RoleBadge({ role }) {
  const isAdmin = role === 'ADMIN';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-[0.12em] uppercase ${
        isAdmin
          ? 'border-champagne/40 bg-champagne/[0.12] text-champagne-light'
          : 'border-ivory/[0.14] bg-ivory/[0.04] text-ivory-muted'
      }`}
    >
      {isAdmin ? <Shield className="h-3 w-3" /> : <User className="h-3 w-3" />}
      {role}
    </span>
  );
}

export function StatusBadge({ status }) {
  const isActive = status === 'ACTIVE';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-[0.12em] uppercase ${
        isActive
          ? 'border-emeraldSoft/35 bg-emeraldSoft/[0.1] text-emeraldSoft'
          : 'border-crimsonSoft/35 bg-crimsonSoft/[0.1] text-crimsonSoft'
      }`}
    >
      {isActive ? <CheckCircle2 className="h-3 w-3" /> : <Ban className="h-3 w-3" />}
      {status}
    </span>
  );
}
