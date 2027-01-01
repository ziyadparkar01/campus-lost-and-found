import type { ClaimStatus, ItemStatus, ReportType } from '../types/api';

type BadgeValue = ItemStatus | ClaimStatus | ReportType;

interface StatusBadgeProps {
  value: BadgeValue;
  className?: string;
}

const BADGE_CONFIG: Record<BadgeValue, { label: string; classes: string }> = {
  LOST: {
    label: 'Lost',
    classes: 'border-amberaccent-400/70 bg-amberaccent-50 text-amberaccent-700',
  },
  FOUND: {
    label: 'Found',
    classes: 'border-campus-100 bg-campus-50 text-campus-800',
  },
  OPEN: {
    label: 'Open',
    classes: 'border-navy-200 bg-navy-50 text-navy',
  },
  CLAIM_PENDING: {
    label: 'Claim Pending',
    classes: 'border-amberaccent-400/70 bg-amberaccent-50 text-amberaccent-700',
  },
  APPROVED_FOR_HANDOVER: {
    label: 'Approved for Handover',
    classes: 'border-campus-100 bg-campus-50 text-campus-700',
  },
  RECOVERED: {
    label: 'Recovered',
    classes: 'border-campus bg-campus text-white',
  },
  WITHDRAWN: {
    label: 'Withdrawn',
    classes: 'border-slate-300 bg-slate-100 text-slate-600',
  },
  PENDING: {
    label: 'Pending Review',
    classes: 'border-amberaccent-400/70 bg-amberaccent-50 text-amberaccent-700',
  },
  APPROVED: {
    label: 'Approved',
    classes: 'border-campus-100 bg-campus-50 text-campus-800',
  },
  REJECTED: {
    label: 'Rejected',
    classes: 'border-red-200 bg-red-50 text-red-800',
  },
  HANDED_OVER: {
    label: 'Handed Over',
    classes: 'border-campus bg-campus text-white',
  },
};

export function StatusBadge({ value, className = '' }: StatusBadgeProps) {
  const config = BADGE_CONFIG[value] ?? {
    label: value,
    classes: 'border-slate-200 bg-slate-100 text-slate-700',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight ${config.classes} ${className}`}
    >
      {config.label}
    </span>
  );
}
