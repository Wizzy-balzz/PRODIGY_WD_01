import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle2, AlertCircle, ExternalLink } from 'lucide-react';
import { api } from '../api/client';
import { FormField } from '../components/FormField';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Please enter your account email address.');
      return;
    }

    setSubmitting(true);
    setError('');
    setResult(null);

    try {
      const res = await api.post('/auth/forgot-password', { email: email.trim() });
      setResult(res);
    } catch (err) {
      setError(err.message || 'Unable to process your request right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-lg items-center px-4 py-14 sm:px-6">
      <div className="luxury-card w-full p-8 sm:p-10">
        <span className="eyebrow-label">Account Recovery</span>
        <h1 className="mt-2 font-serif text-4xl font-medium text-ivory">Reset password</h1>
        <p className="mt-2 text-sm leading-relaxed text-ivory-muted">
          Enter your email address and we will issue a single-use recovery token that expires in 30 minutes.
        </p>

        {error && (
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-crimsonSoft/40 bg-crimsonSoft/[0.08] px-4 py-3 text-sm text-crimsonSoft">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {result ? (
          <div className="mt-7 space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-emeraldSoft/35 bg-emeraldSoft/[0.08] px-4 py-4 text-sm text-emeraldSoft">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="text-ivory-soft">{result.message}</span>
            </div>

            {result.devResetUrl && (
              <div className="rounded-xl border border-champagne/30 bg-champagne/[0.06] p-4">
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-champagne-light">
                  Development Testing Link
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-ivory-muted">
                  Because SMTP is not configured in local development, this link is surfaced here strictly when <code className="text-champagne-light">NODE_ENV=development</code>. In production it is emailed to the account owner.
                </p>
                <Link
                  to={result.devResetUrl.replace(/^https?:\/\/[^/]+/, '')}
                  className="btn-outline-gold mt-4 w-full py-2.5 text-xs"
                >
                  Open Reset Password Page
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
            <FormField
              label="Account Email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError('');
              }}
              placeholder="name@example.com"
              icon={Mail}
              autoComplete="email"
              required
            />

            <button type="submit" disabled={submitting} className="btn-gold w-full">
              {submitting ? 'Generating Recovery Link...' : 'Send Recovery Link'}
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
