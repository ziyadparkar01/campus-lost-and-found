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
import { BrandMark } from '../components/BrandMark';
import { useAuth } from '../context/AuthContext';

export function AppLayout() {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
    `inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-bold transition-all duration-150 whitespace-nowrap ${
      isActive
        ? 'bg-navy text-white shadow-sm'
        : 'text-navy hover:bg-ivory-200/80 hover:text-campus'
    }`;

  const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex min-h-[44px] items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-bold transition-colors ${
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

      <header
        className={`sticky top-0 z-40 transition-all duration-200 ${
          scrolled
            ? 'border-b border-[#E2DFD5] bg-ivory/95 shadow-[0_8px_28px_rgba(20,43,59,0.06)] backdrop-blur-md'
            : 'bg-ivory/85 backdrop-blur-sm'
        }`}
      >
        <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <Link
            to="/"
            className="group flex items-center gap-2.5 rounded-xl pr-1 focus-visible:outline-none"
          >
            <BrandMark className="h-9 w-9 shrink-0 transition-transform duration-300 group-hover:rotate-[-10deg] group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:transform-none" />
            <div className="flex flex-col leading-none">
              <span className="text-[20px] font-extrabold tracking-tight text-navy">
                FindLoop
              </span>
              <span className="hidden text-[11px] font-bold tracking-wide text-campus sm:block">
                Campus Lost &amp; Found
              </span>
            </div>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1 rounded-full border border-[#E2DFD5] bg-white/85 p-1 shadow-[0_2px_10px_rgba(20,43,59,0.03)]"
          >
            <NavLink to="/items" className={navLinkClass}>
              Browse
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
          </nav>

          <div className="hidden md:flex items-center gap-2 shrink-0">
            {user ? (
              <>
                <Link
                  to="/profile"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#C8C4B8] bg-white px-3.5 py-1.5 text-sm font-bold text-navy transition-all hover:border-navy/40 hover:bg-ivory-50"
                >
                  <User className="h-4 w-4 text-campus" aria-hidden="true" />
                  <span className="max-w-[125px] truncate">{user.fullName}</span>
                  {user.role === 'ADMIN' && (
                    <span className="rounded-full bg-navy px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-amberaccent">
                      Admin
                    </span>
                  )}
                </Link>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  disabled={loggingOut}
                  className="cc-btn-primary min-h-[42px] rounded-full px-4 py-1.5"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>{loggingOut ? 'Signing out...' : 'Sign out'}</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/register"
                  className="rounded-full px-3.5 py-2 text-sm font-bold text-navy transition-colors hover:bg-ivory-200/70 hover:text-campus"
                >
                  Register
                </Link>
                <Link
                  to="/login"
                  className="cc-btn-primary min-h-[42px] rounded-full px-5 py-2"
                >
                  Sign in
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
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#C8C4B8] bg-white p-2.5 text-navy transition-colors hover:bg-ivory-200 md:hidden"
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
            className="fl-scale-in border-t border-[#E2DFD5] bg-white px-5 pb-5 pt-3 shadow-xl md:hidden"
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
                  <div className="my-2 border-t border-[#E2DFD5]" />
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
                    className="mt-1 flex min-h-[44px] items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-bold text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>{loggingOut ? 'Signing out...' : 'Sign out'}</span>
                  </button>
                </>
              ) : (
                <>
                  <div className="my-2 border-t border-[#E2DFD5]" />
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

      <main
        id="main-content"
        key={location.pathname}
        className="fl-route-enter flex-1"
      >
        <Outlet />
      </main>

      <footer className="mt-20 px-4 pb-8 sm:px-6">
        <div className="fl-dot-grid mx-auto max-w-[1180px] rounded-[28px] bg-navy px-6 py-12 text-white shadow-[0_24px_54px_rgba(20,43,59,0.2)] sm:px-10">
          <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-lg">
              <div className="inline-flex items-center gap-2.5">
                <BrandMark className="h-8 w-8" />
                <span className="text-lg font-extrabold tracking-tight text-ivory-50">
                  FindLoop
                </span>
              </div>
              <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Picked something up today?
              </h2>
              <p className="mt-2 text-sm text-[#C3D3DC] sm:text-base">
                Someone on campus is probably looking for it. Post a quick found
                report and keep private details protected.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/report/found"
                className="inline-flex min-h-[48px] items-center justify-center rounded-[12px] border border-amberaccent bg-amberaccent px-5 text-sm font-bold text-navy transition-transform duration-150 hover:-translate-y-0.5 hover:bg-amberaccent-500/90 motion-reduce:transition-none motion-reduce:hover:transform-none"
              >
                Report a found item
              </Link>
              <Link
                to="/items"
                className="inline-flex min-h-[48px] items-center justify-center rounded-[12px] border border-white/25 bg-white/10 px-5 text-sm font-bold text-white transition-all duration-150 hover:-translate-y-0.5 hover:bg-white/20 motion-reduce:transition-none motion-reduce:hover:transform-none"
              >
                Browse items
              </Link>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-6 text-xs text-[#C3D3DC] sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-semibold">
              <Link to="/items" className="hover:text-white hover:underline">
                Browse Lost &amp; Found
              </Link>
              <Link to="/report/lost" className="hover:text-white hover:underline">
                Report Lost
              </Link>
              <Link to="/report/found" className="hover:text-white hover:underline">
                Report Found
              </Link>
              <Link
                to={user ? '/dashboard' : '/login'}
                className="hover:text-white hover:underline"
              >
                {user ? 'Student Dashboard' : 'Sign in'}
              </Link>
            </div>
            <p className="font-medium">FindLoop — campus lost and found</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
