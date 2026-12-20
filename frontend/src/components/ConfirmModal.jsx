import { X } from 'lucide-react';

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'gold',
  busy = false,
  onConfirm,
  onClose,
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="luxury-card w-full max-w-md p-6">
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-serif text-2xl font-medium text-ivory">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="rounded-lg p-1 text-stone-subtle transition-colors hover:bg-ivory/[0.06] hover:text-ivory"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-ivory-muted">{description}</p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button type="button" onClick={onClose} disabled={busy} className="btn-ghost-ivory">
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className={
              variant === 'danger'
                ? 'inline-flex items-center justify-center rounded-lg border border-crimsonSoft/50 bg-crimsonSoft/20 px-5 py-2.5 text-sm font-medium text-crimsonSoft transition-all hover:bg-crimsonSoft/30 disabled:opacity-50'
                : 'btn-gold py-2.5'
            }
          >
            {busy ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
