import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { AlertBanner } from '../components/AlertBanner';
import { useAuth } from '../context/AuthContext';
import { ApiClientError } from '../services/apiClient';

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
      : 'Use your official college or university email address.';

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!fullName.trim()) nextErrors.fullName = 'Full name is required.';
    if (!email.trim()) {
      nextErrors.email = 'College email is required.';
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
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="cc-card p-6 sm:p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-navy">
            Create your account
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Register with your college email to report or claim campus items.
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
              <p className="mt-1 text-xs font-medium text-red-700">
                {fieldErrors.fullName}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="reg-email" className="cc-label">
              College Email <span className="text-red-600">*</span>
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
            <p className="mt-1 text-xs text-slate-500">{domainHint}</p>
            {fieldErrors.email && (
              <p className="mt-1 text-xs font-medium text-red-700">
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
                className="cc-input pr-10"
                minLength={8}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-500 hover:text-navy"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {fieldErrors.password && (
              <p className="mt-1 text-xs font-medium text-red-700">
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
                placeholder="CC-2026-014"
                className="cc-input"
              />
              {fieldErrors.studentId && (
                <p className="mt-1 text-xs font-medium text-red-700">
                  {fieldErrors.studentId}
                </p>
              )}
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
                placeholder="+1-555-0101"
                className="cc-input"
              />
              {fieldErrors.phone && (
                <p className="mt-1 text-xs font-medium text-red-700">
                  {fieldErrors.phone}
                </p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="cc-btn-primary w-full"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            {submitting ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-campus hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
