import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  Search,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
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
    `inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[15px] font-bold transition-colors whitespace-nowrap ${
      isActive ? 'text-campus' : 'text-navy hover:text-campus'
    }`;

  const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-bold transition-colors ${
      isActive
        ? 'bg-campus-50 text-campus'
        : 'text-navy hover:bg-ivory-200/70 hover:text-campus'
    }`;

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-ivory text-navy">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-navy focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-40 bg-ivory/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-4 px-6 py-5">
          <Link
            to="/"
            className="text-[21px] font-extrabold tracking-tight text-navy hover:text-navy focus-visible:rounded-lg"
          >
            CampusConnect
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-5"
          >
            <NavLink to="/items" className={navLinkClass}>
              Browse items
            </NavLink>
            <NavLink to="/report/lost" className={navLinkClass}>
              Report lost
            </NavLink>
            <NavLink to="/report/found" className={navLinkClass}>
              Report found
            </NavLink>
            {user && (
              <NavLink to="/dashboard" className={navLinkClass}>
                Dashboard
              </NavLink>
            )}
            {user?.role === 'ADMIN' && (
              <NavLink to="/admin" className={navLinkClass}>
                Admin
              </NavLink>
            )}

            {user ? (
              <div className="ml-2 flex items-center gap-2.5">
                <Link
                  to="/profile"
                  className="inline-flex items-center gap-2 rounded-[12px] border border-[#C9C7BD] bg-white px-3.5 py-2 text-sm font-bold text-navy transition-colors hover:bg-ivory-200/70"
                >
                  <User className="h-4 w-4 text-campus" aria-hidden="true" />
                  <span className="max-w-[130px] truncate">{user.fullName}</span>
                  {user.role === 'ADMIN' && (
                    <span className="rounded bg-navy px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-amberaccent">
                      Admin
                    </span>
                  )}
                </Link>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  disabled={loggingOut}
                  className="inline-flex items-center gap-1.5 rounded-[12px] border border-navy bg-navy px-4 py-2 text-sm font-bold text-white transition-transform hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 disabled:opacity-50"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>{loggingOut ? 'Signing out...' : 'Sign out'}</span>
                </button>
              </div>
            ) : (
              <div className="ml-2 flex items-center gap-2.5">
                <Link
                  to="/register"
                  className="px-2.5 py-2 text-[15px] font-bold text-navy hover:text-campus"
                >
                  Register
                </Link>
                <Link
                  to="/login"
                  className="inline-flex min-h-[46px] items-center justify-center rounded-[12px] border border-navy bg-navy px-6 text-[15px] font-bold text-white transition-transform hover:-translate-y-0.5 hover:text-white motion-reduce:hover:translate-y-0"
                >
                  Sign in
                </Link>
              </div>
            )}
          </nav>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex items-center justify-center rounded-[12px] border border-[#C9C7BD] bg-white p-2.5 text-navy hover:bg-ivory-200 md:hidden"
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
            className="border-t border-[#E4E2D9] bg-white px-6 pb-5 pt-3 md:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              <NavLink to="/items" className={mobileLinkClass}>
                <Search className="h-4 w-4" aria-hidden="true" />
                Browse items
              </NavLink>
              <NavLink to="/report/lost" className={mobileLinkClass}>
                <PlusCircle className="h-4 w-4 text-amberaccent-700" aria-hidden="true" />
                Report a lost item
              </NavLink>
              <NavLink to="/report/found" className={mobileLinkClass}>
                <PlusCircle className="h-4 w-4 text-campus" aria-hidden="true" />
                Report a found item
              </NavLink>

              {user ? (
                <>
                  <div className="my-2 border-t border-[#E4E2D9]" />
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
                    className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>{loggingOut ? 'Signing out...' : 'Sign out'}</span>
                  </button>
                </>
              ) : (
                <>
                  <div className="my-2 border-t border-[#E4E2D9]" />
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <Link to="/login" className="cc-btn-primary w-full">
                      Sign in
                    </Link>
                    <Link to="/register" className="cc-btn-secondary w-full">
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

      <footer className="mx-auto w-full max-w-[1160px] px-6 pb-12 pt-20 text-center">
        <h2 className="text-3xl font-extrabold tracking-[-0.03em] text-navy sm:text-[38px] sm:leading-[1.15]">
          Picked something up today?
        </h2>
        <p className="mt-2.5 text-base text-[#55656F]">
          Someone is probably looking for it.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/report/found"
            className="inline-flex min-h-[50px] items-center justify-center rounded-[12px] border border-navy bg-navy px-6 text-[15px] font-bold text-white transition-transform hover:-translate-y-0.5 hover:text-white motion-reduce:hover:translate-y-0"
          >
            Report a found item
          </Link>
          <Link
            to="/items"
            className="inline-flex min-h-[50px] items-center justify-center rounded-[12px] border border-[#C9C7BD] bg-white px-6 text-[15px] font-bold text-navy transition-transform hover:-translate-y-0.5 motion-reduce:hover:translate-y-0"
          >
            Browse items
          </Link>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-semibold text-[#55656F]">
          <Link to="/items" className="hover:text-campus">
            Browse Lost &amp; Found
          </Link>
          <Link to="/report/lost" className="hover:text-campus">
            Report Lost
          </Link>
          <Link to="/report/found" className="hover:text-campus">
            Report Found
          </Link>
          <Link to={user ? '/dashboard' : '/login'} className="hover:text-campus">
            {user ? 'Student Dashboard' : 'Sign in'}
          </Link>
        </div>

        <p className="mt-6 text-sm text-[#55656F]">
          CampusConnect, campus lost and found
        </p>
      </footer>
    </div>
  );
}
