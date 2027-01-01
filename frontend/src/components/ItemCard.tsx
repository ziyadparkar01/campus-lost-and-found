import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Backpack,
  BookOpen,
  Calendar,
  CreditCard,
  KeyRound,
  Laptop,
  MapPin,
  Package,
  Shirt,
  Tag,
  Wallet,
  Watch,
} from 'lucide-react';
import { resolveApiUrl } from '../services/apiClient';
import type { ItemSummaryDto } from '../types/api';
import { formatDate } from '../utils/formatters';
import { StatusBadge } from './StatusBadge';

function getCategoryIcon(slugOrName?: string) {
  const key = (slugOrName || '').toLowerCase();
  if (key.includes('electronic') || key.includes('laptop') || key.includes('phone')) {
    return Laptop;
  }
  if (key.includes('wallet')) return Wallet;
  if (key.includes('id') || key.includes('card') || key.includes('document')) {
    return CreditCard;
  }
  if (key.includes('key')) return KeyRound;
  if (key.includes('bag') || key.includes('backpack')) return Backpack;
  if (key.includes('book') || key.includes('stationery')) return BookOpen;
  if (key.includes('cloth')) return Shirt;
  if (key.includes('accessor') || key.includes('watch')) return Watch;
  return Package;
}

interface ItemCardProps {
  item: ItemSummaryDto;
}

export function ItemCard({ item }: ItemCardProps) {
  const [imageError, setImageError] = useState(false);
  const CategoryIcon = getCategoryIcon(item.category?.slug || item.category?.name);
  const showImage = Boolean(item.imageUrl) && !imageError;

  return (
    <article className="fl-card-interactive group flex h-full flex-col overflow-hidden">
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#E2DFD5] bg-ivory-100">
        {showImage ? (
          <img
            src={resolveApiUrl(item.imageUrl!)}
            alt={item.itemName}
            onError={() => setImageError(true)}
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-navy-700/60 transition-colors group-hover:text-navy">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/90 shadow-sm transition-transform duration-200 group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100">
              <CategoryIcon className="h-6 w-6 text-campus" aria-hidden="true" />
            </span>
            <span className="text-xs font-bold">{item.category?.name}</span>
          </div>
        )}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <StatusBadge value={item.reportType} />
          <StatusBadge value={item.status} />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3">
          <h3 className="line-clamp-1 text-[17px] font-extrabold text-navy transition-colors group-hover:text-campus">
            {item.itemName}
          </h3>
          <p className="mt-1 line-clamp-2 text-sm text-[#55656F]">
            {item.description}
          </p>
        </div>

        <dl className="mt-auto space-y-1.5 border-t border-[#E2DFD5] pt-3 text-xs text-[#55656F]">
          <div className="flex items-center gap-2">
            <Tag className="h-3.5 w-3.5 shrink-0 text-campus" aria-hidden="true" />
            <dt className="sr-only">Category</dt>
            <dd className="truncate font-semibold">
              {item.category?.name}
              {item.colour ? ` • ${item.colour}` : ''}
            </dd>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-campus" aria-hidden="true" />
            <dt className="sr-only">Location</dt>
            <dd className="truncate font-semibold">{item.location?.name}</dd>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-campus" aria-hidden="true" />
            <dt className="sr-only">Reported date</dt>
            <dd className="tabular-nums font-semibold">{formatDate(item.incidentAt)}</dd>
          </div>
        </dl>

        <Link
          to={`/items/${item.id}`}
          className="mt-4 inline-flex min-h-[44px] items-center justify-between rounded-[12px] border border-[#C8C4B8] bg-ivory-50 px-3.5 py-2 text-sm font-bold text-navy transition-all duration-150 hover:border-navy hover:bg-navy hover:text-white"
        >
          <span>View Details</span>
          <ArrowRight
            className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
            aria-hidden="true"
          />
        </Link>
      </div>
    </article>
  );
}
