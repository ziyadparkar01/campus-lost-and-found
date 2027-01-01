import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  page: number;
  totalPages: number;
  totalElements: number;
  pageSize: number;
  onPageChange: (nextPage: number) => void;
}

export function Pagination({
  page,
  totalPages,
  totalElements,
  pageSize,
  onPageChange,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const start = page * pageSize + 1;
  const end = Math.min((page + 1) * pageSize, totalElements);

  const pages: number[] = [];
  const startPage = Math.max(0, page - 2);
  const endPage = Math.min(totalPages - 1, page + 2);
  for (let p = startPage; p <= endPage; p += 1) {
    pages.push(p);
  }

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-col items-center justify-between gap-3 border-t border-ivory-200 pt-4 sm:flex-row"
    >
      <p className="text-sm text-slate-600">
        Showing <span className="font-semibold text-navy">{start}</span>–
        <span className="font-semibold text-navy">{end}</span> of{' '}
        <span className="font-semibold text-navy">{totalElements}</span> results
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 0}
          className="cc-btn-secondary px-2.5 py-1.5 text-xs"
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Prev</span>
        </button>

        {startPage > 0 && (
          <>
            <button
              type="button"
              onClick={() => onPageChange(0)}
              className="rounded-lg border border-ivory-300 bg-white px-3 py-1.5 text-xs font-medium text-navy hover:bg-ivory-100"
            >
              1
            </button>
            {startPage > 1 && (
              <span className="px-1 text-xs text-slate-400">…</span>
            )}
          </>
        )}

        {pages.map((p) => {
          const active = p === page;
          return (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              aria-current={active ? 'page' : undefined}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-navy text-ivory-50'
                  : 'border border-ivory-300 bg-white text-navy hover:bg-ivory-100'
              }`}
            >
              {p + 1}
            </button>
          );
        })}

        {endPage < totalPages - 1 && (
          <>
            {endPage < totalPages - 2 && (
              <span className="px-1 text-xs text-slate-400">…</span>
            )}
            <button
              type="button"
              onClick={() => onPageChange(totalPages - 1)}
              className="rounded-lg border border-ivory-300 bg-white px-3 py-1.5 text-xs font-medium text-navy hover:bg-ivory-100"
            >
              {totalPages}
            </button>
          </>
        )}

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages - 1}
          className="cc-btn-secondary px-2.5 py-1.5 text-xs"
          aria-label="Next page"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
