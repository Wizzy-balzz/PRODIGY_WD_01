import { Link } from 'react-router-dom';
import { BrandMark } from './BrandMark';

export function Footer() {
  return (
    <footer className="border-t border-ivory/[0.07] bg-obsidian/70">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div className="flex items-center gap-3">
            <BrandMark className="h-8 w-8" />
            <div>
              <p className="font-serif text-lg font-medium text-ivory">Aurelian Identity Studio</p>
              <p className="text-xs text-stone-subtle">
                Prodigy InfoTech · Full-Stack Web Development Internship · Task 01
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs tracking-wide text-ivory-muted">
            <Link to="/" className="transition-colors hover:text-champagne-light">
              Overview
            </Link>
            <Link to="/login" className="transition-colors hover:text-champagne-light">
              Sign In
            </Link>
            <Link to="/register" className="transition-colors hover:text-champagne-light">
              Register
            </Link>
            <Link to="/dashboard" className="transition-colors hover:text-champagne-light">
              Dashboard
            </Link>
          </div>
        </div>

        <div className="my-8 divider-gold" />

        <div className="flex flex-col items-start justify-between gap-3 text-[11px] text-stone-subtle sm:flex-row sm:items-center">
          <p>
            Engineered with React, Node.js, Express, MySQL, bcrypt password hashing, and server-side RBAC.
          </p>
          <p>&copy; {new Date().getFullYear()} Aurelian Auth</p>
        </div>
      </div>
    </footer>
  );
}
