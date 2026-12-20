import { useState } from 'react';
import { User, Briefcase, Lock, CheckCircle2, AlertCircle, Shield } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { FormField } from '../components/FormField';
import { PasswordStrength, getPasswordChecks } from '../components/PasswordStrength';
import { RoleBadge, StatusBadge } from '../components/StatusBadge';

export function ProfilePage() {
  const { user, setUser } = useAuth();

  const [profileForm, setProfileForm] = useState({
    fullName: user.fullName || '',
    jobTitle: user.jobTitle || '',
    bio: user.bio || '',
  });
  const [profileBusy, setProfileBusy] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');
  const [profileError, setProfileError] = useState('');

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (profileForm.fullName.trim().length < 2) {
      setProfileError('Full name must be at least 2 characters.');
      return;
    }

    setProfileBusy(true);
    setProfileMessage('');
    setProfileError('');

    try {
      const res = await api.put('/profile', {
        fullName: profileForm.fullName.trim(),
        jobTitle: profileForm.jobTitle.trim(),
        bio: profileForm.bio.trim(),
      });
      setUser(res.data.user);
      setProfileMessage('Your profile details have been updated.');
    } catch (err) {
      setProfileError(err.message || 'Failed to update profile.');
    } finally {
      setProfileBusy(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!passwordForm.currentPassword) {
      setPasswordError('Please enter your current password.');
      return;
    }
    const unmet = getPasswordChecks(passwordForm.newPassword).find((c) => !c.met);
    if (unmet) {
      setPasswordError(`New password requires: ${unmet.label.toLowerCase()}.`);
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    setPasswordBusy(true);
    setPasswordMessage('');
    setPasswordError('');

    try {
      const res = await api.put('/profile/password', passwordForm);
      setPasswordMessage(res.message);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPasswordError(err.message || 'Unable to update password.');
    } finally {
      setPasswordBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="border-b border-ivory/[0.08] pb-7">
        <span className="eyebrow-label">Account Settings</span>
        <h1 className="mt-2 font-serif text-4xl font-medium text-ivory sm:text-5xl">
          Profile &amp; Security
        </h1>
        <p className="mt-2 text-sm text-ivory-muted">
          Update your personal details or rotate your password. Role and email privileges are protected server-side.
        </p>
      </div>

      {/* Account Summary Strip */}
      <div className="luxury-card-subtle mt-8 flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
        <div>
          <p className="font-serif text-2xl font-medium text-ivory">{user.fullName}</p>
          <p className="text-sm text-ivory-muted">{user.email}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <RoleBadge role={user.role} />
          <StatusBadge status={user.status} />
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {/* Profile Form */}
        <section className="luxury-card p-6 sm:p-8">
          <h2 className="font-serif text-2xl font-medium text-ivory">Personal Information</h2>
          <p className="mt-1 text-xs text-ivory-muted">
            Changes apply immediately across your authenticated session.
          </p>

          {profileMessage && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-emeraldSoft/35 bg-emeraldSoft/[0.08] px-4 py-3 text-xs text-emeraldSoft">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{profileMessage}</span>
            </div>
          )}

          {profileError && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-crimsonSoft/35 bg-crimsonSoft/[0.08] px-4 py-3 text-xs text-crimsonSoft">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{profileError}</span>
            </div>
          )}

          <form onSubmit={handleProfileSave} className="mt-6 space-y-5">
            <FormField
              label="Full Name"
              name="fullName"
              value={profileForm.fullName}
              onChange={(e) => {
                setProfileForm((prev) => ({ ...prev, fullName: e.target.value }));
                setProfileError('');
              }}
              icon={User}
              required
            />

            <FormField
              label="Title / Specialization"
              name="jobTitle"
              value={profileForm.jobTitle}
              onChange={(e) => setProfileForm((prev) => ({ ...prev, jobTitle: e.target.value }))}
              placeholder="e.g., Full-Stack Developer"
              icon={Briefcase}
            />

            <div className="space-y-1.5">
              <label htmlFor="bio" className="text-xs font-medium tracking-wide text-ivory-soft">
                Bio
              </label>
              <textarea
                id="bio"
                name="bio"
                rows={4}
                maxLength={500}
                value={profileForm.bio}
                onChange={(e) => setProfileForm((prev) => ({ ...prev, bio: e.target.value }))}
                placeholder="Share a brief description about your role..."
                className="luxury-input resize-none"
              />
              <p className="text-right text-[11px] text-stone-subtle">
                {profileForm.bio.length}/500
              </p>
            </div>

            <div className="rounded-xl border border-ivory/[0.07] bg-obsidian/55 p-3.5 text-xs text-ivory-muted">
              <div className="flex items-center gap-2 text-champagne-light">
                <Shield className="h-3.5 w-3.5" />
                <span className="font-medium">Protected Attributes</span>
              </div>
              <p className="mt-1 leading-relaxed">
                Email address and account role (<code className="text-ivory-soft">{user.role}</code>) are read-only here to prevent unauthorized modification.
              </p>
            </div>

            <button type="submit" disabled={profileBusy} className="btn-gold w-full">
              {profileBusy ? 'Saving Changes...' : 'Save Profile'}
            </button>
          </form>
        </section>

        {/* Change Password Form */}
        <section className="luxury-card p-6 sm:p-8">
          <h2 className="font-serif text-2xl font-medium text-ivory">Update Password</h2>
          <p className="mt-1 text-xs text-ivory-muted">
            Rotating your password signs out every other active device automatically.
          </p>

          {passwordMessage && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-emeraldSoft/35 bg-emeraldSoft/[0.08] px-4 py-3 text-xs text-emeraldSoft">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{passwordMessage}</span>
            </div>
          )}

          {passwordError && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-crimsonSoft/35 bg-crimsonSoft/[0.08] px-4 py-3 text-xs text-crimsonSoft">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{passwordError}</span>
            </div>
          )}

          <form onSubmit={handlePasswordChange} className="mt-6 space-y-5">
            <FormField
              label="Current Password"
              name="currentPassword"
              type="password"
              value={passwordForm.currentPassword}
              onChange={(e) => {
                setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }));
                setPasswordError('');
              }}
              placeholder="Verify current password"
              icon={Lock}
              autoComplete="current-password"
              required
            />

            <FormField
              label="New Password"
              name="newPassword"
              type="password"
              value={passwordForm.newPassword}
              onChange={(e) => {
                setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }));
                setPasswordError('');
              }}
              placeholder="Enter new strong password"
              icon={Lock}
              autoComplete="new-password"
              required
            />

            <PasswordStrength password={passwordForm.newPassword} />

            <FormField
              label="Confirm New Password"
              name="confirmPassword"
              type="password"
              value={passwordForm.confirmPassword}
              onChange={(e) => {
                setPasswordForm((prev) => ({ ...prev, confirmPassword: e.target.value }));
                setPasswordError('');
              }}
              placeholder="Confirm new password"
              icon={Lock}
              autoComplete="new-password"
              required
            />

            <button type="submit" disabled={passwordBusy} className="btn-outline-gold w-full">
              {passwordBusy ? 'Updating Password...' : 'Update Password'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
