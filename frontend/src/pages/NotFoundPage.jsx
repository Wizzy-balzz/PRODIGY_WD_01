import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-xl items-center px-4 py-16 sm:px-6">
      <div className="luxury-card w-full p-10 text-center sm:p-14">
        <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-champagne">
          Error 404
        </p>
        <h1 className="mt-2 font-serif text-5xl font-medium text-ivory">Page Not Found</h1>
        <p className="mt-3 text-sm leading-relaxed text-ivory-muted">
          The route you requested does not exist or may have been relocated.
        </p>
        <div className="mt-8">
          <Link to="/" className="btn-outline-gold">
            <ArrowLeft className="h-4 w-4" />
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
