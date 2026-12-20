import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function AccessDeniedPage() {
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-2xl items-center px-4 py-16 sm:px-6">
      <div className="luxury-card w-full p-10 text-center sm:p-14">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-crimsonSoft/35 bg-crimsonSoft/[0.08] text-crimsonSoft">
          <ShieldAlert className="h-8 w-8" />
        </div>

        <p className="mt-6 text-[11px] font-medium uppercase tracking-[0.26em] text-champagne">
          Error 403 · Forbidden
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-ivory sm:text-5xl">
          Access Restricted
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-ivory-muted">
          {isAuthenticated
            ? `Your account is currently signed in with the ${user.role} role, which does not carry permission to view this resource.`
            : 'You do not have permission to access this protected area. Please sign in with an authorized account.'}
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          {isAuthenticated ? (
            <Link to="/dashboard" className="btn-gold">
              <ArrowLeft className="h-4 w-4" />
              Return to Dashboard
            </Link>
          ) : (
            <Link to="/login" className="btn-gold">
              <LogIn className="h-4 w-4" />
              Sign In
            </Link>
          )}
          <Link to="/" className="btn-ghost-ivory">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
