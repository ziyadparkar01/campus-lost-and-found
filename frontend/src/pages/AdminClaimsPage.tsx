import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ExternalLink,
  PackageCheck,
  X,
} from 'lucide-react';
import { AlertBanner } from '../components/AlertBanner';
import { EmptyState } from '../components/EmptyState';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Pagination } from '../components/Pagination';
import { StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { adminService } from '../services/adminService';
import type { ClaimDto, ClaimStatus, PagedResponse } from '../types/api';
import { formatDateTime } from '../utils/formatters';

const STATUS_TABS: { value: ClaimStatus | ''; label: string }[] = [
  { value: '', label: 'All Claims' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'HANDED_OVER', label: 'Handed Over' },
  { value: 'REJECTED', label: 'Rejected' },
];

export function AdminClaimsPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const statusFilter = (searchParams.get('status') as ClaimStatus | '') ?? '';
  const page = Math.max(0, Number(searchParams.get('page') ?? '0') || 0);

  const [data, setData] = useState<PagedResponse<ClaimDto> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [banner, setBanner] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);

  // Per-claim active action panels
  const [activeAction, setActiveAction] = useState<{
    claimId: number;
    mode: 'approve' | 'reject' | 'handover';
  } | null>(null);

  const [adminNotes, setAdminNotes] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [handoverLocation, setHandoverLocation] = useState('');
  const [verificationNotes, setVerificationNotes] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);
  const [submittingAction, setSubmittingAction] = useState(false);

  const loadClaims = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.getClaims(statusFilter, page, 20);
      setData(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load claim queue.',
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page]);

  useEffect(() => {
    void loadClaims();
  }, [loadClaims]);

  function selectStatus(nextStatus: ClaimStatus | '') {
    const next = new URLSearchParams();
    if (nextStatus) next.set('status', nextStatus);
    setSearchParams(next);
    setActiveAction(null);
  }

  function changePage(nextPage: number) {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(nextPage));
    setSearchParams(next);
  }

  function openAction(
    claim: ClaimDto,
    mode: 'approve' | 'reject' | 'handover',
  ) {
    setActiveAction({ claimId: claim.id, mode });
    setActionError(null);
    setAdminNotes('');
    setRecipientName(claim.claimantName || '');
    setHandoverLocation(claim.itemLocationName || 'Main Gate Security Desk');
    setVerificationNotes('');
  }

  async function submitAction(claimId: number) {
    if (!activeAction) return;
    setActionError(null);

    if (activeAction.mode === 'reject' && !adminNotes.trim()) {
      setActionError('Please enter rejection notes explaining the decision.');
      return;
    }

    if (activeAction.mode === 'handover') {
      if (!recipientName.trim()) {
        setActionError('Recipient name is required.');
        return;
      }
      if (!handoverLocation.trim()) {
        setActionError('Handover location is required.');
        return;
      }
    }

    setSubmittingAction(true);
    try {
      if (activeAction.mode === 'approve') {
        await adminService.approveClaim(claimId, adminNotes);
        setBanner({
          variant: 'success',
          message: `Claim #${claimId} approved for handover.`,
        });
      } else if (activeAction.mode === 'reject') {
        await adminService.rejectClaim(claimId, adminNotes);
        setBanner({
          variant: 'success',
          message: `Claim #${claimId} rejected.`,
        });
      } else {
        await adminService.confirmHandover(claimId, {
          recipientName: recipientName.trim(),
          handoverLocation: handoverLocation.trim(),
          verificationNotes: verificationNotes.trim() || undefined,
        });
        setBanner({
          variant: 'success',
          message: `Handover confirmed for Claim #${claimId}.`,
        });
      }

      setActiveAction(null);
      await loadClaims();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to complete action.',
      );
    } finally {
      setSubmittingAction(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-5">
        <Link
          to="/admin"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Admin Overview
        </Link>
      </div>

      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
          Claim Review &amp; Handover Queue
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Verify private ownership evidence, approve or reject claims, and
          record physical campus handovers.
        </p>
      </div>

      {/* Status Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter claims by status"
        className="mb-6 flex flex-wrap gap-2"
      >
        {STATUS_TABS.map((tab) => {
          const active = statusFilter === tab.value;
          return (
            <button
              key={tab.label}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => selectStatus(tab.value)}
              className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                active
                  ? 'bg-navy text-ivory-50'
                  : 'border border-ivory-300 bg-white text-navy hover:bg-ivory-100'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {banner && (
        <AlertBanner
          variant={banner.variant}
          message={banner.message}
          onDismiss={() => setBanner(null)}
          className="mb-5"
        />
      )}

      {loading && <LoadingSpinner label="Loading claims queue..." />}

      {!loading && error && (
        <AlertBanner variant="error" title="Queue Error" message={error} />
      )}

      {!loading && !error && data && data.content.length === 0 && (
        <EmptyState
          title="No claims in this queue"
          description="There are currently no claims matching the selected status filter."
        />
      )}

      {!loading && !error && data && data.content.length > 0 && (
        <div className="space-y-5">
          {data.content.map((claim) => {
            const isOwnClaim = user?.id === claim.claimantId;
            const isPanelOpen = activeAction?.claimId === claim.id;

            return (
              <article key={claim.id} className="cc-card p-5 sm:p-6">
                <div className="flex flex-col justify-between gap-3 border-b border-ivory-200 pb-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge value={claim.status} />
                      <span className="text-xs font-medium text-slate-500">
                        Claim #{claim.id} &bull; Submitted{' '}
                        {formatDateTime(claim.createdAt)}
                      </span>
                    </div>
                    <h2 className="mt-1.5 text-lg font-bold text-navy">
                      {claim.itemName || `Item #${claim.itemId}`}
                    </h2>
                  </div>

                  <Link
                    to={`/items/${claim.itemId}`}
                    className="cc-btn-secondary shrink-0 py-2 text-xs"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    Inspect Item &amp; Private Clues
                  </Link>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
                  <div className="rounded-xl border border-ivory-200 bg-ivory-50 p-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Claimant Information
                    </h3>
                    <dl className="mt-2 space-y-1 text-sm">
                      <div>
                        <dt className="sr-only">Name</dt>
                        <dd className="font-semibold text-navy">
                          {claim.claimantName || `User #${claim.claimantId}`}
                        </dd>
                      </div>
                      {claim.claimantEmail && (
                        <dd className="text-xs text-slate-600">
                          {claim.claimantEmail}
                        </dd>
                      )}
                      {claim.claimantStudentId && (
                        <dd className="text-xs text-slate-600">
                          Student ID: {claim.claimantStudentId}
                        </dd>
                      )}
                      {claim.claimantPhone && (
                        <dd className="text-xs text-slate-600">
                          Phone: {claim.claimantPhone}
                        </dd>
                      )}
                    </dl>
                  </div>

                  <div className="lg:col-span-2 rounded-xl border border-campus-100 bg-campus-50/40 p-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-campus-800">
                      Private Ownership Evidence
                    </h3>
                    <p className="mt-1.5 whitespace-pre-line text-sm text-navy">
                      {claim.ownershipEvidence}
                    </p>
                    {claim.contactNote && (
                      <p className="mt-2 text-xs text-slate-600">
                        <span className="font-semibold">Contact note:</span>{' '}
                        {claim.contactNote}
                      </p>
                    )}
                    {claim.adminNotes && (
                      <p className="mt-2 border-t border-campus-100 pt-2 text-xs text-slate-700">
                        <span className="font-semibold">Admin notes:</span>{' '}
                        {claim.adminNotes}
                      </p>
                    )}
                  </div>
                </div>

                {claim.handover && (
                  <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-campus-100 bg-campus-50 px-4 py-3 text-sm text-campus-800">
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      Handed over to{' '}
                      <strong>{claim.handover.recipientName}</strong> at{' '}
                      <strong>{claim.handover.handoverLocation}</strong> on{' '}
                      {formatDateTime(claim.handover.handedOverAt)}.
                    </span>
                  </div>
                )}

                {/* Action buttons */}
                {isOwnClaim ? (
                  <p className="mt-4 text-xs font-medium text-amberaccent-700">
                    You cannot review or confirm handover for your own claim.
                  </p>
                ) : (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {claim.status === 'PENDING' && (
                      <>
                        <button
                          type="button"
                          onClick={() => openAction(claim, 'approve')}
                          className="cc-btn-green py-2 text-xs"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Approve Claim
                        </button>
                        <button
                          type="button"
                          onClick={() => openAction(claim, 'reject')}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                          Reject Claim
                        </button>
                      </>
                    )}

                    {claim.status === 'APPROVED' && (
                      <button
                        type="button"
                        onClick={() => openAction(claim, 'handover')}
                        className="cc-btn-primary py-2 text-xs"
                      >
                        <PackageCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        Confirm Handover
                      </button>
                    )}
                  </div>
                )}

                {/* Inline Action Drawer */}
                {isPanelOpen && activeAction && (
                  <div className="fl-scale-in mt-4 rounded-[16px] border border-[#C8C4B8] bg-ivory p-4">
                    <h4 className="text-sm font-bold text-navy">
                      {activeAction.mode === 'approve' &&
                        `Approve Claim #${claim.id}`}
                      {activeAction.mode === 'reject' &&
                        `Reject Claim #${claim.id}`}
                      {activeAction.mode === 'handover' &&
                        `Confirm Physical Handover for Claim #${claim.id}`}
                    </h4>

                    {actionError && (
                      <AlertBanner
                        variant="error"
                        message={actionError}
                        className="mt-3"
                      />
                    )}

                    {(activeAction.mode === 'approve' ||
                      activeAction.mode === 'reject') && (
                      <div className="mt-3 space-y-3">
                        <div>
                          <label
                            htmlFor={`admin-notes-${claim.id}`}
                            className="cc-label text-xs"
                          >
                            Admin Notes{' '}
                            {activeAction.mode === 'reject' ? (
                              <span className="text-red-600">*</span>
                            ) : (
                              '(Optional pickup instructions)'
                            )}
                          </label>
                          <textarea
                            id={`admin-notes-${claim.id}`}
                            rows={2}
                            value={adminNotes}
                            onChange={(e) => setAdminNotes(e.target.value)}
                            placeholder={
                              activeAction.mode === 'approve'
                                ? 'e.g., Verified against sticker note. Ready for pickup at Main Gate Desk.'
                                : 'Provide reason for rejection...'
                            }
                            className="cc-input text-sm"
                          />
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => void submitAction(claim.id)}
                            disabled={submittingAction}
                            className={
                              activeAction.mode === 'approve'
                                ? 'cc-btn-green py-2 text-xs'
                                : 'rounded-lg bg-red-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-800 disabled:opacity-50'
                            }
                          >
                            {submittingAction
                              ? 'Submitting...'
                              : activeAction.mode === 'approve'
                                ? 'Confirm Approval'
                                : 'Confirm Rejection'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveAction(null)}
                            disabled={submittingAction}
                            className="cc-btn-secondary py-2 text-xs"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}

                    {activeAction.mode === 'handover' && (
                      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor={`recipient-${claim.id}`}
                            className="cc-label text-xs"
                          >
                            Recipient Name <span className="text-red-600">*</span>
                          </label>
                          <input
                            id={`recipient-${claim.id}`}
                            type="text"
                            value={recipientName}
                            onChange={(e) => setRecipientName(e.target.value)}
                            className="cc-input text-sm"
                            required
                          />
                        </div>
                        <div>
                          <label
                            htmlFor={`handover-loc-${claim.id}`}
                            className="cc-label text-xs"
                          >
                            Handover Location{' '}
                            <span className="text-red-600">*</span>
                          </label>
                          <input
                            id={`handover-loc-${claim.id}`}
                            type="text"
                            value={handoverLocation}
                            onChange={(e) => setHandoverLocation(e.target.value)}
                            placeholder="Main Gate Security Desk"
                            className="cc-input text-sm"
                            required
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label
                            htmlFor={`verify-notes-${claim.id}`}
                            className="cc-label text-xs"
                          >
                            Verification Notes (Optional)
                          </label>
                          <input
                            id={`verify-notes-${claim.id}`}
                            type="text"
                            value={verificationNotes}
                            onChange={(e) =>
                              setVerificationNotes(e.target.value)
                            }
                            placeholder="e.g., Checked student ID card at desk"
                            className="cc-input text-sm"
                          />
                        </div>
                        <div className="flex flex-wrap gap-2 sm:col-span-2">
                          <button
                            type="button"
                            onClick={() => void submitAction(claim.id)}
                            disabled={submittingAction}
                            className="cc-btn-primary py-2 text-xs"
                          >
                            {submittingAction
                              ? 'Recording Handover...'
                              : 'Complete Handover'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveAction(null)}
                            disabled={submittingAction}
                            className="cc-btn-secondary py-2 text-xs"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}

          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            totalElements={data.totalElements}
            pageSize={data.size}
            onPageChange={changePage}
          />
        </div>
      )}
    </div>
  );
}
