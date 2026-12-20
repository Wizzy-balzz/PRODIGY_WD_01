import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, ShieldCheck, LayoutDashboard, UserCircle2 } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { RoleBadge } from './StatusBadge';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm tracking-wide transition-colors duration-200 ${
      isActive ? 'text-champagne-light' : 'text-ivory-muted hover:text-ivory'
    }`;

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'border-b border-ivory/[0.08] bg-obsidian/85 backdrop-blur-xl'
          : 'border-b border-transparent bg-obsidian/45 backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3 group">
          <BrandMark className="h-8 w-8 transition-transform duration-300 group-hover:scale-105" />
          <div className="leading-none">
            <span className="font-serif text-xl font-semibold tracking-wide text-ivory">
              Aurelian
            </span>
            <span className="block text-[9px] uppercase tracking-[0.26em] text-champagne/80">
              Identity Studio
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-7 md:flex">
          {!isAuthenticated ? (
            <>
              <NavLink to="/" end className={navLinkClass}>
                Overview
              </NavLink>
              <a href="/#architecture" className="text-sm tracking-wide text-ivory-muted transition-colors hover:text-ivory">
                Security
              </a>
              <a href="/#roles" className="text-sm tracking-wide text-ivory-muted transition-colors hover:text-ivory">
                Access Control
              </a>
              <div className="h-4 w-px bg-ivory/[0.12]" />
              <Link to="/login" className="text-sm font-medium text-ivory-soft transition-colors hover:text-champagne-light">
                Sign In
              </Link>
              <Link to="/register" className="btn-gold px-5 py-2 text-xs uppercase tracking-[0.14em]">
                Create Account
              </Link>
            </>
          ) : (
            <>
              <NavLink to="/dashboard" className={navLinkClass}>
                <span className="inline-flex items-center gap-1.5">
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  Dashboard
                </span>
              </NavLink>
              <NavLink to="/profile" className={navLinkClass}>
                <span className="inline-flex items-center gap-1.5">
                  <UserCircle2 className="h-3.5 w-3.5" />
                  Profile
                </span>
              </NavLink>
              {isAdmin && (
                <NavLink to="/admin" className={navLinkClass}>
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Admin
                  </span>
                </NavLink>
              )}
              <div className="h-4 w-px bg-ivory/[0.12]" />
              <div className="flex items-center gap-3">
                <RoleBadge role={user.role} />
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-ivory/[0.12] px-3.5 py-1.5 text-xs font-medium text-ivory-soft transition-colors hover:border-crimsonSoft/50 hover:text-crimsonSoft"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </div>
            </>
          )}
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="inline-flex rounded-lg border border-ivory/[0.12] p-2 text-ivory-soft transition-colors hover:border-champagne/40 md:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="border-t border-ivory/[0.08] bg-charcoal/95 px-4 py-5 backdrop-blur-xl md:hidden">
          <div className="flex flex-col gap-3">
            {!isAuthenticated ? (
              <>
                <Link
                  to="/"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm text-ivory-soft hover:bg-ivory/[0.05]"
                >
                  Overview
                </Link>
                <a
                  href="/#architecture"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm text-ivory-soft hover:bg-ivory/[0.05]"
                >
                  Security
                </a>
                <a
                  href="/#roles"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm text-ivory-soft hover:bg-ivory/[0.05]"
                >
                  Access Control
                </a>
                <div className="my-1 divider-gold" />
                <Link to="/login" onClick={() => setMenuOpen(false)} className="btn-ghost-ivory w-full">
                  Sign In
                </Link>
                <Link to="/register" onClick={() => setMenuOpen(false)} className="btn-gold w-full">
                  Create Account
                </Link>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between rounded-lg border border-ivory/[0.08] bg-obsidian/60 px-3 py-2.5">
                  <div>
                    <p className="text-sm font-medium text-ivory">{user.fullName}</p>
                    <p className="text-xs text-stone-subtle">{user.email}</p>
                  </div>
                  <RoleBadge role={user.role} />
                </div>
                <Link
                  to="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm text-ivory-soft hover:bg-ivory/[0.05]"
                >
                  Dashboard
                </Link>
                <Link
                  to="/profile"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm text-ivory-soft hover:bg-ivory/[0.05]"
                >
                  Profile
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-lg px-3 py-2 text-sm text-champagne-light hover:bg-champagne/[0.08]"
                  >
                    Admin Console
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-crimsonSoft/35 bg-crimsonSoft/[0.08] px-4 py-2.5 text-sm font-medium text-crimsonSoft"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
