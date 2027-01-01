import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { AlertBanner } from '../components/AlertBanner';
import { EmptyState } from '../components/EmptyState';
import { ItemCard } from '../components/ItemCard';
import { ItemCardSkeleton } from '../components/ItemCardSkeleton';
import { Pagination } from '../components/Pagination';
import { itemService } from '../services/itemService';
import type {
  CategoryDto,
  ItemStatus,
  ItemSummaryDto,
  LocationDto,
  PagedResponse,
  ReportType,
} from '../types/api';

const PAGE_SIZE = 12;

const STATUS_OPTIONS: { value: ItemStatus; label: string }[] = [
  { value: 'OPEN', label: 'Open' },
  { value: 'CLAIM_PENDING', label: 'Claim Pending' },
  { value: 'APPROVED_FOR_HANDOVER', label: 'Approved for Handover' },
  { value: 'RECOVERED', label: 'Recovered' },
  { value: 'WITHDRAWN', label: 'Withdrawn' },
];

export function BrowseItemsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [locations, setLocations] = useState<LocationDto[]>([]);
  const [results, setResults] = useState<PagedResponse<ItemSummaryDto> | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const qParam = searchParams.get('q') ?? '';
  const typeParam = (searchParams.get('type') as ReportType | '') ?? '';
  const categoryIdParam = searchParams.get('categoryId') ?? '';
  const locationIdParam = searchParams.get('locationId') ?? '';
  const statusParam = (searchParams.get('status') as ItemStatus | '') ?? '';
  const fromDateParam = searchParams.get('fromDate') ?? '';
  const toDateParam = searchParams.get('toDate') ?? '';
  const sortParam =
    searchParams.get('sort') === 'oldest' ? 'oldest' : 'newest';
  const pageParam = Math.max(0, Number(searchParams.get('page') ?? '0') || 0);

  const [searchInput, setSearchInput] = useState(qParam);

  useEffect(() => {
    setSearchInput(qParam);
  }, [qParam]);

  useEffect(() => {
    let active = true;
    Promise.all([itemService.getCategories(), itemService.getLocations()])
      .then(([cats, locs]) => {
        if (!active) return;
        setCategories(cats);
        setLocations(locs);
      })
      .catch(() => {
        // Non-blocking: filters still work if reference lists fail
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function fetchItems() {
      setLoading(true);
      setError(null);
      try {
        const data = await itemService.listItems({
          q: qParam || undefined,
          type: typeParam || undefined,
          categoryId: categoryIdParam ? Number(categoryIdParam) : undefined,
          locationId: locationIdParam ? Number(locationIdParam) : undefined,
          status: statusParam || undefined,
          fromDate: fromDateParam || undefined,
          toDate: toDateParam || undefined,
          sort: sortParam,
          page: pageParam,
          size: PAGE_SIZE,
        });
        if (active) {
          setResults(data);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Failed to load items. Please try again.',
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchItems();
    return () => {
      active = false;
    };
  }, [
    qParam,
    typeParam,
    categoryIdParam,
    locationIdParam,
    statusParam,
    fromDateParam,
    toDateParam,
    sortParam,
    pageParam,
  ]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (qParam) count += 1;
    if (typeParam) count += 1;
    if (categoryIdParam) count += 1;
    if (locationIdParam) count += 1;
    if (statusParam) count += 1;
    if (fromDateParam) count += 1;
    if (toDateParam) count += 1;
    if (sortParam !== 'newest') count += 1;
    return count;
  }, [
    qParam,
    typeParam,
    categoryIdParam,
    locationIdParam,
    statusParam,
    fromDateParam,
    toDateParam,
    sortParam,
  ]);

  function updateParams(
    updates: Record<string, string | null>,
    resetPage = true,
  ) {
    const next = new URLSearchParams(searchParams);
    for (const [key, val] of Object.entries(updates)) {
      if (val === null || val === '') {
        next.delete(key);
      } else {
        next.set(key, val);
      }
    }
    if (resetPage) {
      next.delete('page');
    }
    setSearchParams(next);
  }

  function handleSearchSubmit(e: FormEvent) {
    e.preventDefault();
    updateParams({ q: searchInput.trim() || null });
  }

  function handleClearAll() {
    setSearchInput('');
    setSearchParams(new URLSearchParams());
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
            Browse Lost &amp; Found Items
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Search across reported campus belongings and filter by location,
            category, status, or date.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to="/report/lost" className="cc-btn-secondary">
            Report Lost
          </Link>
          <Link to="/report/found" className="cc-btn-green">
            Report Found
          </Link>
        </div>
      </div>

      {/* Search & Filters */}
      <section aria-label="Search and filters" className="cc-card mb-6 p-4 sm:p-5">
        <div
          role="group"
          aria-label="Quick item filters"
          className="mb-3.5 flex flex-wrap items-center gap-2"
        >
          {[
            {
              label: 'All items',
              active: !typeParam && !statusParam,
              activeClasses: 'border-navy bg-navy text-white shadow-sm',
              idleClasses: 'border-[#E4E2D9] bg-ivory text-navy hover:border-[#C9C7BD]',
              onClick: () => updateParams({ type: null, status: null }),
            },
            {
              label: 'Found on campus',
              active: typeParam === 'FOUND' && !statusParam,
              activeClasses: 'border-campus bg-campus text-white shadow-sm',
              idleClasses: 'border-[#E4E2D9] bg-ivory text-navy hover:border-campus/50',
              onClick: () => updateParams({ type: 'FOUND', status: null }),
            },
            {
              label: 'Lost items',
              active: typeParam === 'LOST' && !statusParam,
              activeClasses: 'border-amberaccent-500 bg-amberaccent text-navy shadow-sm',
              idleClasses: 'border-[#E4E2D9] bg-ivory text-navy hover:border-amberaccent',
              onClick: () => updateParams({ type: 'LOST', status: null }),
            },
            {
              label: 'Recovered',
              active: statusParam === 'RECOVERED' && !typeParam,
              activeClasses: 'border-campus bg-campus text-white shadow-sm',
              idleClasses: 'border-[#E4E2D9] bg-ivory text-navy hover:border-campus/50',
              onClick: () => updateParams({ status: 'RECOVERED', type: null }),
            },
          ].map((chip) => (
            <button
              key={chip.label}
              type="button"
              aria-pressed={chip.active}
              onClick={chip.onClick}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-campus focus-visible:ring-offset-2 ${
                chip.active ? chip.activeClasses : chip.idleClasses
              }`}
            >
              {chip.active && (
                <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>{chip.label}</span>
            </button>
          ))}
        </div>

        <form onSubmit={handleSearchSubmit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search item name, colour, or description..."
              aria-label="Search items"
              className="cc-input pl-10"
            />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="cc-btn-primary flex-1 sm:flex-none">
              Search
            </button>
            <button
              type="button"
              onClick={() => setFiltersOpen((prev) => !prev)}
              aria-expanded={filtersOpen}
              className="cc-btn-secondary sm:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
            </button>
          </div>
        </form>

        <div
          className={`mt-4 grid grid-cols-1 gap-3 border-t border-ivory-200 pt-4 sm:grid-cols-2 lg:grid-cols-6 ${
            filtersOpen ? 'grid' : 'hidden sm:grid'
          }`}
        >
          <div>
            <label htmlFor="filter-type" className="mb-1 block text-xs font-semibold text-slate-600">
              Report Type
            </label>
            <select
              id="filter-type"
              value={typeParam}
              onChange={(e) => updateParams({ type: e.target.value || null })}
              className="cc-input py-2 text-sm"
            >
              <option value="">All types</option>
              <option value="LOST">Lost</option>
              <option value="FOUND">Found</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-category" className="mb-1 block text-xs font-semibold text-slate-600">
              Category
            </label>
            <select
              id="filter-category"
              value={categoryIdParam}
              onChange={(e) =>
                updateParams({ categoryId: e.target.value || null })
              }
              className="cc-input py-2 text-sm"
            >
              <option value="">All categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-location" className="mb-1 block text-xs font-semibold text-slate-600">
              Location
            </label>
            <select
              id="filter-location"
              value={locationIdParam}
              onChange={(e) =>
                updateParams({ locationId: e.target.value || null })
              }
              className="cc-input py-2 text-sm"
            >
              <option value="">All locations</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-status" className="mb-1 block text-xs font-semibold text-slate-600">
              Status
            </label>
            <select
              id="filter-status"
              value={statusParam}
              onChange={(e) => updateParams({ status: e.target.value || null })}
              className="cc-input py-2 text-sm"
            >
              <option value="">All statuses</option>
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-fromDate" className="mb-1 block text-xs font-semibold text-slate-600">
              From Date
            </label>
            <input
              id="filter-fromDate"
              type="date"
              value={fromDateParam}
              onChange={(e) =>
                updateParams({ fromDate: e.target.value || null })
              }
              className="cc-input py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="filter-toDate" className="mb-1 block text-xs font-semibold text-slate-600">
              To Date
            </label>
            <input
              id="filter-toDate"
              type="date"
              value={toDateParam}
              onChange={(e) => updateParams({ toDate: e.target.value || null })}
              className="cc-input py-2 text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2 lg:col-span-6">
            <div className="flex items-center gap-2">
              <label htmlFor="filter-sort" className="text-xs font-semibold text-slate-600">
                Sort by:
              </label>
              <select
                id="filter-sort"
                value={sortParam}
                onChange={(e) => updateParams({ sort: e.target.value })}
                className="rounded-lg border border-ivory-300 bg-white px-2.5 py-1.5 text-xs font-medium text-navy focus:border-campus focus:outline-none"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
            </div>

            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-campus hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset all filters ({activeFilterCount})
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Results */}
      {!loading && !error && results && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#55656F]">
          <span className="tabular-nums">
            {results.totalElements}{' '}
            {results.totalElements === 1 ? 'report' : 'reports'} found
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {qParam && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  updateParams({ q: null });
                }}
                className="fl-chip-pop inline-flex items-center gap-1 rounded-full border border-[#C8C4B8] bg-white px-2.5 py-1 text-xs font-bold text-navy hover:border-navy"
              >
                <span>&ldquo;{qParam}&rdquo;</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
            {categoryIdParam && (
              <button
                type="button"
                onClick={() => updateParams({ categoryId: null })}
                className="fl-chip-pop inline-flex items-center gap-1 rounded-full border border-[#C8C4B8] bg-white px-2.5 py-1 text-xs font-bold text-navy hover:border-navy"
              >
                <span>
                  {categories.find((c) => String(c.id) === categoryIdParam)?.name ??
                    'Category'}
                </span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
            {locationIdParam && (
              <button
                type="button"
                onClick={() => updateParams({ locationId: null })}
                className="fl-chip-pop inline-flex items-center gap-1 rounded-full border border-[#C8C4B8] bg-white px-2.5 py-1 text-xs font-bold text-navy hover:border-navy"
              >
                <span>
                  {locations.find((l) => String(l.id) === locationIdParam)?.name ??
                    'Location'}
                </span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
            {(fromDateParam || toDateParam) && (
              <button
                type="button"
                onClick={() => updateParams({ fromDate: null, toDate: null })}
                className="fl-chip-pop inline-flex items-center gap-1 rounded-full border border-[#C8C4B8] bg-white px-2.5 py-1 text-xs font-bold text-navy hover:border-navy"
              >
                <span>
                  {fromDateParam || '…'} &rarr; {toDateParam || '…'}
                </span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}

      {loading && (
        <div
          aria-label="Searching campus items"
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {[0, 1, 2, 3, 4, 5].map((slot) => (
            <ItemCardSkeleton key={slot} />
          ))}
        </div>
      )}

      {!loading && error && (
        <AlertBanner variant="error" title="Search error" message={error} />
      )}

      {!loading && !error && results && results.content.length === 0 && (
        <EmptyState
          title="No matching items found"
          description={
            activeFilterCount > 0
              ? 'Try widening your date range or clearing some filters.'
              : 'There are no items reported yet.'
          }
          action={
            activeFilterCount > 0 ? (
              <button
                type="button"
                onClick={handleClearAll}
                className="cc-btn-secondary"
              >
                Clear Filters
              </button>
            ) : (
              <Link to="/report/lost" className="cc-btn-primary">
                Report a Lost Item
              </Link>
            )
          }
        />
      )}

      {!loading && !error && results && results.content.length > 0 && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {results.content.map((item, idx) => (
              <div
                key={item.id}
                style={{ animationDelay: `${Math.min(idx, 8) * 40}ms` }}
                className="fl-enter"
              >
                <ItemCard item={item} />
              </div>
            ))}
          </div>

          <Pagination
            page={results.page}
            totalPages={results.totalPages}
            totalElements={results.totalElements}
            pageSize={results.size}
            onPageChange={(nextPage) =>
              updateParams({ page: String(nextPage) }, false)
            }
          />
        </div>
      )}
    </div>
  );
}
