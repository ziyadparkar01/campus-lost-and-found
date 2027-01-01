import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, Lock, ShieldCheck, UserPlus } from 'lucide-react';
import { AlertBanner } from '../components/AlertBanner';
import { BrandMark } from '../components/BrandMark';
import { useAuth } from '../context/AuthContext';
import { ApiClientError } from '../services/apiClient';

function getPasswordStrength(pw: string): { label: string; score: number; color: string } {
  if (!pw) return { label: '', score: 0, color: 'bg-[#E2DFD5]' };
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (pw.length >= 12) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/[0-9]/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score += 1;

  if (score <= 1) return { label: 'Too short or weak', score: 1, color: 'bg-red-500' };
  if (score === 2) return { label: 'Fair', score: 2, color: 'bg-amberaccent-500' };
  if (score === 3) return { label: 'Good', score: 3, color: 'bg-campus' };
  return { label: 'Strong', score: 4, color: 'bg-campus-800' };
}

export function RegisterPage() {
  const { register, allowedEmailDomains } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [studentId, setStudentId] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const domainHint =
    allowedEmailDomains.length > 0 && !allowedEmailDomains.includes('*')
      ? `Allowed domains: ${allowedEmailDomains.map((d) => `@${d}`).join(', ')}`
      : 'Any valid email address is accepted.';

  const strength = getPasswordStrength(password);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!fullName.trim()) nextErrors.fullName = 'Full name is required.';
    if (!email.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!password || password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters long.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    setError(null);
    setFieldErrors({});

    try {
      await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        studentId: studentId.trim() || undefined,
        phone: phone.trim() || undefined,
      });
      navigate('/login?registered=true', { replace: true });
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
        if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      } else {
        setError('Unable to create your account. Please try again.');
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
              Join your campus lost &amp; found loop.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#C3D3DC]">
              Create a student account to report misplaced items, upload found
              photos, and submit private ownership claims.
            </p>
          </div>

          <ul className="mt-8 space-y-3 text-xs font-semibold text-ivory-100">
            <li className="flex items-center gap-2.5">
              <Lock className="h-4 w-4 shrink-0 text-amberaccent" aria-hidden="true" />
              Your email and phone are omitted from public item listings
            </li>
            <li className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-amberaccent" aria-hidden="true" />
              Claims require administrator review before handover
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-amberaccent" aria-hidden="true" />
              View your reports, claims, and handovers in one dashboard
            </li>
          </ul>
        </aside>

        {/* Right Form Panel */}
        <div className="p-6 sm:p-9 md:col-span-7">
          <div className="mb-6">
            <h1 className="text-2xl font-extrabold tracking-tight text-navy">
              Create your account
            </h1>
            <p className="mt-1 text-sm text-[#55656F]">
              Register to report or claim campus items on FindLoop.
            </p>
          </div>

          {error && <AlertBanner variant="error" message={error} className="mb-4" />}

          <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
            <div>
              <label htmlFor="reg-fullName" className="cc-label">
                Full Name <span className="text-red-600">*</span>
              </label>
              <input
                id="reg-fullName"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Alex Rivera"
                className="cc-input"
                required
              />
              {fieldErrors.fullName && (
                <p className="mt-1 text-xs font-semibold text-red-700">
                  {fieldErrors.fullName}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="reg-email" className="cc-label">
                Email Address <span className="text-red-600">*</span>
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex.rivera@campus.edu"
                className="cc-input"
                required
              />
              <p className="mt-1 text-xs text-[#55656F]">{domainHint}</p>
              {fieldErrors.email && (
                <p className="mt-1 text-xs font-semibold text-red-700">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="reg-password" className="cc-label">
                Password <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="cc-input pr-11"
                  required
                  minLength={8}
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
              {password.length > 0 && (
                <div className="mt-2 space-y-1">
                  <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
                    {[1, 2, 3, 4].map((step) => (
                      <div
                        key={step}
                        className={`h-1.5 rounded-full transition-colors ${
                          strength.score >= step ? strength.color : 'bg-[#E2DFD5]'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-[11px] font-semibold text-[#55656F]">
                    Password strength: {strength.label}
                  </p>
                </div>
              )}
              {fieldErrors.password && (
                <p className="mt-1 text-xs font-semibold text-red-700">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-studentId" className="cc-label">
                  Student ID (Optional)
                </label>
                <input
                  id="reg-studentId"
                  type="text"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="CC-2027-014"
                  className="cc-input"
                />
              </div>

              <div>
                <label htmlFor="reg-phone" className="cc-label">
                  Phone (Optional)
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1-555-0142"
                  className="cc-input"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="cc-btn-green w-full"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              {submitting ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#55656F]">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-campus hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
