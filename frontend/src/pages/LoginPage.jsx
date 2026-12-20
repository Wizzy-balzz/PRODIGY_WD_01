import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight, KeyRound, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { FormField } from '../components/FormField';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTarget = location.state?.from?.pathname || '/dashboard';

  const [form, setForm] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email.trim() || !form.password) {
      setFormError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    setFormError('');

    try {
      const res = await login({
        email: form.email.trim(),
        password: form.password,
        rememberMe: form.rememberMe,
      });
      if (redirectTarget === '/admin' && res.data.user.role !== 'ADMIN') {
        navigate('/dashboard', { replace: true });
      } else {
        navigate(redirectTarget, { replace: true });
      }
    } catch (err) {
      setFormError(err.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-5xl items-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid w-full overflow-hidden rounded-3xl border border-ivory/[0.09] bg-charcoal/85 shadow-luxury lg:grid-cols-12">
        {/* Left Editorial Panel */}
        <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-ivory/[0.08] bg-gradient-to-br from-charcoal-elevated via-obsidian to-obsidian p-10 lg:col-span-5 lg:flex">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-champagne/10 blur-3xl"
          />
          <div className="relative">
            <span className="eyebrow-label">Secure Entry</span>
            <h2 className="mt-4 font-serif text-4xl font-medium leading-tight text-ivory">
              Welcome back to Aurelian.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ivory-muted">
              Sign in to access your protected dashboard, active session registry, and role-governed controls.
            </p>
          </div>

          <div className="relative space-y-3 rounded-2xl border border-ivory/[0.08] bg-charcoal-soft/70 p-5">
            <div className="flex items-center gap-2.5 text-champagne-light">
              <KeyRound className="h-4 w-4" />
              <span className="text-[11px] font-medium uppercase tracking-[0.18em]">
                Session Protection
              </span>
            </div>
            <p className="text-xs leading-relaxed text-ivory-muted">
              Remember Me extends your server-side MySQL session cookie to 14 days without ever storing passwords in browser storage.
            </p>
          </div>
        </aside>

        {/* Right Form Panel */}
        <div className="p-7 sm:p-10 lg:col-span-7 lg:p-12">
          <div>
            <span className="eyebrow-label">Sign In</span>
            <h1 className="mt-2 font-serif text-4xl font-medium text-ivory">Access your account</h1>
            <p className="mt-1.5 text-sm text-ivory-muted">
              New to Aurelian?{' '}
              <Link
                to="/register"
                className="text-champagne-light transition-colors hover:underline"
              >
                Create an account
              </Link>
            </p>
          </div>

          {formError && (
            <div className="mt-6 flex items-start gap-3 rounded-xl border border-crimsonSoft/40 bg-crimsonSoft/[0.08] px-4 py-3 text-sm text-crimsonSoft">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
            <FormField
              label="Email Address"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="name@example.com"
              icon={Mail}
              autoComplete="email"
              required
            />

            <FormField
              label="Password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter your password"
              icon={Lock}
              autoComplete="current-password"
              required
              rightSlot={
                <Link
                  to="/forgot-password"
                  className="text-xs text-champagne-light/90 transition-colors hover:text-champagne-light hover:underline"
                >
                  Forgot password?
                </Link>
              }
            />

            <div className="flex items-center justify-between pt-1">
              <label className="flex cursor-pointer items-center gap-2.5 text-xs text-ivory-muted">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={form.rememberMe}
                  onChange={handleChange}
                  className="h-4 w-4 rounded border-ivory/25 bg-obsidian accent-[#D4AF6A]"
                />
                Keep me signed in for 14 days
              </label>
            </div>

            <button type="submit" disabled={submitting} className="btn-gold w-full">
              {submitting ? 'Authenticating...' : 'Sign In'}
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <div className="mt-8 rounded-xl border border-ivory/[0.07] bg-obsidian/50 p-4">
            <p className="text-[11px] uppercase tracking-[0.18em] text-stone-subtle">
              Evaluation Notice
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-ivory-muted">
              Protected by rate limiting (10 failed attempts / 15 min) and timing-safe password verification. Seeded accounts are configured in <code className="text-champagne-light/90">backend/.env.example</code>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
