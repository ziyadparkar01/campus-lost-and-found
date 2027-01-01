import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Edit3,
  Lock,
  MapPin,
  Package,
  ShieldCheck,
  Tag,
  User,
  XCircle,
} from 'lucide-react';
import { AlertBanner } from '../components/AlertBanner';
import { ItemForm } from '../components/ItemForm';
import { ItemLifecycleStepper } from '../components/ItemLifecycleStepper';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { ApiClientError, resolveApiUrl } from '../services/apiClient';
import { claimService } from '../services/claimService';
import { itemService } from '../services/itemService';
import type {
  CategoryDto,
  ItemDetailDto,
  ItemUpsertRequest,
  LocationDto,
} from '../types/api';
import { formatDateTime } from '../utils/formatters';

export function ItemDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const location = useLocation();

  const [item, setItem] = useState<ItemDetailDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [imageFailed, setImageFailed] = useState(false);

  // Edit mode state
  const [editing, setEditing] = useState(false);
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [locations, setLocations] = useState<LocationDto[]>([]);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [editFieldErrors, setEditFieldErrors] = useState<Record<string, string>>({});

  // Withdraw state
  const [confirmWithdraw, setConfirmWithdraw] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(
    (location.state as { justCreated?: boolean } | null)?.justCreated
      ? 'Your report has been posted successfully.'
      : null,
  );
  const [actionError, setActionError] = useState<string | null>(null);

  // Claim submission state
  const [ownershipEvidence, setOwnershipEvidence] = useState('');
  const [contactNote, setContactNote] = useState('');
  const [submittingClaim, setSubmittingClaim] = useState(false);
  const [claimError, setClaimError] = useState<string | null>(null);
  const [claimSuccess, setClaimSuccess] = useState(false);

  const loadItem = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    setImageFailed(false);
    try {
      const detail = await itemService.getItemById(id);
      setItem(detail);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load this item report.',
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadItem();
  }, [loadItem]);

  async function openEditForm() {
    setEditError(null);
    setEditFieldErrors({});
    if (categories.length === 0 || locations.length === 0) {
      try {
        const [cats, locs] = await Promise.all([
          itemService.getCategories(),
          itemService.getLocations(),
        ]);
        setCategories(cats);
        setLocations(locs);
      } catch {
        setEditError('Could not load categories/locations for editing.');
      }
    }
    setEditing(true);
  }

  async function handleEditSubmit(
    payload: ItemUpsertRequest,
    imageFile: File | null,
  ) {
    if (!item) return;
    setSavingEdit(true);
    setEditError(null);
    setEditFieldErrors({});
    try {
      const updated = await itemService.updateItem(item.id, payload, imageFile);
      setItem(updated);
      setImageFailed(false);
      setEditing(false);
      setActionSuccess('Item report updated successfully.');
    } catch (err) {
      if (err instanceof ApiClientError) {
        setEditError(err.message);
        if (err.fieldErrors) setEditFieldErrors(err.fieldErrors);
      } else {
        setEditError('Failed to save changes.');
      }
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleWithdraw() {
    if (!item) return;
    setWithdrawing(true);
    setActionError(null);
    try {
      const updated = await itemService.withdrawItem(item.id);
      setItem(updated);
      setConfirmWithdraw(false);
      setActionSuccess('This report has been withdrawn.');
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to withdraw report.',
      );
    } finally {
      setWithdrawing(false);
    }
  }

  async function handleClaimSubmit(e: FormEvent) {
    e.preventDefault();
    if (!item) return;

    if (!ownershipEvidence.trim()) {
      setClaimError('Please describe specific proof of ownership.');
      return;
    }

    setSubmittingClaim(true);
    setClaimError(null);
    try {
      await claimService.submitClaim(item.id, {
        ownershipEvidence: ownershipEvidence.trim(),
        contactNote: contactNote.trim() || undefined,
      });
      setClaimSuccess(true);
      setOwnershipEvidence('');
      setContactNote('');
      await loadItem();
    } catch (err) {
      setClaimError(
        err instanceof Error ? err.message : 'Could not submit your claim.',
      );
    } finally {
      setSubmittingClaim(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <LoadingSpinner label="Loading item details..." />
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <AlertBanner
          variant="error"
          title="Item unavailable"
          message={error || 'Item not found.'}
        />
        <div className="mt-4">
          <Link to="/items" className="cc-btn-secondary">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Browse Items
          </Link>
        </div>
      </div>
    );
  }

  const eligibleFoundForGuest =
    !user &&
    item.reportType === 'FOUND' &&
    (item.status === 'OPEN' || item.status === 'CLAIM_PENDING');

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/items"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Browse Items
        </Link>

        {(item.canEdit || item.canWithdraw) && !editing && (
          <div className="flex flex-wrap items-center gap-2">
            {item.canEdit && (
              <button
                type="button"
                onClick={() => void openEditForm()}
                className="cc-btn-secondary py-2"
              >
                <Edit3 className="h-4 w-4" aria-hidden="true" />
                Edit Report
              </button>
            )}
            {item.canWithdraw && !confirmWithdraw && (
              <button
                type="button"
                onClick={() => setConfirmWithdraw(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3.5 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
              >
                <XCircle className="h-4 w-4" aria-hidden="true" />
                Withdraw
              </button>
            )}
          </div>
        )}
      </div>

      <div className="space-y-5">
        {actionSuccess && (
          <AlertBanner
            variant="success"
            message={actionSuccess}
            onDismiss={() => setActionSuccess(null)}
          />
        )}

        {actionError && (
          <AlertBanner
            variant="error"
            message={actionError}
            onDismiss={() => setActionError(null)}
          />
        )}

        {confirmWithdraw && (
          <div className="fl-scale-in rounded-[18px] border border-red-200 bg-red-50 p-5">
            <p className="text-sm font-semibold text-red-900">
              Withdraw this item report?
            </p>
            <p className="mt-1 text-xs text-red-800">
              Withdrawing marks this listing as closed and prevents new claims.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void handleWithdraw()}
                disabled={withdrawing}
                className="rounded-lg bg-red-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-800 disabled:opacity-50"
              >
                {withdrawing ? 'Withdrawing...' : 'Confirm Withdraw'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmWithdraw(false)}
                disabled={withdrawing}
                className="cc-btn-secondary py-2 text-xs"
              >
                Keep Report
              </button>
            </div>
          </div>
        )}

        {editing ? (
          <div className="cc-card p-6 sm:p-8">
            <div className="mb-5 flex items-center justify-between border-b border-ivory-200 pb-4">
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl font-bold text-navy">Edit Item Report</h1>
                <StatusBadge value={item.reportType} />
              </div>
              <span className="text-xs text-slate-500">
                Report type cannot be changed
              </span>
            </div>
            <ItemForm
              mode={item.reportType}
              isEdit
              categories={categories}
              locations={locations}
              initialValues={{
                itemName: item.itemName,
                categoryId: item.category.id,
                colour: item.colour,
                locationId: item.location.id,
                incidentAt: item.incidentAt,
                description: item.description,
                privateIdentifyingDetails: item.privateIdentifyingDetails,
                existingImageUrl: item.imageUrl,
              }}
              submitLabel="Save Changes"
              submitting={savingEdit}
              serverError={editError}
              fieldErrors={editFieldErrors}
              onSubmit={handleEditSubmit}
              onCancel={() => setEditing(false)}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            {/* Image + Primary Overview */}
            <div className="lg:col-span-3 space-y-6">
              <div className="cc-card overflow-hidden">
                <div className="aspect-[16/10] w-full border-b border-ivory-200 bg-ivory-100">
                  {item.imageUrl && !imageFailed ? (
                    <img
                      src={resolveApiUrl(item.imageUrl)}
                      alt={item.itemName}
                      onError={() => setImageFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-navy-700/50">
                      <Package className="h-12 w-12" aria-hidden="true" />
                      <span className="text-sm font-medium">
                        No photo uploaded
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge value={item.reportType} />
                    <StatusBadge value={item.status} />
                    {item.activeClaimCount > 0 && (
                      <span className="inline-flex items-center rounded-full border border-ivory-300 bg-ivory-100 px-2.5 py-0.5 text-xs font-medium text-navy">
                        {item.activeClaimCount} active{' '}
                        {item.activeClaimCount === 1 ? 'claim' : 'claims'}
                      </span>
                    )}
                  </div>

                  <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
                    {item.itemName}
                  </h1>

                  <div className="mt-4 rounded-[16px] border border-[#E2DFD5] bg-ivory p-4">
                    <ItemLifecycleStepper itemStatus={item.status} />
                  </div>

                  <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                    {item.description}
                  </p>

                  {item.privateIdentifyingDetails && (
                    <div className="mt-5 rounded-xl border border-campus-100 bg-campus-50 p-4">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-campus-800">
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        Private Identifying Details (Reporter &amp; Admin Only)
                      </div>
                      <p className="mt-1.5 whitespace-pre-line text-sm text-navy">
                        {item.privateIdentifyingDetails}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {item.handover && (
                <div className="cc-card border-campus-100 bg-campus-50/50 p-6">
                  <div className="flex items-center gap-2 text-campus-800">
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                    <h2 className="text-base font-bold">
                      Item Recovered &amp; Handed Over
                    </h2>
                  </div>
                  <dl className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-xs font-medium text-slate-500">
                        Handover Date
                      </dt>
                      <dd className="font-semibold text-navy">
                        {formatDateTime(item.handover.handedOverAt)}
                      </dd>
                    </div>
                    {item.handover.handoverLocation && (
                      <div>
                        <dt className="text-xs font-medium text-slate-500">
                          Handover Location
                        </dt>
                        <dd className="font-semibold text-navy">
                          {item.handover.handoverLocation}
                        </dd>
                      </div>
                    )}
                    {item.handover.recipientName && (
                      <div>
                        <dt className="text-xs font-medium text-slate-500">
                          Recipient
                        </dt>
                        <dd className="font-semibold text-navy">
                          {item.handover.recipientName}
                        </dd>
                      </div>
                    )}
                    {item.handover.verificationNotes && (
                      <div className="sm:col-span-2">
                        <dt className="text-xs font-medium text-slate-500">
                          Verification Notes
                        </dt>
                        <dd className="text-slate-700">
                          {item.handover.verificationNotes}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>
              )}
            </div>

            {/* Metadata + Claim Sidebar */}
            <div className="lg:col-span-2 space-y-6">
              <div className="cc-card p-6">
                <h2 className="text-base font-bold text-navy">Report Details</h2>
                <dl className="mt-4 space-y-3.5 text-sm">
                  <div className="flex items-start gap-3">
                    <Tag className="mt-0.5 h-4 w-4 shrink-0 text-campus" aria-hidden="true" />
                    <div>
                      <dt className="text-xs font-medium text-slate-500">
                        Category &amp; Colour
                      </dt>
                      <dd className="font-medium text-navy">
                        {item.category.name} &bull; {item.colour}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-campus" aria-hidden="true" />
                    <div>
                      <dt className="text-xs font-medium text-slate-500">
                        Campus Location
                      </dt>
                      <dd className="font-medium text-navy">
                        {item.location.name}
                        {item.location.buildingCode
                          ? ` (${item.location.buildingCode})`
                          : ''}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-campus" aria-hidden="true" />
                    <div>
                      <dt className="text-xs font-medium text-slate-500">
                        {item.reportType === 'LOST'
                          ? 'Date & Time Lost'
                          : 'Date & Time Found'}
                      </dt>
                      <dd className="font-medium text-navy">
                        {formatDateTime(item.incidentAt)}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <User className="mt-0.5 h-4 w-4 shrink-0 text-campus" aria-hidden="true" />
                    <div>
                      <dt className="text-xs font-medium text-slate-500">
                        Reported By
                      </dt>
                      <dd className="font-medium text-navy">
                        {item.reporterName}
                      </dd>
                    </div>
                  </div>
                </dl>

                <div className="mt-5 border-t border-ivory-200 pt-4 text-xs text-slate-500 space-y-1">
                  <p>Posted: {formatDateTime(item.createdAt)}</p>
                  <p>Last updated: {formatDateTime(item.updatedAt)}</p>
                </div>
              </div>

              {/* Claim Section */}
              {claimSuccess && (
                <AlertBanner
                  variant="success"
                  title="Claim submitted"
                  message="Campus staff will review your ownership evidence privately."
                />
              )}

              {item.canClaim && (
                <div className="cc-card p-6">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-campus" aria-hidden="true" />
                    <h2 className="text-base font-bold text-navy">
                      Claim This Found Item
                    </h2>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600">
                    Provide specific details only the owner would know (e.g.,
                    lock-screen photo, engraving, contents inside). Your
                    evidence is kept private and reviewed by campus admins.
                  </p>

                  {claimError && (
                    <AlertBanner
                      variant="error"
                      message={claimError}
                      className="mt-3"
                    />
                  )}

                  <form
                    onSubmit={(e) => void handleClaimSubmit(e)}
                    className="mt-4 space-y-3.5"
                  >
                    <div>
                      <label htmlFor="ownershipEvidence" className="cc-label">
                        Proof of Ownership <span className="text-red-600">*</span>
                      </label>
                      <textarea
                        id="ownershipEvidence"
                        rows={4}
                        value={ownershipEvidence}
                        onChange={(e) => setOwnershipEvidence(e.target.value)}
                        placeholder="Describe unique marks, contents, serial numbers, or accessories..."
                        className="cc-input"
                        required
                      />
                    </div>

                    <div>
                      <label htmlFor="contactNote" className="cc-label">
                        Contact / Pickup Note (Optional)
                      </label>
                      <input
                        id="contactNote"
                        type="text"
                        value={contactNote}
                        onChange={(e) => setContactNote(e.target.value)}
                        placeholder="e.g., Available after 2 PM near Main Gate"
                        className="cc-input"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submittingClaim}
                      className="cc-btn-green w-full"
                    >
                      {submittingClaim
                        ? 'Submitting Claim...'
                        : 'Submit Ownership Claim'}
                    </button>
                  </form>
                </div>
              )}

              {claimSuccess && (
                <div className="text-center">
                  <Link
                    to="/my-claims"
                    className="text-sm font-semibold text-campus hover:underline"
                  >
                    Track your claim status in My Claims &rarr;
                  </Link>
                </div>
              )}

              {eligibleFoundForGuest && (
                <div className="cc-card p-6">
                  <h2 className="text-base font-bold text-navy">
                    Is this yours?
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600">
                    Sign in with your campus account to submit a private
                    ownership claim for verification.
                  </p>
                  <Link
                    to="/login"
                    state={{ from: location }}
                    className="cc-btn-primary mt-4 w-full"
                  >
                    Sign In to Claim Item
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
