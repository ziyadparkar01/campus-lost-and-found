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
    <article className="cc-card flex h-full flex-col overflow-hidden transition-shadow hover:shadow-md">
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-ivory-200 bg-ivory-100">
        {showImage ? (
          <img
            src={resolveApiUrl(item.imageUrl!)}
            alt={item.itemName}
            onError={() => setImageError(true)}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-navy-700/60">
            <CategoryIcon className="h-10 w-10" aria-hidden="true" />
            <span className="text-xs font-medium">{item.category?.name}</span>
          </div>
        )}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <StatusBadge value={item.reportType} />
          <StatusBadge value={item.status} />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2">
          <h3 className="line-clamp-1 text-base font-semibold text-navy">
            {item.itemName}
          </h3>
          <p className="mt-1 line-clamp-2 text-sm text-slate-600">
            {item.description}
          </p>
        </div>

        <dl className="mt-auto space-y-1.5 border-t border-ivory-200 pt-3 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <Tag className="h-3.5 w-3.5 shrink-0 text-campus" aria-hidden="true" />
            <dt className="sr-only">Category</dt>
            <dd className="truncate">
              {item.category?.name}
              {item.colour ? ` • ${item.colour}` : ''}
            </dd>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-campus" aria-hidden="true" />
            <dt className="sr-only">Location</dt>
            <dd className="truncate">{item.location?.name}</dd>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-campus" aria-hidden="true" />
            <dt className="sr-only">Reported date</dt>
            <dd>{formatDate(item.incidentAt)}</dd>
          </div>
        </dl>

        <Link
          to={`/items/${item.id}`}
          className="mt-4 inline-flex items-center justify-between rounded-lg border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm font-semibold text-navy transition-colors hover:border-navy/30 hover:bg-ivory-200"
        >
          <span>View Details</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
