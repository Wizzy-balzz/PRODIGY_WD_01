import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export function FormField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  icon: Icon,
  autoComplete,
  required = false,
  disabled = false,
  hint,
  rightSlot,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={name} className="text-xs font-medium tracking-wide text-ivory-soft">
          {label}
          {required && <span className="ml-1 text-champagne">*</span>}
        </label>
        {rightSlot}
      </div>

      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-subtle" />
        )}
        <input
          id={name}
          name={name}
          type={inputType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          disabled={disabled}
          className={`luxury-input ${Icon ? 'pl-10' : ''} ${isPassword ? 'pr-11' : ''} ${
            error ? 'border-crimsonSoft/70 focus:border-crimsonSoft focus:ring-crimsonSoft/20' : ''
          }`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-stone-subtle transition-colors hover:text-champagne-light focus:outline-none focus:ring-1 focus:ring-champagne/40"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>

      {error ? (
        <p className="text-xs text-crimsonSoft">{error}</p>
      ) : hint ? (
        <p className="text-xs text-stone-subtle">{hint}</p>
      ) : null}
    </div>
  );
}
