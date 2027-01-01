import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, Lock, LogIn, ShieldCheck } from 'lucide-react';
import { AlertBanner } from '../components/AlertBanner';
import { BrandMark } from '../components/BrandMark';
import { useAuth } from '../context/AuthContext';
import { ApiClientError, resolveApiUrl } from '../services/apiClient';

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  oauth_failed:
    'Google sign-in succeeded, but your browser blocked the cross-site session cookie. Lower Brave Shields / allow third-party cookies for this site and try again.',
  oauth_authentication_failed:
    'Google authentication failed on the server. Please try again.',
  oauth_email_domain_not_allowed:
    'Your Google account domain is not on the allowed campus email list.',
  domain_not_allowed:
    'Your Google account domain is not on the allowed campus email list.',
  oauth_email_unverified:
    'Your Google account email must be verified before signing in.',
  oauth_account_exists_local:
    'An account with this email already exists. Please sign in with your email and password.',
  oauth_account_unavailable:
    'Your FindLoop account is currently unavailable for Google sign-in.',
  oauth_provider_disabled:
    'Google sign-in is not currently enabled on the server.',
  invalid_token_response:
    'Google OAuth token exchange failed. Check GOOGLE_CLIENT_SECRET on the server.',
  authorization_request_not_found:
    'Login session expired or cross-site cookies were blocked. Please allow cookies and try again.',
  access_denied: 'Google sign-in was cancelled.',
  account_disabled: 'Your FindLoop account is currently disabled.',
};

export function LoginPage() {
  const { login, googleEnabled } = useAuth();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const registered = searchParams.get('registered') === 'true';
  const oauthErrorCode = searchParams.get('error');
  const oauthError = oauthErrorCode
    ? OAUTH_ERROR_MESSAGES[oauthErrorCode] ||
      `Sign-in did not succeed (${oauthErrorCode}). Please try again.`
    : null;

  const fromState = (location.state as { from?: { pathname?: string; search?: string } } | null)
    ?.from;
  const redirectTarget = fromState?.pathname
    ? `${fromState.pathname}${fromState.search ?? ''}`
    : '/dashboard';

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!email.trim()) nextErrors.email = 'Email address is required.';
    if (!password) nextErrors.password = 'Password is required.';
    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    setError(null);
    setFieldErrors({});

    try {
      await login({ email: email.trim(), password });
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
        if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      } else {
        setError('Unable to sign in. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="cc-card fl-scale-in grid grid-cols-1 overflow-hidden md:grid-cols-12">
        {/* Left Brand Panel */}
        <aside className="fl-dot-grid flex flex-col justify-between bg-navy p-7 text-white md:col-span-5 sm:p-8">
          <div>
            <div className="inline-flex items-center gap-2.5 rounded-full bg-white/10 px-3 py-1">
              <BrandMark className="h-5 w-5" />
              <span className="text-xs font-extrabold tracking-wide text-ivory-50">
                FindLoop
              </span>
            </div>
            <h2 className="mt-5 text-2xl font-extrabold leading-tight tracking-tight">
              Welcome back to the loop.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#C3D3DC]">
              Manage lost or found reports, track your ownership claims, and
              coordinate safe campus returns.
            </p>
          </div>

          <ul className="mt-8 space-y-3 text-xs font-semibold text-ivory-100">
            <li className="flex items-center gap-2.5">
              <Lock className="h-4 w-4 shrink-0 text-amberaccent" aria-hidden="true" />
              Private identifying details are restricted to reporters and admins
            </li>
            <li className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-amberaccent" aria-hidden="true" />
              Administrators review ownership claims before handover
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-amberaccent" aria-hidden="true" />
              Check report and claim status from submission to pickup
            </li>
          </ul>
        </aside>

        {/* Right Form Panel */}
        <div className="p-6 sm:p-9 md:col-span-7">
          <div className="mb-6">
            <h1 className="text-2xl font-extrabold tracking-tight text-navy">
              Sign in to FindLoop
            </h1>
            <p className="mt-1 text-sm text-[#55656F]">
              Enter your account credentials or continue with Google.
            </p>
          </div>

          <div className="space-y-4">
            {registered && (
              <AlertBanner
                variant="success"
                title="Account created"
                message="Your account is ready. Please sign in with your email and password."
              />
            )}

            {(error || oauthError) && (
              <AlertBanner variant="error" message={error || oauthError!} />
            )}

            <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
              <div>
                <label htmlFor="login-email" className="cc-label">
                  Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@campus.edu"
                  className="cc-input"
                  required
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs font-semibold text-red-700">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="login-password" className="cc-label">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="cc-input pr-11"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-ivory-100 hover:text-navy"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="mt-1 text-xs font-semibold text-red-700">
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="cc-btn-primary w-full"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                {submitting ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <div className="relative py-1.5">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-[#E2DFD5]" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2.5 font-bold text-[#76828A]">Or</span>
              </div>
            </div>

            {googleEnabled ? (
              <a
                href={resolveApiUrl('/oauth2/authorization/google')}
                className="cc-btn-secondary w-full"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                Continue with Google
              </a>
            ) : (
              <div className="space-y-1.5">
                <button
                  type="button"
                  disabled
                  className="cc-btn-secondary w-full"
                >
                  Continue with Google
                </button>
                <p className="text-center text-xs text-slate-500">
                  Google OAuth awaits client configuration on the server.
                </p>
              </div>
            )}

            <p className="pt-2 text-center text-sm text-[#55656F]">
              New to FindLoop?{' '}
              <Link
                to="/register"
                className="font-bold text-campus hover:underline"
              >
                Create a student account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
