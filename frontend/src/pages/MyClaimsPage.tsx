import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ExternalLink, Search } from 'lucide-react';
import { AlertBanner } from '../components/AlertBanner';
import { EmptyState } from '../components/EmptyState';
import { ItemLifecycleStepper } from '../components/ItemLifecycleStepper';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Pagination } from '../components/Pagination';
import { StatusBadge } from '../components/StatusBadge';
import { claimService } from '../services/claimService';
import type { ClaimDto, PagedResponse } from '../types/api';
import { formatDateTime } from '../utils/formatters';

export function MyClaimsPage() {
  const [page, setPage] = useState(0);
  const [data, setData] = useState<PagedResponse<ClaimDto> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadClaims() {
      setLoading(true);
      setError(null);
      try {
        const res = await claimService.getMyClaims(page, 20);
        if (active) setData(res);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Unable to load your claims.',
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadClaims();
    return () => {
      active = false;
    };
  }, [page]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
            My Claims
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track ownership claims you have submitted on found campus items.
          </p>
        </div>

        <Link to="/items?type=FOUND" className="cc-btn-secondary">
          <Search className="h-4 w-4" aria-hidden="true" />
          Browse Found Items
        </Link>
      </div>

      {loading && <LoadingSpinner label="Loading your claims..." />}

      {!loading && error && (
        <AlertBanner variant="error" title="Error" message={error} />
      )}

      {!loading && !error && data && data.content.length === 0 && (
        <EmptyState
          title="No claims submitted yet"
          description="Browse found items on campus and submit an ownership claim if you spot yours."
          action={
            <Link to="/items?type=FOUND" className="cc-btn-primary">
              Browse Found Items
            </Link>
          }
        />
      )}

      {!loading && !error && data && data.content.length > 0 && (
        <div className="space-y-4">
          {data.content.map((claim, idx) => (
            <article
              key={claim.id}
              style={{ animationDelay: `${Math.min(idx, 8) * 45}ms` }}
              className="cc-card fl-enter p-5 sm:p-6"
            >
              <div className="flex flex-col justify-between gap-3 border-b border-ivory-200 pb-4 sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge value={claim.status} />
                    <span className="text-xs text-slate-500">
                      Claim #{claim.id} &bull; Submitted{' '}
                      {formatDateTime(claim.createdAt)}
                    </span>
                  </div>
                  <h2 className="mt-1.5 text-lg font-extrabold text-navy">
                    {claim.itemName || `Found Item #${claim.itemId}`}
                  </h2>
                </div>

                <Link
                  to={`/items/${claim.itemId}`}
                  className="cc-btn-secondary shrink-0 py-2 text-xs"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  View Item
                </Link>
              </div>

              <div className="mt-4 rounded-[14px] border border-[#E2DFD5] bg-ivory/70 px-4 py-3">
                <ItemLifecycleStepper
                  itemStatus={claim.itemStatus}
                  claimStatus={claim.status}
                  compact
                />
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Your Ownership Evidence
                  </h3>
                  <p className="mt-1 whitespace-pre-line text-sm text-navy">
                    {claim.ownershipEvidence}
                  </p>
                  {claim.contactNote && (
                    <p className="mt-2 text-xs text-slate-600">
                      <span className="font-semibold">Contact note:</span>{' '}
                      {claim.contactNote}
                    </p>
                  )}
                </div>

                <div className="rounded-xl border border-ivory-200 bg-ivory-50 p-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Reviewer Feedback
                  </h3>
                  {claim.adminNotes ? (
                    <p className="mt-1 text-sm text-navy">{claim.adminNotes}</p>
                  ) : (
                    <p className="mt-1 text-sm text-slate-500">
                      {claim.status === 'PENDING'
                        ? 'Awaiting review by campus staff.'
                        : 'No additional notes provided.'}
                    </p>
                  )}
                  {claim.reviewedAt && (
                    <p className="mt-2 text-xs text-slate-500">
                      Reviewed {formatDateTime(claim.reviewedAt)}
                      {claim.reviewedByName ? ` by ${claim.reviewedByName}` : ''}
                    </p>
                  )}
                </div>
              </div>

              {claim.handover && (
                <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-campus-100 bg-campus-50 px-4 py-3 text-sm text-campus-800">
                  <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <div>
                    <span className="font-semibold">Handed over</span> to{' '}
                    {claim.handover.recipientName} at{' '}
                    {claim.handover.handoverLocation} on{' '}
                    {formatDateTime(claim.handover.handedOverAt)}.
                  </div>
                </div>
              )}
            </article>
          ))}

          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            totalElements={data.totalElements}
            pageSize={data.size}
            onPageChange={(next) => setPage(next)}
          />
        </div>
      )}
    </div>
  );
}
