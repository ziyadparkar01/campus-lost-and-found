import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  PlusCircle,
  Search,
  ShieldCheck,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { useAuth } from '../context/AuthContext';

export function AppLayout() {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
      navigate('/');
    } finally {
      setLoggingOut(false);
    }
  }

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
      isActive
        ? 'bg-navy-50 text-navy font-semibold'
        : 'text-slate-700 hover:bg-ivory-200/70 hover:text-navy'
    }`;

  const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-navy-50 text-navy font-semibold'
        : 'text-slate-700 hover:bg-ivory-100 hover:text-navy'
    }`;

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-ivory text-navy">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-navy focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ivory-50"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-40 border-b border-ivory-300 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6 min-w-0">
            <Link
              to="/"
              className="flex items-center gap-2.5 shrink-0 focus-visible:rounded-lg"
            >
              <BrandMark className="h-9 w-9 shrink-0" />
              <div className="flex flex-col leading-none">
                <span className="text-base font-bold tracking-tight text-navy">
                  CampusConnect
                </span>
                <span className="text-[11px] font-medium text-campus">
                  Lost &amp; Found
                </span>
              </div>
            </Link>

            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-1"
            >
              <NavLink to="/items" className={navLinkClass}>
                <Search className="h-4 w-4" aria-hidden="true" />
                Browse
              </NavLink>
              <NavLink to="/report/lost" className={navLinkClass}>
                <PlusCircle className="h-4 w-4 text-amberaccent-700" aria-hidden="true" />
                Report Lost
              </NavLink>
              <NavLink to="/report/found" className={navLinkClass}>
                <PlusCircle className="h-4 w-4 text-campus" aria-hidden="true" />
                Report Found
              </NavLink>
              {user && (
                <NavLink to="/dashboard" className={navLinkClass}>
                  <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                  Dashboard
                </NavLink>
              )}
              {user?.role === 'ADMIN' && (
                <NavLink to="/admin" className={navLinkClass}>
                  <ShieldCheck className="h-4 w-4 text-campus" aria-hidden="true" />
                  Admin
                </NavLink>
              )}
            </nav>
          </div>

          <div className="hidden md:flex items-center gap-2 shrink-0">
            {user ? (
              <>
                <Link
                  to="/profile"
                  className="inline-flex items-center gap-2 rounded-lg border border-ivory-300 bg-ivory-50 px-3 py-1.5 text-sm font-medium text-navy transition-colors hover:bg-ivory-200"
                >
                  <User className="h-4 w-4 text-campus" aria-hidden="true" />
                  <span className="max-w-[140px] truncate">{user.fullName}</span>
                  {user.role === 'ADMIN' && (
                    <span className="rounded bg-navy px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amberaccent">
                      Admin
                    </span>
                  )}
                </Link>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  disabled={loggingOut}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-ivory-200 hover:text-navy disabled:opacity-50"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>{loggingOut ? 'Signing out...' : 'Logout'}</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold text-navy transition-colors hover:bg-ivory-200"
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="cc-btn-primary py-2"
                >
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  Register
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex items-center justify-center rounded-lg border border-ivory-300 bg-white p-2 text-navy hover:bg-ivory-100 md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {mobileMenuOpen && (
          <div
            id="mobile-nav-drawer"
            className="border-t border-ivory-200 bg-white px-4 pb-4 pt-3 md:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              <NavLink to="/items" className={mobileLinkClass}>
                <Search className="h-4 w-4" aria-hidden="true" />
                Browse Items
              </NavLink>
              <NavLink to="/report/lost" className={mobileLinkClass}>
                <PlusCircle className="h-4 w-4 text-amberaccent-700" aria-hidden="true" />
                Report Lost Item
              </NavLink>
              <NavLink to="/report/found" className={mobileLinkClass}>
                <PlusCircle className="h-4 w-4 text-campus" aria-hidden="true" />
                Report Found Item
              </NavLink>

              {user ? (
                <>
                  <div className="my-2 border-t border-ivory-200" />
                  <NavLink to="/dashboard" className={mobileLinkClass}>
                    <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                    Dashboard
                  </NavLink>
                  <NavLink to="/my-reports" className={mobileLinkClass}>
                    <PlusCircle className="h-4 w-4" aria-hidden="true" />
                    My Reports
                  </NavLink>
                  <NavLink to="/my-claims" className={mobileLinkClass}>
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    My Claims
                  </NavLink>
                  {user.role === 'ADMIN' && (
                    <>
                      <NavLink to="/admin" className={mobileLinkClass}>
                        <ShieldCheck className="h-4 w-4 text-campus" aria-hidden="true" />
                        Admin Dashboard
                      </NavLink>
                      <NavLink to="/admin/claims" className={mobileLinkClass}>
                        <ShieldCheck className="h-4 w-4 text-campus" aria-hidden="true" />
                        Claim Review Queue
                      </NavLink>
                    </>
                  )}
                  <NavLink to="/profile" className={mobileLinkClass}>
                    <User className="h-4 w-4" aria-hidden="true" />
                    Profile ({user.fullName})
                  </NavLink>
                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    disabled={loggingOut}
                    className="mt-1 flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>{loggingOut ? 'Signing out...' : 'Logout'}</span>
                  </button>
                </>
              ) : (
                <>
                  <div className="my-2 border-t border-ivory-200" />
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <Link to="/login" className="cc-btn-secondary w-full">
                      Log In
                    </Link>
                    <Link to="/register" className="cc-btn-primary w-full">
                      Register
                    </Link>
                  </div>
                </>
              )}
            </nav>
          </div>
        )}
      </header>

      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-ivory-300 bg-navy text-ivory-100">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div>
              <div className="flex items-center gap-2.5">
                <BrandMark className="h-8 w-8" />
                <span className="text-base font-bold text-ivory-50">
                  CampusConnect
                </span>
              </div>
              <p className="mt-3 max-w-xs text-sm text-ivory-200/80">
                Lost something? Let&apos;s bring it home. Privacy-first campus
                lost-and-found reporting and verified handover management.
              </p>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-amberaccent">
                Quick Links
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-ivory-200/90">
                <li>
                  <Link to="/items" className="hover:text-white hover:underline">
                    Browse Lost &amp; Found
                  </Link>
                </li>
                <li>
                  <Link to="/report/lost" className="hover:text-white hover:underline">
                    Report Lost Item
                  </Link>
                </li>
                <li>
                  <Link to="/report/found" className="hover:text-white hover:underline">
                    Report Found Item
                  </Link>
                </li>
                <li>
                  <Link
                    to={user ? '/dashboard' : '/login'}
                    className="hover:text-white hover:underline"
                  >
                    {user ? 'Student Dashboard' : 'Sign In / Register'}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-amberaccent">
                Privacy &amp; Safety
              </h2>
              <p className="mt-3 text-sm text-ivory-200/80">
                Private identifying details and ownership claims are hidden from
                public listings and reviewed exclusively by verified campus staff
                before handover.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-navy-700 pt-6 text-xs text-ivory-200/70 sm:flex-row sm:items-center">
            <p>&copy; {new Date().getFullYear()} CampusConnect. Campus Lost &amp; Found.</p>
            <p>Version 0.1</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
