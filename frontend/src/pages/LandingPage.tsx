import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Calculator,
  Glasses,
  Headphones,
  KeyRound,
  ShoppingBag,
  Umbrella,
  Wallet,
} from 'lucide-react';
import { AlertBanner } from '../components/AlertBanner';
import { EmptyState } from '../components/EmptyState';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { resolveApiUrl } from '../services/apiClient';
import { itemService } from '../services/itemService';
import type { ItemSummaryDto } from '../types/api';
import { formatDate } from '../utils/formatters';

function BottleSvg() {
  return (
    <svg
      aria-hidden="true"
      width="42"
      height="42"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10 2h4v4l2 3v12H8V9l2-3zM8 14h8" />
    </svg>
  );
}

const CATEGORY_TILES = [
  { label: 'Bottle', query: 'bottle', icon: BottleSvg, highlight: false },
  { label: 'Keys', query: 'keys', icon: KeyRound, highlight: false },
  { label: 'Calculator', query: 'calculator', icon: Calculator, highlight: false },
  { label: 'Headphones', query: 'earbuds', icon: Headphones, highlight: false },
  { label: 'Is it yours?', query: '', icon: ShoppingBag, highlight: true },
  { label: 'Umbrella', query: 'umbrella', icon: Umbrella, highlight: false },
  { label: 'Glasses', query: 'glasses', icon: Glasses, highlight: false },
  { label: 'Notebook', query: 'notebook', icon: BookOpen, highlight: false },
  { label: 'Wallet', query: 'wallet', icon: Wallet, highlight: false },
];

const HOW_IT_WORKS = [
  {
    step: '1',
    title: 'Search or report',
    description:
      'Look through what has been handed in, or say what you lost, where and when.',
  },
  {
    step: '2',
    title: "Prove it's yours",
    description:
      'Describe a detail that never appears on the public listing.',
  },
  {
    step: '3',
    title: 'Pick it up',
    description:
      'Once your claim is approved, collect it from the agreed place.',
  },
];

export function LandingPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [claimSearch, setClaimSearch] = useState('');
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
          size: 4,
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

  function handleClaimSearchSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = claimSearch.trim();
    navigate(
      trimmed
        ? `/items?type=FOUND&q=${encodeURIComponent(trimmed)}`
        : '/items?type=FOUND',
    );
  }

  return (
    <div>
      {/* Hero Section */}
      <header className="mx-auto flex max-w-[1160px] flex-wrap items-center gap-12 px-6 pb-20 pt-10 lg:gap-14 lg:pb-24 lg:pt-12">
        <div className="min-w-0 flex-[1_1_420px]">
          <h1 className="text-[clamp(42px,6vw,72px)] font-extrabold leading-[1.04] tracking-[-0.045em] text-navy">
            Lost something on campus?
          </h1>
          <p className="mt-5 max-w-[460px] text-lg leading-relaxed text-[#55656F] sm:text-[19px]">
            From forgotten essentials to misplaced valuables, find what belongs
            to you.
          </p>

          <form
            onSubmit={handleSearchSubmit}
            role="search"
            aria-label="Search found items"
            className="mt-7 flex gap-2 rounded-[18px] border border-[#DEDCD3] bg-white p-2 shadow-[0_18px_40px_rgba(20,43,59,0.1)]"
          >
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Try bottle, keys or library"
              aria-label="Search found items"
              className="min-w-0 flex-1 border-0 bg-transparent px-3 text-base text-navy placeholder:text-[#7C8890] focus:outline-none focus:ring-0"
            />
            <button
              type="submit"
              className="min-h-[50px] shrink-0 rounded-[12px] border border-navy bg-navy px-6 text-[15px] font-bold text-white transition-transform hover:-translate-y-0.5 motion-reduce:hover:translate-y-0"
            >
              Search
            </button>
          </form>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to="/report/lost"
              className="inline-flex min-h-[50px] items-center justify-center rounded-[12px] border-[1.5px] border-amberaccent bg-amberaccent px-6 text-[15px] font-bold text-navy transition-transform hover:-translate-y-0.5 hover:text-navy motion-reduce:hover:translate-y-0"
            >
              Report a lost item
            </Link>
            <Link
              to="/report/found"
              className="inline-flex min-h-[50px] items-center justify-center rounded-[12px] border-[1.5px] border-navy bg-ivory px-6 text-[15px] font-bold text-navy transition-transform hover:-translate-y-0.5 hover:text-navy motion-reduce:hover:translate-y-0"
            >
              I found something
            </Link>
          </div>
        </div>

        {/* 3x3 Interactive Item Tile Grid */}
        <div className="w-full flex-[1_1_420px] rounded-[26px] bg-navy p-[18px] shadow-[0_30px_60px_rgba(20,43,59,0.28)]">
          <div className="grid grid-cols-3 gap-3">
            {CATEGORY_TILES.map((tile) => {
              const Icon = tile.icon;
              return (
                <Link
                  key={tile.label}
                  to={
                    tile.query
                      ? `/items?q=${encodeURIComponent(tile.query)}`
                      : '/items'
                  }
                  className={`group flex aspect-square flex-col items-center justify-center gap-2.5 rounded-[14px] text-[13px] font-bold shadow-[inset_0_12px_20px_rgba(0,0,0,0.18)] transition-transform hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 ${
                    tile.highlight
                      ? 'bg-amberaccent text-navy hover:text-navy'
                      : 'bg-navy-600 text-[#E4EDF1] hover:text-white'
                  }`}
                >
                  <Icon
                    className="h-[40px] w-[40px] stroke-[1.5]"
                    aria-hidden="true"
                  />
                  <span>{tile.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </header>

      {/* Recently Reported Items */}
      <section id="items" className="mx-auto max-w-[1160px] px-6 pb-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-extrabold leading-[1.15] tracking-[-0.03em] text-navy sm:text-[38px]">
              Recently handed in
            </h2>
            <p className="mt-2 text-base text-[#55656F]">
              Latest live reports across campus locations.
            </p>
          </div>
          <Link
            to="/items"
            className="text-sm font-bold text-campus hover:underline"
          >
            Browse all items &rarr;
          </Link>
        </div>

        <div className="mt-7">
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
                  Report an item
                </Link>
              }
            />
          )}

          {!loading && !error && recentItems.length > 0 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {recentItems.map((item) => {
                const isFound = item.reportType === 'FOUND';
                return (
                  <article
                    key={item.id}
                    className="flex flex-col gap-2 rounded-[18px] border border-[#E4E2D9] bg-white p-[22px]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex rounded-full px-3 py-0.5 text-[13px] font-bold ${
                          isFound
                            ? 'bg-campus-50 text-campus'
                            : 'bg-amberaccent-100 text-amberaccent-700'
                        }`}
                      >
                        {isFound ? 'Found' : 'Lost'}
                      </span>
                      <span className="text-xs font-semibold text-[#55656F]">
                        {formatDate(item.incidentAt)}
                      </span>
                    </div>

                    {item.imageUrl && (
                      <div className="mt-2 aspect-[16/10] overflow-hidden rounded-xl border border-[#E4E2D9] bg-ivory">
                        <img
                          src={resolveApiUrl(item.imageUrl)}
                          alt={item.itemName}
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      </div>
                    )}

                    <h3 className="mt-3 line-clamp-1 text-[19px] font-bold text-navy">
                      {item.itemName}
                    </h3>
                    <p className="mb-3 line-clamp-1 text-sm text-[#55656F]">
                      {item.location?.name}
                    </p>

                    <Link
                      to={`/items/${item.id}`}
                      className="mt-auto inline-flex min-h-[50px] items-center justify-center rounded-[12px] border-[1.5px] border-[#C9C7BD] bg-white px-5 text-[15px] font-bold text-navy transition-transform hover:-translate-y-0.5 hover:text-navy motion-reduce:hover:translate-y-0"
                    >
                      {isFound ? 'This is mine' : 'View details'}
                    </Link>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* How It Finds Its Way Back */}
      <section id="how" className="mx-auto max-w-[1160px] px-6 pb-24">
        <h2 className="mb-9 text-3xl font-extrabold leading-[1.15] tracking-[-0.03em] text-navy sm:text-[38px]">
          How it finds its way back
        </h2>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {HOW_IT_WORKS.map((item) => (
            <div key={item.step} className="border-t-[3px] border-navy pt-5">
              <div className="text-[44px] font-extrabold leading-none text-campus">
                {item.step}
              </div>
              <h3 className="mt-3 text-[21px] font-bold text-navy">
                {item.title}
              </h3>
              <p className="mt-2 text-base text-[#55656F]">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Privacy & Verification Highlight */}
      <section className="mx-auto max-w-[1160px] px-6">
        <div className="flex flex-wrap items-center gap-10 rounded-[28px] bg-navy p-[clamp(28px,5vw,64px)] text-white lg:gap-12">
          <div className="min-w-0 flex-[1_1_360px]">
            <h2 className="text-3xl font-extrabold leading-[1.15] tracking-[-0.03em] sm:text-[38px]">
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
            className="w-full flex-[1_1_320px] rounded-[20px] bg-white p-[26px] text-navy"
          >
            <label htmlFor="landing-claim-search" className="text-base font-extrabold">
              Spot your found item to claim it
            </label>
            <input
              id="landing-claim-search"
              type="search"
              value={claimSearch}
              onChange={(e) => setClaimSearch(e.target.value)}
              placeholder="Search found items (e.g., bottle, sleeve, keys)"
              className="my-3 block min-h-[50px] w-full rounded-[12px] border-[1.5px] border-[#7C8890] px-3.5 text-[15px] text-navy placeholder:text-[#7C8890] focus:border-campus focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex min-h-[50px] items-center justify-center rounded-[12px] border border-campus bg-campus px-6 text-[15px] font-bold text-white transition-transform hover:-translate-y-0.5 hover:bg-campus-800 motion-reduce:hover:translate-y-0"
            >
              Find found items
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
