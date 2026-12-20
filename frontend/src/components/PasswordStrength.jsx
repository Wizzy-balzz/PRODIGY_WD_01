import { Check, Circle } from 'lucide-react';

export function getPasswordChecks(password = '') {
  return [
    { label: '8+ characters', met: password.length >= 8 },
    { label: 'Uppercase letter', met: /[A-Z]/.test(password) },
    { label: 'Lowercase letter', met: /[a-z]/.test(password) },
    { label: 'Number', met: /\d/.test(password) },
    { label: 'Special character', met: /[^A-Za-z0-9]/.test(password) },
  ];
}

export function PasswordStrength({ password }) {
  const checks = getPasswordChecks(password);
  const score = checks.filter((c) => c.met).length;

  const strengthMeta =
    score <= 2
      ? { label: 'Weak', barClass: 'bg-crimsonSoft' }
      : score <= 4
        ? { label: 'Moderate', barClass: 'bg-champagne' }
        : { label: 'Strong', barClass: 'bg-emeraldSoft' };

  if (!password) return null;

  return (
    <div className="space-y-2.5 rounded-xl border border-ivory/[0.08] bg-obsidian/60 p-3.5">
      <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em]">
        <span className="text-stone-subtle">Password Strength</span>
        <span
          className={
            score === 5
              ? 'text-emeraldSoft'
              : score >= 3
                ? 'text-champagne-light'
                : 'text-crimsonSoft'
          }
        >
          {strengthMeta.label}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-1.5">
        {[1, 2, 3, 4, 5].map((index) => (
          <div
            key={index}
            className={`h-1 rounded-full transition-colors duration-300 ${
              index <= score ? strengthMeta.barClass : 'bg-ivory/[0.08]'
            }`}
          />
        ))}
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-1 pt-0.5 sm:grid-cols-3">
        {checks.map((item) => (
          <div
            key={item.label}
            className={`flex items-center gap-1.5 text-[11px] transition-colors ${
              item.met ? 'text-ivory-soft' : 'text-stone-subtle'
            }`}
          >
            {item.met ? (
              <Check className="h-3 w-3 shrink-0 text-emeraldSoft" />
            ) : (
              <Circle className="h-2.5 w-2.5 shrink-0 opacity-40" />
            )}
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
