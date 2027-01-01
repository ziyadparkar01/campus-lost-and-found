import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, ExternalLink, PlusCircle, XCircle } from 'lucide-react';
import { AlertBanner } from '../components/AlertBanner';
import { EmptyState } from '../components/EmptyState';
import { ItemForm } from '../components/ItemForm';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Pagination } from '../components/Pagination';
import { StatusBadge } from '../components/StatusBadge';
import { ApiClientError, resolveApiUrl } from '../services/apiClient';
import { itemService } from '../services/itemService';
import type {
  CategoryDto,
  ItemDetailDto,
  ItemSummaryDto,
  ItemUpsertRequest,
  LocationDto,
  PagedResponse,
} from '../types/api';
import { formatDate } from '../utils/formatters';

export function MyReportsPage() {
  const [page, setPage] = useState(0);
  const [data, setData] = useState<PagedResponse<ItemSummaryDto> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [banner, setBanner] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);

  const [withdrawTargetId, setWithdrawTargetId] = useState<number | null>(null);
  const [withdrawing, setWithdrawing] = useState(false);

  // Edit modal state
  const [editingItem, setEditingItem] = useState<ItemDetailDto | null>(null);
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [locations, setLocations] = useState<LocationDto[]>([]);
  const [loadingEdit, setLoadingEdit] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [editFieldErrors, setEditFieldErrors] = useState<Record<string, string>>({});

  const loadReports = useCallback(async (targetPage: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await itemService.getMyItems(targetPage, 20);
      setData(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load your reports.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReports(page);
  }, [loadReports, page]);

  async function openEdit(itemId: number) {
    setLoadingEdit(true);
    setEditError(null);
    setEditFieldErrors({});
    try {
      const [detail, cats, locs] = await Promise.all([
        itemService.getItemById(itemId),
        categories.length
          ? Promise.resolve(categories)
          : itemService.getCategories(),
        locations.length
          ? Promise.resolve(locations)
          : itemService.getLocations(),
      ]);
      setCategories(cats);
      setLocations(locs);
      setEditingItem(detail);
    } catch (err) {
      setBanner({
        variant: 'error',
        message:
          err instanceof Error ? err.message : 'Could not load item for editing.',
      });
    } finally {
      setLoadingEdit(false);
    }
  }

  async function handleEditSubmit(
    payload: ItemUpsertRequest,
    imageFile: File | null,
  ) {
    if (!editingItem) return;
    setSavingEdit(true);
    setEditError(null);
    setEditFieldErrors({});
    try {
      await itemService.updateItem(editingItem.id, payload, imageFile);
      setEditingItem(null);
      setBanner({
        variant: 'success',
        message: 'Report updated successfully.',
      });
      await loadReports(page);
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

  async function handleWithdraw(itemId: number) {
    setWithdrawing(true);
    setBanner(null);
    try {
      await itemService.withdrawItem(itemId);
      setWithdrawTargetId(null);
      setBanner({
        variant: 'success',
        message: 'Report withdrawn successfully.',
      });
      await loadReports(page);
    } catch (err) {
      setBanner({
        variant: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to withdraw report.',
      });
    } finally {
      setWithdrawing(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
            My Reports
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage the lost and found item reports you have submitted.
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
        </div>
      </div>

      {banner && (
        <AlertBanner
          variant={banner.variant}
          message={banner.message}
          onDismiss={() => setBanner(null)}
          className="mb-5"
        />
      )}

      {loadingEdit && <LoadingSpinner label="Opening editor..." />}

      {editingItem && (
        <div className="cc-card mb-6 p-6 sm:p-8">
          <div className="mb-5 flex items-center justify-between border-b border-ivory-200 pb-4">
            <div className="flex items-center gap-2.5">
              <h2 className="text-lg font-bold text-navy">
                Editing: {editingItem.itemName}
              </h2>
              <StatusBadge value={editingItem.reportType} />
            </div>
            <button
              type="button"
              onClick={() => setEditingItem(null)}
              className="text-xs font-semibold text-slate-500 hover:text-navy"
            >
              Close
            </button>
          </div>
          <ItemForm
            mode={editingItem.reportType}
            isEdit
            categories={categories}
            locations={locations}
            initialValues={{
              itemName: editingItem.itemName,
              categoryId: editingItem.category.id,
              colour: editingItem.colour,
              locationId: editingItem.location.id,
              incidentAt: editingItem.incidentAt,
              description: editingItem.description,
              privateIdentifyingDetails: editingItem.privateIdentifyingDetails,
              existingImageUrl: editingItem.imageUrl,
            }}
            submitLabel="Save Changes"
            submitting={savingEdit}
            serverError={editError}
            fieldErrors={editFieldErrors}
            onSubmit={handleEditSubmit}
            onCancel={() => setEditingItem(null)}
          />
        </div>
      )}

      {loading && <LoadingSpinner label="Loading your reports..." />}

      {!loading && error && (
        <AlertBanner variant="error" title="Error" message={error} />
      )}

      {!loading && !error && data && data.content.length === 0 && (
        <EmptyState
          title="No reports yet"
          description="You haven't submitted any lost or found reports yet."
          action={
            <Link to="/report/lost" className="cc-btn-primary">
              Report an Item
            </Link>
          }
        />
      )}

      {!loading && !error && data && data.content.length > 0 && (
        <div className="space-y-4">
          {data.content.map((item) => {
            const canModify =
              item.status !== 'RECOVERED' && item.status !== 'WITHDRAWN';
            const isConfirmingWithdraw = withdrawTargetId === item.id;

            return (
              <article key={item.id} className="cc-card p-4 sm:p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-4 min-w-0">
                    {item.imageUrl ? (
                      <img
                        src={resolveApiUrl(item.imageUrl)}
                        alt={item.itemName}
                        className="h-16 w-20 shrink-0 rounded-lg border border-ivory-200 object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-lg border border-ivory-200 bg-ivory-100 text-xs font-medium text-slate-500">
                        No photo
                      </div>
                    )}

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <StatusBadge value={item.reportType} />
                        <StatusBadge value={item.status} />
                      </div>
                      <h2 className="mt-1.5 truncate text-base font-bold text-navy">
                        {item.itemName}
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {item.category?.name} &bull; {item.location?.name} &bull;{' '}
                        {formatDate(item.incidentAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Link
                      to={`/items/${item.id}`}
                      className="cc-btn-secondary py-2 text-xs"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      View
                    </Link>

                    {canModify && (
                      <>
                        <button
                          type="button"
                          onClick={() => void openEdit(item.id)}
                          className="cc-btn-secondary py-2 text-xs"
                        >
                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                          Edit
                        </button>
                        {!isConfirmingWithdraw && (
                          <button
                            type="button"
                            onClick={() => setWithdrawTargetId(item.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
                          >
                            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            Withdraw
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {isConfirmingWithdraw && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
                    <p className="text-xs font-medium text-red-900">
                      Confirm withdrawing &ldquo;{item.itemName}&rdquo;?
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => void handleWithdraw(item.id)}
                        disabled={withdrawing}
                        className="rounded-lg bg-red-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-800 disabled:opacity-50"
                      >
                        {withdrawing ? 'Withdrawing...' : 'Confirm'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setWithdrawTargetId(null)}
                        disabled={withdrawing}
                        className="cc-btn-secondary py-1.5 text-xs"
                      >
                        Cancel
                      </button>
                    </div>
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
            onPageChange={(next) => setPage(next)}
          />
        </div>
      )}
    </div>
  );
}
