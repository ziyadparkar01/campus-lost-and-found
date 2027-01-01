import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Package,
  Search,
} from 'lucide-react';
import { AlertBanner } from '../components/AlertBanner';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { adminService } from '../services/adminService';
import type { AdminDashboardDto } from '../types/api';
import { formatDateTime } from '../utils/formatters';

export function AdminDashboardPage() {
  const [dashboard, setDashboard] = useState<AdminDashboardDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadAdminDashboard() {
      setLoading(true);
      setError(null);
      try {
        const data = await adminService.getDashboard();
        if (active) setDashboard(data);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load admin metrics.',
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadAdminDashboard();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-campus">
            Campus Staff Console
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
            Admin Overview
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review pending ownership claims, oversee handovers, and monitor
            audit activity.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to="/admin/claims" className="cc-btn-green">
            <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
            Claim Review Queue
          </Link>
          <Link to="/items" className="cc-btn-secondary">
            <Search className="h-4 w-4" aria-hidden="true" />
            Browse All Items
          </Link>
        </div>
      </div>

      {loading && <LoadingSpinner label="Loading admin dashboard..." />}

      {!loading && error && (
        <AlertBanner variant="error" title="Admin Error" message={error} />
      )}

      {!loading && !error && dashboard && (
        <div className="space-y-8">
          {/* Metrics Grid */}
          <section
            aria-label="Campus lost and found metrics"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <div className="fl-card-interactive p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Total Reports
                </p>
                <Package className="h-4 w-4 text-navy" aria-hidden="true" />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-navy">
                <AnimatedCounter value={dashboard.totalItems} />
              </p>
              <p className="mt-1 text-xs text-slate-600">
                {dashboard.lostItems} lost &bull; {dashboard.foundItems} found
              </p>
            </div>

            <div className="fl-card-interactive p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Pending Claims
                </p>
                <Clock className="h-4 w-4 text-amberaccent-700" aria-hidden="true" />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-amberaccent-700">
                <AnimatedCounter value={dashboard.pendingClaims} />
              </p>
              <Link
                to="/admin/claims?status=PENDING"
                className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-campus hover:underline"
              >
                Review pending queue
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>

            <div className="fl-card-interactive p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Approved for Handover
                </p>
                <ClipboardCheck className="h-4 w-4 text-campus" aria-hidden="true" />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-navy">
                <AnimatedCounter value={dashboard.approvedClaims} />
              </p>
              <Link
                to="/admin/claims?status=APPROVED"
                className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-campus hover:underline"
              >
                Confirm handovers
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>

            <div className="fl-card-interactive p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Recovered / Handovers
                </p>
                <CheckCircle2 className="h-4 w-4 text-campus" aria-hidden="true" />
              </div>
              <p className="mt-2 text-3xl font-extrabold text-campus">
                <AnimatedCounter value={dashboard.totalHandovers} />
              </p>
              <p className="mt-1 text-xs text-slate-600">
                {dashboard.recoveredItems} items recovered &bull;{' '}
                {dashboard.openItems} open
              </p>
            </div>
          </section>

          {/* Recent Audit Logs */}
          <section className="cc-card overflow-hidden">
            <div className="flex items-center justify-between border-b border-ivory-200 px-6 py-4">
              <div className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-campus" aria-hidden="true" />
                <h2 className="text-lg font-bold text-navy">
                  Recent Audit Logs
                </h2>
              </div>
              <span className="text-xs text-slate-500">
                Latest security &amp; workflow events
              </span>
            </div>

            {dashboard.recentAuditLogs.length === 0 ? (
              <p className="p-6 text-sm text-slate-600">
                No audit events recorded yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-ivory-200 text-left text-sm">
                  <thead className="bg-ivory-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                    <tr>
                      <th className="px-6 py-3">Action</th>
                      <th className="px-6 py-3">Entity</th>
                      <th className="px-6 py-3">Actor</th>
                      <th className="px-6 py-3">Details</th>
                      <th className="px-6 py-3">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ivory-200 bg-white">
                    {dashboard.recentAuditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-ivory-50/60">
                        <td className="whitespace-nowrap px-6 py-3.5 font-semibold text-navy">
                          {log.action}
                        </td>
                        <td className="whitespace-nowrap px-6 py-3.5 text-slate-700">
                          {log.entityType}
                          {log.entityId ? ` #${log.entityId}` : ''}
                        </td>
                        <td className="whitespace-nowrap px-6 py-3.5 text-slate-700">
                          {log.actorName ||
                            log.actorEmail ||
                            (log.actorId ? `User #${log.actorId}` : 'System')}
                        </td>
                        <td className="max-w-xs truncate px-6 py-3.5 text-slate-600">
                          {log.details || '—'}
                        </td>
                        <td className="whitespace-nowrap px-6 py-3.5 text-xs text-slate-500">
                          {formatDateTime(log.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
