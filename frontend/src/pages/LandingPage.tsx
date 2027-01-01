import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Compass,
  Glasses,
  Headphones,
  KeyRound,
  Lock,
  MapPin,
  PlusCircle,
  Search,
  ShieldCheck,
  Umbrella,
  Wallet,
} from 'lucide-react';
import { AlertBanner } from '../components/AlertBanner';
import { BrandMark } from '../components/BrandMark';
import { EmptyState } from '../components/EmptyState';
import { ItemCardSkeleton } from '../components/ItemCardSkeleton';
import { StatusBadge } from '../components/StatusBadge';
import { useReveal } from '../hooks/useReveal';
import { resolveApiUrl } from '../services/apiClient';
import { itemService } from '../services/itemService';
import type { ItemSummaryDto } from '../types/api';
import { formatDate } from '../utils/formatters';

function BottleSvg({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M10 2h4v4l2 3v12H8V9l2-3zM8 14h8" />
    </svg>
  );
}

const QUICK_CATEGORIES = [
  { label: 'Bottle', query: 'bottle', icon: BottleSvg },
  { label: 'Keys', query: 'keys', icon: KeyRound },
  { label: 'Calculator', query: 'calculator', icon: Calculator },
  { label: 'Headphones', query: 'earbuds', icon: Headphones },
  { label: 'Umbrella', query: 'umbrella', icon: Umbrella },
  { label: 'Glasses', query: 'glasses', icon: Glasses },
  { label: 'Notebook', query: 'notebook', icon: BookOpen },
  { label: 'Wallet', query: 'wallet', icon: Wallet },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Search or report',
    description:
      'Look through what has been handed in, or say what you lost, where and when.',
  },
  {
    step: '02',
    title: "Prove it's yours",
    description:
      'Describe a private detail that never appears on the public listing.',
  },
  {
    step: '03',
    title: 'Pick it up',
    description:
      'Once your claim is approved, collect it from the agreed place.',
  },
];

export function LandingPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [claimSearch, setClaimSearch] = useState('');
  const [recentItems, setRecentItems] = useState<ItemSummaryDto[]>([]);
  const [totalReports, setTotalReports] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const itemsReveal = useReveal<HTMLElement>();
  const howReveal = useReveal<HTMLElement>();
  const trustReveal = useReveal<HTMLElement>();

  useEffect(() => {
    let active = true;
    async function loadRecent() {
      setLoading(true);
      setError(null);
      try {
        const res = await itemService.listItems({
          page: 0,
          size: 4,
          sort: 'newest',
        });
        if (active) {
          setRecentItems(Array.isArray(res?.content) ? res.content : []);
          if (typeof res?.totalElements === 'number') {
            setTotalReports(res.totalElements);
          }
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

  function handleClaimSearchSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = claimSearch.trim();
    navigate(
      trimmed
        ? `/items?type=FOUND&q=${encodeURIComponent(trimmed)}`
        : '/items?type=FOUND',
    );
  }

  const spotlightItem = recentItems[0] ?? null;

  return (
    <div>
      {/* Centered Editorial Command Hero */}
      <header className="mx-auto max-w-[1180px] px-4 pb-16 pt-8 sm:px-6 lg:pb-24 lg:pt-12">
        <div className="mx-auto max-w-3xl text-center">
          <div
            className="fl-enter inline-flex items-center gap-2.5 rounded-full border border-[#E2DFD5] bg-white px-4 py-1.5 text-xs font-bold tracking-wide text-navy shadow-sm"
            style={{ animationDelay: '0ms' }}
          >
            <span className="relative flex h-2.5 w-2.5 text-campus" aria-hidden="true">
              <span className="fl-pulse-ring absolute inset-0 rounded-full text-campus" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-campus" />
            </span>
            <span>
              {totalReports !== null
                ? `${totalReports} ${totalReports === 1 ? 'report' : 'reports'} in the FindLoop registry`
                : 'FindLoop Campus Lost & Found'}
            </span>
          </div>

          <h1
            className="fl-enter mt-5 text-[clamp(40px,6.2vw,74px)] font-extrabold leading-[1.03] tracking-[-0.045em] text-navy"
            style={{ animationDelay: '60ms' }}
          >
            Lost on campus?{' '}
            <span className="text-campus">Let&apos;s loop it home.</span>
          </h1>

          <p
            className="fl-enter mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#55656F] sm:text-lg"
            style={{ animationDelay: '120ms' }}
          >
            Search reported belongings across campus, post a lost or found
            report in seconds, and verify ownership privately.
          </p>

          {/* Elevated Command Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            role="search"
            aria-label="Search found items"
            style={{ animationDelay: '180ms' }}
            className="fl-enter mx-auto mt-8 flex max-w-2xl flex-col gap-2 rounded-[20px] border border-[#DEDCD3] bg-white p-2 shadow-[0_20px_48px_rgba(20,43,59,0.1)] transition-all focus-within:border-campus focus-within:ring-2 focus-within:ring-campus/20 sm:flex-row"
          >
            <div className="flex min-w-0 flex-1 items-center gap-2.5 px-3">
              <Search className="h-4 w-4 shrink-0 text-[#76828A]" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by item, colour, or campus location..."
                aria-label="Search items"
                className="min-w-0 flex-1 border-0 bg-transparent py-2.5 text-base text-navy placeholder:text-[#76828A] focus:outline-none focus:ring-0"
              />
            </div>
            <button
              type="submit"
              className="cc-btn-primary min-h-[48px] shrink-0 rounded-[14px] px-7 text-[15px]"
            >
              Search items
            </button>
          </form>

          {/* Primary Report Actions */}
          <div
            className="fl-enter mt-5 flex flex-wrap items-center justify-center gap-3"
            style={{ animationDelay: '220ms' }}
          >
            <Link
              to="/report/lost"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border-[1.5px] border-amberaccent bg-amberaccent px-6 text-sm font-bold text-navy transition-all duration-150 hover:-translate-y-0.5 hover:bg-amberaccent-500/90 hover:shadow-[0_10px_22px_rgba(232,184,109,0.35)] active:translate-y-0 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              Report a lost item
            </Link>
            <Link
              to="/report/found"
              className="cc-btn-green min-h-[46px] rounded-full px-6 text-sm"
            >
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              I found something
            </Link>
          </div>

          {/* Horizontal Category Pill Rail */}
          <nav
            aria-label="Quick category shortcuts"
            style={{ animationDelay: '260ms' }}
            className="fl-enter mt-7 flex flex-wrap items-center justify-center gap-2"
          >
            {QUICK_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.label}
                  to={`/items?q=${encodeURIComponent(cat.query)}`}
                  className="group inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#E2DFD5] bg-white px-3.5 py-1.5 text-xs font-bold text-navy shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-campus hover:bg-campus-50 hover:text-campus motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                  <Icon
                    className="h-3.5 w-3.5 text-campus transition-transform duration-150 group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    aria-hidden="true"
                  />
                  <span>{cat.label}</span>
                </Link>
              );
            })}
            <Link
              to="/items"
              className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-navy/20 bg-ivory-200/80 px-3.5 py-1.5 text-xs font-extrabold text-navy transition-colors hover:border-navy hover:bg-navy hover:text-white"
            >
              <span>All categories</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </nav>
        </div>

        {/* Asymmetric 3-Panel Kinetic Bento Stage */}
        <div
          style={{ animationDelay: '300ms' }}
          className="fl-enter mt-12 grid grid-cols-1 gap-5 lg:grid-cols-12"
        >
          {/* Left Panel: Animated Return-Loop Visual */}
          <div className="fl-dot-grid relative flex flex-col justify-between overflow-hidden rounded-[26px] bg-navy p-7 text-white shadow-[0_24px_50px_rgba(20,43,59,0.22)] lg:col-span-5">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-ivory-50">
                <BrandMark className="h-4 w-4" />
                <span>The Return Loop</span>
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-amberaccent">
                Privacy First
              </span>
            </div>

            {/* Orbital Loop Emblem */}
            <div className="relative mx-auto my-7 flex h-44 w-44 items-center justify-center">
              <svg
                aria-hidden="true"
                viewBox="0 0 200 200"
                className="absolute inset-0 h-full w-full"
              >
                <circle
                  cx="100"
                  cy="100"
                  r="86"
                  fill="none"
                  stroke="#E8B86D"
                  strokeWidth="1.75"
                  strokeOpacity="0.55"
                  className="fl-orbit-path"
                />
                <circle
                  cx="100"
                  cy="100"
                  r="60"
                  fill="none"
                  stroke="#477C65"
                  strokeWidth="1.5"
                  strokeOpacity="0.65"
                  className="fl-orbit-path"
                />
              </svg>
              <div className="fl-float relative flex h-24 w-24 flex-col items-center justify-center rounded-3xl border border-white/15 bg-navy-600/95 shadow-xl">
                <BrandMark className="h-11 w-11" />
                <span className="mt-1 text-[10px] font-extrabold uppercase tracking-widest text-amberaccent">
                  FindLoop
                </span>
              </div>
              <span className="absolute -top-1 rounded-full border border-white/15 bg-navy-600 px-2.5 py-0.5 text-[11px] font-bold text-ivory-100 shadow">
                1. Report
              </span>
              <span className="absolute -bottom-1 rounded-full border border-campus/40 bg-campus px-2.5 py-0.5 text-[11px] font-bold text-white shadow">
                3. Return
              </span>
              <span className="absolute -right-2 top-1/2 -translate-y-1/2 rounded-full border border-amberaccent/40 bg-amberaccent px-2.5 py-0.5 text-[11px] font-extrabold text-navy shadow">
                2. Verify
              </span>
            </div>

            <p className="text-sm leading-relaxed text-[#C3D3DC]">
              Private identifying details are restricted to the item reporter
              and administrators reviewing submitted claims.
            </p>
          </div>

          {/* Center Panel: Live Latest Report Spotlight */}
          <div className="cc-card flex flex-col justify-between p-6 lg:col-span-4">
            <div className="flex items-center justify-between border-b border-[#E2DFD5] pb-3.5">
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-campus" aria-hidden="true" />
                <span className="text-xs font-extrabold uppercase tracking-wider text-navy">
                  Latest Campus Report
                </span>
              </div>
              {spotlightItem && <StatusBadge value={spotlightItem.reportType} />}
            </div>

            {loading ? (
              <div className="my-auto py-4">
                <ItemCardSkeleton compact />
              </div>
            ) : spotlightItem ? (
              <div className="my-4 flex flex-1 flex-col">
                {spotlightItem.imageUrl ? (
                  <div className="mb-4 aspect-[16/10] overflow-hidden rounded-2xl border border-[#E2DFD5] bg-ivory">
                    <img
                      src={resolveApiUrl(spotlightItem.imageUrl)}
                      alt={spotlightItem.itemName}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="mb-4 flex items-center justify-between rounded-2xl border border-[#E2DFD5] bg-ivory p-4">
                    <span className="text-xs font-bold text-[#55656F]">
                      Category: {spotlightItem.category?.name}
                    </span>
                    <StatusBadge value={spotlightItem.status} />
                  </div>
                )}

                <h2 className="line-clamp-1 text-xl font-extrabold text-navy">
                  {spotlightItem.itemName}
                </h2>
                <p className="mt-1.5 line-clamp-2 text-sm text-[#55656F]">
                  {spotlightItem.description}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-[#55656F]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-campus" aria-hidden="true" />
                    {spotlightItem.location?.name}
                  </span>
                  <span className="tabular-nums">
                    {formatDate(spotlightItem.incidentAt)}
                  </span>
                </div>
              </div>
            ) : (
              <div className="my-auto py-6 text-center text-sm text-[#55656F]">
                Browse campus lost &amp; found listings to view recent items.
              </div>
            )}

            <Link
              to={spotlightItem ? `/items/${spotlightItem.id}` : '/items'}
              className="cc-btn-primary w-full justify-between"
            >
              <span>
                {spotlightItem ? 'Inspect latest report' : 'Browse all reports'}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Right Stacked Action Cards */}
          <div className="flex flex-col gap-5 lg:col-span-3">
            <Link
              to="/report/lost"
              className="fl-card-interactive group flex flex-1 flex-col justify-between border-amberaccent/60 bg-amberaccent-50/70 p-6"
            >
              <div>
                <span className="inline-flex rounded-full bg-amberaccent px-2.5 py-0.5 text-[11px] font-extrabold text-navy">
                  Lost Something?
                </span>
                <h2 className="mt-3 text-lg font-extrabold text-navy">
                  Alert the campus
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#55656F]">
                  Log where and when you misplaced an item so finders can spot a
                  match.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-extrabold text-navy">
                File lost report
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:transform-none"
                  aria-hidden="true"
                />
              </span>
            </Link>

            <Link
              to="/report/found"
              className="fl-card-interactive group flex flex-1 flex-col justify-between border-campus/30 bg-campus-50/70 p-6"
            >
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-campus px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  Found Something?
                </span>
                <h2 className="mt-3 text-lg font-extrabold text-navy">
                  Help return it safely
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#55656F]">
                  Upload an optional photo and add private details visible only
                  to you and administrators.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-extrabold text-campus">
                Post found item
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:transform-none"
                  aria-hidden="true"
                />
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* Recently Reported Items */}
      <section
        id="items"
        ref={itemsReveal.ref}
        data-revealed={itemsReveal.revealed}
        className="fl-reveal mx-auto max-w-[1180px] px-4 pb-20 sm:px-6 lg:pb-24"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-campus">
              Campus Feed
            </span>
            <h2 className="mt-1 text-3xl font-extrabold leading-[1.15] tracking-[-0.03em] text-navy sm:text-[38px]">
              Recently handed in
            </h2>
            <p className="mt-1.5 text-base text-[#55656F]">
              Recent reports across campus locations.
            </p>
          </div>
          <Link
            to="/items"
            className="cc-btn-secondary min-h-[42px] px-4 py-2 text-xs"
          >
            <span>Browse all items</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-7">
          {loading && (
            <div
              aria-label="Loading recent campus reports"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              {[0, 1, 2, 3].map((slot) => (
                <ItemCardSkeleton key={slot} compact />
              ))}
            </div>
          )}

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
                  Report an item
                </Link>
              }
            />
          )}

          {!loading && !error && recentItems.length > 0 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {recentItems.map((item, idx) => {
                const isFound = item.reportType === 'FOUND';
                return (
                  <article
                    key={item.id}
                    style={{ animationDelay: `${idx * 65}ms` }}
                    className="fl-enter fl-card-interactive group flex flex-col gap-2.5 p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex rounded-full px-3 py-0.5 text-xs font-extrabold ${
                          isFound
                            ? 'bg-campus-50 text-campus'
                            : 'bg-amberaccent-100 text-amberaccent-700'
                        }`}
                      >
                        {isFound ? 'Found' : 'Lost'}
                      </span>
                      <span className="tabular-nums text-xs font-semibold text-[#55656F]">
                        {formatDate(item.incidentAt)}
                      </span>
                    </div>

                    {item.imageUrl && (
                      <div className="mt-1 aspect-[16/10] overflow-hidden rounded-xl border border-[#E2DFD5] bg-ivory">
                        <img
                          src={resolveApiUrl(item.imageUrl)}
                          alt={item.itemName}
                          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                          loading="lazy"
                        />
                      </div>
                    )}

                    <h3 className="mt-1 line-clamp-1 text-lg font-extrabold text-navy transition-colors group-hover:text-campus">
                      {item.itemName}
                    </h3>
                    <p className="mb-2 line-clamp-1 text-sm font-medium text-[#55656F]">
                      {item.location?.name}
                    </p>

                    <Link
                      to={`/items/${item.id}`}
                      className="mt-auto inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-[12px] border-[1.5px] border-[#C8C4B8] bg-ivory-50 px-4 text-sm font-bold text-navy transition-all duration-150 hover:border-navy hover:bg-navy hover:text-white"
                    >
                      <span>{isFound ? 'This is mine' : 'View details'}</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                        aria-hidden="true"
                      />
                    </Link>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* How the Loop Works */}
      <section
        id="how"
        ref={howReveal.ref}
        data-revealed={howReveal.revealed}
        className="fl-reveal mx-auto max-w-[1180px] px-4 pb-20 sm:px-6 lg:pb-24"
      >
        <div className="mb-9 max-w-2xl">
          <span className="text-xs font-extrabold uppercase tracking-widest text-campus">
            Simple Three-Step Return
          </span>
          <h2 className="mt-1 text-3xl font-extrabold leading-[1.15] tracking-[-0.03em] text-navy sm:text-[38px]">
            How it finds its way back
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {HOW_IT_WORKS.map((item) => (
            <div
              key={item.step}
              className="fl-card-interactive group relative overflow-hidden p-6"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-campus-50 text-lg font-extrabold text-campus transition-colors group-hover:bg-campus group-hover:text-white">
                  {item.step}
                </span>
                <div
                  aria-hidden="true"
                  className="ml-4 h-[2px] flex-1 bg-[#E2DFD5] transition-colors group-hover:bg-campus/40"
                />
              </div>
              <h3 className="mt-5 text-xl font-extrabold text-navy">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#55656F] sm:text-base">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Privacy & Verification Highlight */}
      <section
        ref={trustReveal.ref}
        data-revealed={trustReveal.revealed}
        className="fl-reveal mx-auto max-w-[1180px] px-4 sm:px-6"
      >
        <div className="fl-dot-grid relative flex flex-wrap items-center gap-10 overflow-hidden rounded-[28px] bg-navy p-[clamp(28px,5vw,60px)] text-white shadow-[0_24px_54px_rgba(20,43,59,0.22)] lg:gap-12">
          <div className="relative min-w-0 flex-[1_1_360px]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-amberaccent">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Privacy-First Verification
            </span>
            <h2 className="mt-4 text-3xl font-extrabold leading-[1.15] tracking-[-0.03em] sm:text-[38px]">
              Only the owner should walk away with it
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#C3D3DC]">
              Public listings show enough to recognise an item and no more. An
              admin checks each claim against the private detail before
              approving it.
            </p>
          </div>

          <form
            onSubmit={handleClaimSearchSubmit}
            className="relative w-full flex-[1_1_320px] rounded-[22px] bg-white p-6 text-navy shadow-xl"
          >
            <label htmlFor="landing-claim-search" className="text-base font-extrabold">
              Spot your found item to claim it
            </label>
            <p className="mt-1 text-xs text-[#55656F]">
              Filter directly to found campus items ready for ownership claims.
            </p>
            <input
              id="landing-claim-search"
              type="search"
              value={claimSearch}
              onChange={(e) => setClaimSearch(e.target.value)}
              placeholder="Search found items (e.g., bottle, sleeve, keys)"
              className="cc-input my-3.5 min-h-[48px] border-[1.5px] border-[#7C8890]"
            />
            <button
              type="submit"
              className="cc-btn-green min-h-[48px] w-full px-6 text-[15px]"
            >
              Find found items
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
