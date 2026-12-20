import { BrandMark } from './BrandMark';

export function FullPageLoader({ message = 'Verifying secure session...' }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-obsidian px-6">
      <div className="flex flex-col items-center gap-5">
        <div className="relative">
          <div className="absolute -inset-3 rounded-2xl bg-champagne/10 blur-xl animate-pulse" />
          <BrandMark className="relative h-12 w-12" />
        </div>
        <div className="flex items-center gap-3">
          <span className="h-1.5 w-1.5 rounded-full bg-champagne animate-pulse" />
          <p className="text-xs uppercase tracking-[0.24em] text-ivory-muted">{message}</p>
        </div>
      </div>
    </div>
  );
}
