import { useEffect, useState, type FormEvent } from 'react';
import { Save, Shield, UserCheck } from 'lucide-react';
import { AlertBanner } from '../components/AlertBanner';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { ApiClientError } from '../services/apiClient';
import { authService } from '../services/authService';
import type { UserProfileDto } from '../types/api';
import { formatDate } from '../utils/formatters';

export function ProfilePage() {
  const { user, setUser } = useAuth();
  const [profile, setProfile] = useState<UserProfileDto | null>(user);
  const [loading, setLoading] = useState(true);
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [studentId, setStudentId] = useState(user?.studentId ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      setLoading(true);
      try {
        const fresh = await authService.getProfile();
        if (!active) return;
        setProfile(fresh);
        setUser(fresh);
        setFullName(fresh.fullName);
        setStudentId(fresh.studentId ?? '');
        setPhone(fresh.phone ?? '');
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Could not load profile.',
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadProfile();
    return () => {
      active = false;
    };
  }, [setUser]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!fullName.trim()) {
      setFieldErrors({ fullName: 'Full name is required.' });
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(null);
    setFieldErrors({});

    try {
      const updated = await authService.updateProfile({
        fullName: fullName.trim(),
        studentId: studentId.trim() || undefined,
        phone: phone.trim() || undefined,
      });
      setProfile(updated);
      setUser(updated);
      setSuccess('Profile updated successfully.');
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
        if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      } else {
        setError('Failed to update profile.');
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
          Your Profile
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Update your contact information for campus lost-and-found pickups.
        </p>
      </div>

      {loading && <LoadingSpinner label="Loading profile..." />}

      {!loading && profile && (
        <div className="space-y-6">
          {/* Read-only Account Summary */}
          <div className="cc-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ivory-200 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-navy text-sm font-bold text-amberaccent">
                  {profile.fullName
                    .split(' ')
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase()}
                </div>
                <div>
                  <h2 className="text-base font-bold text-navy">
                    {profile.fullName}
                  </h2>
                  <p className="text-sm text-slate-600">{profile.email}</p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-navy-200 bg-navy-50 px-3 py-1 text-xs font-semibold text-navy">
                <Shield className="h-3.5 w-3.5 text-campus" aria-hidden="true" />
                {profile.role}
              </span>
            </div>

            <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-xs font-medium text-slate-500">
                  Auth Provider
                </dt>
                <dd className="mt-0.5 font-semibold text-navy">
                  {profile.authProvider}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">
                  Email Verification
                </dt>
                <dd className="mt-0.5 inline-flex items-center gap-1 font-semibold text-navy">
                  <UserCheck className="h-4 w-4 text-campus" aria-hidden="true" />
                  {profile.emailVerified ? 'Verified' : 'Unverified'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">
                  Member Since
                </dt>
                <dd className="mt-0.5 font-semibold text-navy">
                  {formatDate(profile.createdAt)}
                </dd>
              </div>
            </dl>
          </div>

          {/* Editable Form */}
          <div className="cc-card p-6 sm:p-8">
            <h2 className="mb-4 text-lg font-bold text-navy">
              Edit Contact Details
            </h2>

            {success && (
              <AlertBanner
                variant="success"
                message={success}
                onDismiss={() => setSuccess(null)}
                className="mb-4"
              />
            )}

            {error && (
              <AlertBanner
                variant="error"
                message={error}
                onDismiss={() => setError(null)}
                className="mb-4"
              />
            )}

            <form
              onSubmit={(e) => void handleSubmit(e)}
              noValidate
              className="space-y-4"
            >
              <div>
                <label htmlFor="profile-email" className="cc-label">
                  College Email (Read-only)
                </label>
                <input
                  id="profile-email"
                  type="email"
                  value={profile.email}
                  disabled
                  className="cc-input"
                />
              </div>

              <div>
                <label htmlFor="profile-fullName" className="cc-label">
                  Full Name <span className="text-red-600">*</span>
                </label>
                <input
                  id="profile-fullName"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="cc-input"
                  required
                />
                {fieldErrors.fullName && (
                  <p className="mt-1 text-xs font-medium text-red-700">
                    {fieldErrors.fullName}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="profile-studentId" className="cc-label">
                    Student ID
                  </label>
                  <input
                    id="profile-studentId"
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
                  <label htmlFor="profile-phone" className="cc-label">
                    Phone Number
                  </label>
                  <input
                    id="profile-phone"
                    type="tel"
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

              <div className="flex justify-end border-t border-ivory-200 pt-4">
                <button
                  type="submit"
                  disabled={saving}
                  className="cc-btn-primary"
                >
                  <Save className="h-4 w-4" aria-hidden="true" />
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
