import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { AlertBanner } from '../components/AlertBanner';
import { EmptyState } from '../components/EmptyState';
import { ItemCard } from '../components/ItemCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { itemService } from '../services/itemService';
import type { ItemSummaryDto } from '../types/api';

const STEPS = [
  {
    step: '01',
    title: 'Report Lost or Found',
    description:
      'Submit a clear description, campus location, and optional private identifying details that only you and campus staff can see.',
    icon: ClipboardList,
  },
  {
    step: '02',
    title: 'Verify Ownership Privately',
    description:
      'If you spot your found item, submit ownership evidence. Campus administrators review claims securely without exposing private clues.',
    icon: ShieldCheck,
  },
  {
    step: '03',
    title: 'Safe Campus Handover',
    description:
      'Once approved, pick up your item at the designated campus desk with confirmed handover tracking for accountability.',
    icon: CheckCircle2,
  },
];

export function LandingPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [recentItems, setRecentItems] = useState<ItemSummaryDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    async function loadRecent() {
      setLoading(true);
      setError(null);
      try {
        const res = await itemService.listItems({
          page: 0,
          size: 6,
          sort: 'newest',
        });
        if (active) {
          setRecentItems(Array.isArray(res?.content) ? res.content : []);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load recent items right now.',
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadRecent();
    return () => {
      active = false;
    };
  }, []);

  function handleSearchSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/items?q=${encodeURIComponent(trimmed)}` : '/items');
  }

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-ivory-300 bg-navy text-ivory-50">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center rounded-full border border-amberaccent/40 bg-navy-800 px-3 py-1 text-xs font-semibold tracking-wide text-amberaccent">
              Official Campus Lost &amp; Found Portal
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-ivory-50 sm:text-5xl">
              Lost something? Let&apos;s bring it home.
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base text-ivory-200 sm:text-lg">
              Search items reported across campus buildings, submit lost or
              found reports in minutes, and verify ownership safely through
              campus staff.
            </p>

            <form
              onSubmit={handleSearchSubmit}
              role="search"
              aria-label="Search lost and found items"
              className="mx-auto mt-8 flex max-w-xl flex-col gap-2.5 sm:flex-row"
            >
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by item name, colour, or description..."
                  aria-label="Search items"
                  className="w-full rounded-xl border border-navy-700 bg-white py-3 pl-11 pr-4 text-sm text-navy placeholder:text-slate-400 focus:border-amberaccent focus:outline-none focus:ring-2 focus:ring-amberaccent/40"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-amberaccent px-6 py-3 text-sm font-bold text-navy transition-colors hover:bg-amberaccent-500"
              >
                Search Items
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>

            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                to="/report/lost"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-ivory-200/30 bg-navy-800 px-5 py-3 text-sm font-semibold text-ivory-50 transition-colors hover:bg-navy-700 sm:w-auto"
              >
                Report a Lost Item
              </Link>
              <Link
                to="/report/found"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-campus px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-campus-700 sm:w-auto"
              >
                Report a Found Item
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Recently Reported Items */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-navy">
              Recently Reported Items
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Latest lost and found reports across campus locations.
            </p>
          </div>
          <Link
            to="/items"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-campus hover:text-campus-800 hover:underline"
          >
            Browse all items
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {loading && <LoadingSpinner label="Loading recent campus reports..." />}

        {!loading && error && (
          <AlertBanner
            variant="warning"
            title="Could not load recent reports"
            message={error}
          />
        )}

        {!loading && !error && recentItems.length === 0 && (
          <EmptyState
            title="No reports posted yet"
            description="Be the first to report a lost or found item on campus."
            action={
              <Link to="/report/found" className="cc-btn-green">
                Report an Item
              </Link>
            }
          />
        )}

        {!loading && !error && recentItems.length > 0 && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {recentItems.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>

      {/* How It Works */}
      <section className="border-t border-ivory-300 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold tracking-tight text-navy">
              How CampusConnect Works
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Built for privacy and verified campus handovers in three simple
              steps.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-xl border border-ivory-300 bg-ivory-50 p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-navy text-amberaccent">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-bold tracking-widest text-campus">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-navy">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
