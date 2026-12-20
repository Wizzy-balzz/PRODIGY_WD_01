import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Lock, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';
import { api } from '../api/client';
import { FormField } from '../components/FormField';
import { PasswordStrength, getPasswordChecks } from '../components/PasswordStrength';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  const [form, setForm] = useState({ password: '', confirmPassword: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      setError('Missing password reset token. Please request a new reset link.');
      return;
    }
    const unmet = getPasswordChecks(form.password).find((c) => !c.met);
    if (unmet) {
      setError(`Password requires: ${unmet.label.toLowerCase()}.`);
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const res = await api.post('/auth/reset-password', {
        token,
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
      setSuccess(res.message);
    } catch (err) {
      setError(err.message || 'Unable to reset password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-lg items-center px-4 py-14 sm:px-6">
      <div className="luxury-card w-full p-8 sm:p-10">
        <span className="eyebrow-label">Credential Recovery</span>
        <h1 className="mt-2 font-serif text-4xl font-medium text-ivory">Choose a new password</h1>
        <p className="mt-2 text-sm leading-relaxed text-ivory-muted">
          Updating your password will invalidate all prior active sessions across every device.
        </p>

        {error && (
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-crimsonSoft/40 bg-crimsonSoft/[0.08] px-4 py-3 text-sm text-crimsonSoft">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success ? (
          <div className="mt-7 space-y-5">
            <div className="flex items-start gap-3 rounded-xl border border-emeraldSoft/35 bg-emeraldSoft/[0.08] px-4 py-4 text-sm text-ivory-soft">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emeraldSoft" />
              <span>{success}</span>
            </div>
            <Link to="/login" className="btn-gold w-full">
              Proceed to Sign In
            </Link>
          </div>
        ) : !token ? (
          <div className="mt-7 space-y-4">
            <p className="text-sm text-crimsonSoft">
              No reset token was found in the URL. Please start a new recovery request.
            </p>
            <Link to="/forgot-password" className="btn-outline-gold w-full">
              Request Reset Link
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
            <FormField
              label="New Password"
              name="password"
              type="password"
              value={form.password}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, password: e.target.value }));
                setError('');
              }}
              placeholder="Create a strong new password"
              icon={Lock}
              autoComplete="new-password"
              required
            />

            <PasswordStrength password={form.password} />

            <FormField
              label="Confirm New Password"
              name="confirmPassword"
              type="password"
              value={form.confirmPassword}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, confirmPassword: e.target.value }));
                setError('');
              }}
              placeholder="Re-enter your new password"
              icon={Lock}
              autoComplete="new-password"
              required
            />

            <button type="submit" disabled={submitting} className="btn-gold w-full">
              {submitting ? 'Updating Password...' : 'Update Password'}
            </button>
          </form>
        )}

        <div className="mt-7 border-t border-ivory/[0.08] pt-5">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-xs text-ivory-muted transition-colors hover:text-champagne-light"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
