import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { FormField } from '../components/FormField';
import { PasswordStrength, getPasswordChecks } from '../components/PasswordStrength';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    setFormError('');
  };

  const validateClient = () => {
    const errors = {};
    if (form.fullName.trim().length < 2) {
      errors.fullName = 'Please enter your full name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    const unmet = getPasswordChecks(form.password).find((c) => !c.met);
    if (unmet) {
      errors.password = `Password requires: ${unmet.label.toLowerCase()}.`;
    }
    if (form.confirmPassword !== form.password) {
      errors.confirmPassword = 'Passwords do not match.';
    }
    if (!form.acceptTerms) {
      errors.acceptTerms = 'Please accept the terms of service to continue.';
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateClient();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSubmitting(true);
    setFormError('');

    try {
      await register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
        acceptTerms: form.acceptTerms,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      if (Array.isArray(err.errors)) {
        const mapped = {};
        err.errors.forEach((item) => {
          mapped[item.field] = item.message;
        });
        setFieldErrors(mapped);
      }
      setFormError(err.message || 'Registration failed. Please review your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl items-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid w-full overflow-hidden rounded-3xl border border-ivory/[0.09] bg-charcoal/85 shadow-luxury lg:grid-cols-12">
        {/* Left Editorial Panel */}
        <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-ivory/[0.08] bg-gradient-to-br from-charcoal-elevated via-obsidian to-obsidian p-10 lg:col-span-5 lg:flex">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-champagne/10 blur-3xl"
          />
          <div className="relative">
            <span className="eyebrow-label">Membership Onboarding</span>
            <h2 className="mt-4 font-serif text-4xl font-medium leading-tight text-ivory">
              Establish your verified identity.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ivory-muted">
              Every new account receives standard <span className="text-ivory-soft">USER</span> privileges, adaptive bcrypt password hashing, and an encrypted server-side session persisted in MySQL.
            </p>
          </div>

          <div className="relative space-y-4 rounded-2xl border border-champagne/20 bg-champagne/[0.04] p-5">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-champagne-light" />
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-champagne-light">
                  Zero Mass Assignment
                </p>
                <p className="text-xs leading-relaxed text-ivory-muted">
                  Privilege roles cannot be supplied from the browser. Only authenticated administrators may elevate account access.
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* Right Form Panel */}
        <div className="p-7 sm:p-10 lg:col-span-7 lg:p-12">
          <div>
            <span className="eyebrow-label">Create Account</span>
            <h1 className="mt-2 font-serif text-4xl font-medium text-ivory">Register</h1>
            <p className="mt-1.5 text-sm text-ivory-muted">
              Already have an account?{' '}
              <Link to="/login" className="text-champagne-light transition-colors hover:underline">
                Sign in here
              </Link>
            </p>
          </div>

          {formError && (
            <div className="mt-6 flex items-start gap-3 rounded-xl border border-crimsonSoft/40 bg-crimsonSoft/[0.08] px-4 py-3 text-sm text-crimsonSoft">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
            <FormField
              label="Full Name"
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              placeholder="Elena Vance"
              icon={User}
              autoComplete="name"
              required
              error={fieldErrors.fullName}
            />

            <FormField
              label="Email Address"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="elena@example.com"
              icon={Mail}
              autoComplete="email"
              required
              error={fieldErrors.email}
            />

            <FormField
              label="Password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Create a strong password"
              icon={Lock}
              autoComplete="new-password"
              required
              error={fieldErrors.password}
            />

            <PasswordStrength password={form.password} />

            <FormField
              label="Confirm Password"
              name="confirmPassword"
              type="password"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="Re-enter your password"
              icon={Lock}
              autoComplete="new-password"
              required
              error={fieldErrors.confirmPassword}
            />

            <div className="space-y-1.5 pt-1">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  name="acceptTerms"
                  checked={form.acceptTerms}
                  onChange={handleChange}
                  className="mt-0.5 h-4 w-4 rounded border-ivory/25 bg-obsidian accent-[#D4AF6A]"
                />
                <span className="text-xs leading-relaxed text-ivory-muted">
                  I agree to the{' '}
                  <span className="text-ivory-soft">Terms of Service</span> and acknowledge that
                  my credentials will be securely hashed and governed by session security policies.
                </span>
              </label>
              {fieldErrors.acceptTerms && (
                <p className="text-xs text-crimsonSoft">{fieldErrors.acceptTerms}</p>
              )}
            </div>

            <button type="submit" disabled={submitting} className="btn-gold w-full">
              {submitting ? 'Creating Secure Account...' : 'Create Account'}
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
