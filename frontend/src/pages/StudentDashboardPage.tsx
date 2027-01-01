import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  FileText,
  PlusCircle,
  Search,
  ShieldCheck,
  User,
} from 'lucide-react';
import { AlertBanner } from '../components/AlertBanner';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { EmptyState } from '../components/EmptyState';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { claimService } from '../services/claimService';
import { itemService } from '../services/itemService';
import type { ClaimDto, ItemSummaryDto, PagedResponse } from '../types/api';
import { formatDate } from '../utils/formatters';

export function StudentDashboardPage() {
  const { user } = useAuth();
  const [myItems, setMyItems] = useState<PagedResponse<ItemSummaryDto> | null>(
    null,
  );
  const [myClaims, setMyClaims] = useState<PagedResponse<ClaimDto> | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      setError(null);
      try {
        const [itemsRes, claimsRes] = await Promise.all([
          itemService.getMyItems(0, 20),
          claimService.getMyClaims(0, 20),
        ]);
        if (!active) return;
        setMyItems(itemsRes);
        setMyClaims(claimsRes);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load your dashboard activity.',
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const items = myItems?.content ?? [];
    const claims = myClaims?.content ?? [];

    const openReports = items.filter(
      (i) =>
        i.status === 'OPEN' ||
        i.status === 'CLAIM_PENDING' ||
        i.status === 'APPROVED_FOR_HANDOVER',
    ).length;

    const activeClaims = claims.filter(
      (c) => c.status === 'PENDING' || c.status === 'APPROVED',
    ).length;

    const recoveredCount =
      items.filter((i) => i.status === 'RECOVERED').length +
      claims.filter((c) => c.status === 'HANDED_OVER').length;

    return {
      totalReports: myItems?.totalElements ?? 0,
      openReports,
      activeClaims,
      totalClaims: myClaims?.totalElements ?? 0,
      recoveredCount,
    };
  }, [myItems, myClaims]);

  const recoveredItems = useMemo(
    () => (myItems?.content ?? []).filter((i) => i.status === 'RECOVERED'),
    [myItems],
  );

  const handedOverClaims = useMemo(
    () => (myClaims?.content ?? []).filter((c) => c.status === 'HANDED_OVER'),
    [myClaims],
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
            Welcome back, {user?.fullName}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track your lost &amp; found reports, ownership claims, and recovered
            belongings.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to="/report/lost" className="cc-btn-secondary">
            <PlusCircle className="h-4 w-4 text-amberaccent-700" aria-hidden="true" />
            Report Lost
          </Link>
          <Link to="/report/found" className="cc-btn-green">
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Report Found
          </Link>
          {user?.role === 'ADMIN' && (
            <Link to="/admin" className="cc-btn-primary">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Admin Console
            </Link>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <section aria-label="Quick actions" className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Link
          to="/items"
          className="fl-card-interactive flex items-center gap-3 p-4"
        >
          <Search className="h-5 w-5 shrink-0 text-campus" aria-hidden="true" />
          <span className="text-sm font-bold text-navy">Browse Items</span>
        </Link>
        <Link
          to="/my-reports"
          className="fl-card-interactive flex items-center gap-3 p-4"
        >
          <ClipboardList className="h-5 w-5 shrink-0 text-campus" aria-hidden="true" />
          <span className="text-sm font-bold text-navy">My Reports</span>
        </Link>
        <Link
          to="/my-claims"
          className="fl-card-interactive flex items-center gap-3 p-4"
        >
          <FileText className="h-5 w-5 shrink-0 text-campus" aria-hidden="true" />
          <span className="text-sm font-bold text-navy">My Claims</span>
        </Link>
        <Link
          to="/profile"
          className="fl-card-interactive flex items-center gap-3 p-4"
        >
          <User className="h-5 w-5 shrink-0 text-campus" aria-hidden="true" />
          <span className="text-sm font-bold text-navy">Profile</span>
        </Link>
      </section>

      {loading && <LoadingSpinner label="Loading your campus activity..." />}

      {!loading && error && (
        <AlertBanner variant="error" title="Dashboard error" message={error} />
      )}

      {!loading && !error && (
        <div className="space-y-8">
          {/* Summary Metrics */}
          <section
            aria-label="Summary metrics"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <div className="fl-card-interactive p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Total Reports
              </p>
              <p className="mt-2 text-3xl font-extrabold text-navy">
                <AnimatedCounter value={stats.totalReports} />
              </p>
              <p className="mt-1 text-xs text-slate-600">
                {stats.openReports} active in recent reports
              </p>
            </div>

            <div className="fl-card-interactive p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Submitted Claims
              </p>
              <p className="mt-2 text-3xl font-extrabold text-navy">
                <AnimatedCounter value={stats.totalClaims} />
              </p>
              <p className="mt-1 text-xs text-slate-600">
                {stats.activeClaims} pending or approved
              </p>
            </div>

            <div className="fl-card-interactive p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Active Claims
              </p>
              <p className="mt-2 text-3xl font-extrabold text-amberaccent-700">
                <AnimatedCounter value={stats.activeClaims} />
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Awaiting review or pickup
              </p>
            </div>

            <div className="fl-card-interactive p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Recoveries
              </p>
              <p className="mt-2 text-3xl font-extrabold text-campus">
                <AnimatedCounter value={stats.recoveredCount} />
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Completed handovers
              </p>
            </div>
          </section>

          {/* Recent Reports & Claims */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="cc-card p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold text-navy">Recent Reports</h2>
                <Link
                  to="/my-reports"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-campus hover:underline"
                >
                  View all
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              {myItems && myItems.content.length > 0 ? (
                <ul className="divide-y divide-ivory-200">
                  {myItems.content.slice(0, 5).map((item) => (
                    <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                      <Link
                        to={`/items/${item.id}`}
                        className="group flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-navy group-hover:text-campus">
                            {item.itemName}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {item.location?.name} &bull;{' '}
                            {formatDate(item.incidentAt)}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <StatusBadge value={item.reportType} />
                          <StatusBadge value={item.status} />
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  title="No reports yet"
                  description="You haven't reported any lost or found items yet."
                  className="border-0 py-8 shadow-none"
                />
              )}
            </section>

            <section className="cc-card p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold text-navy">Recent Claims</h2>
                <Link
                  to="/my-claims"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-campus hover:underline"
                >
                  View all
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              {myClaims && myClaims.content.length > 0 ? (
                <ul className="divide-y divide-ivory-200">
                  {myClaims.content.slice(0, 5).map((claim) => (
                    <li key={claim.id} className="py-3 first:pt-0 last:pb-0">
                      <Link
                        to={`/items/${claim.itemId}`}
                        className="group flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-navy group-hover:text-campus">
                            {claim.itemName || `Item #${claim.itemId}`}
                          </p>
                          <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                            Submitted {formatDate(claim.createdAt)}
                            {claim.adminNotes
                              ? ` • Note: ${claim.adminNotes}`
                              : ''}
                          </p>
                        </div>
                        <StatusBadge value={claim.status} />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  title="No claims submitted"
                  description="When you claim a found item, its review status will appear here."
                  className="border-0 py-8 shadow-none"
                />
              )}
            </section>
          </div>

          {/* Recovery History */}
          <section className="cc-card p-6">
            <div className="mb-4 flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-campus" aria-hidden="true" />
              <h2 className="text-lg font-bold text-navy">Recovery History</h2>
            </div>

            {recoveredItems.length === 0 && handedOverClaims.length === 0 ? (
              <p className="text-sm text-slate-600">
                No completed item recoveries yet. Recovered reports and handed-over
                claims will be recorded here.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {recoveredItems.map((item) => (
                  <Link
                    key={`rec-item-${item.id}`}
                    to={`/items/${item.id}`}
                    className="flex items-center justify-between rounded-lg border border-ivory-200 bg-ivory-50 p-3.5 hover:border-campus/40"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-navy">
                        {item.itemName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {item.reportType} report &bull; Updated{' '}
                        {formatDate(item.updatedAt)}
                      </p>
                    </div>
                    <StatusBadge value={item.status} />
                  </Link>
                ))}
                {handedOverClaims.map((claim) => (
                  <Link
                    key={`rec-claim-${claim.id}`}
                    to={`/items/${claim.itemId}`}
                    className="flex items-center justify-between rounded-lg border border-ivory-200 bg-ivory-50 p-3.5 hover:border-campus/40"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-navy">
                        {claim.itemName || `Item #${claim.itemId}`}
                      </p>
                      <p className="text-xs text-slate-500">
                        Claim handed over &bull;{' '}
                        {formatDate(
                          claim.handover?.handedOverAt || claim.updatedAt,
                        )}
                      </p>
                    </div>
                    <StatusBadge value={claim.status} />
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
