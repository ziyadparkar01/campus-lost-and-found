import { Check } from 'lucide-react';
import type { ClaimStatus, ItemStatus } from '../types/api';

interface StepItem {
  key: string;
  label: string;
}

const ITEM_STEPS: StepItem[] = [
  { key: 'reported', label: 'Reported' },
  { key: 'claim', label: 'Claim Submitted' },
  { key: 'approved', label: 'Approved' },
  { key: 'recovered', label: 'Picked Up' },
];

function resolveActiveIndex(
  itemStatus?: ItemStatus,
  claimStatus?: ClaimStatus,
): number {
  if (itemStatus === 'RECOVERED' || claimStatus === 'HANDED_OVER') return 3;
  if (itemStatus === 'APPROVED_FOR_HANDOVER' || claimStatus === 'APPROVED') {
    return 2;
  }
  if (itemStatus === 'CLAIM_PENDING' || claimStatus === 'PENDING') return 1;
  return 0;
}

export function ItemLifecycleStepper({
  itemStatus,
  claimStatus,
  compact = false,
}: {
  itemStatus?: ItemStatus;
  claimStatus?: ClaimStatus;
  compact?: boolean;
}) {
  if (itemStatus === 'WITHDRAWN' || claimStatus === 'REJECTED') {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-600">
        {itemStatus === 'WITHDRAWN'
          ? 'This report was withdrawn by its owner.'
          : 'This claim was closed after staff review.'}
      </div>
    );
  }

  const activeIdx = resolveActiveIndex(itemStatus, claimStatus);

  return (
    <ol
      aria-label="Recovery progress"
      className={`grid grid-cols-4 gap-2 ${compact ? 'pt-1' : 'py-1'}`}
    >
      {ITEM_STEPS.map((step, idx) => {
        const isDone = idx < activeIdx || (idx === 3 && activeIdx === 3);
        const isCurrent = idx === activeIdx && activeIdx < 3;

        return (
          <li key={step.key} className="relative flex flex-col items-start gap-1.5">
            <div className="flex w-full items-center gap-1.5">
              <span
                className={`relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold transition-colors ${
                  isDone
                    ? 'bg-campus text-white'
                    : isCurrent
                      ? 'border-2 border-campus bg-campus-50 text-campus'
                      : 'border border-[#C8C4B8] bg-ivory text-[#76828A]'
                }`}
              >
                {isCurrent && (
                  <span
                    aria-hidden="true"
                    className="fl-pulse-ring absolute inset-0 text-campus"
                  />
                )}
                {isDone ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <span>{idx + 1}</span>
                )}
              </span>
              {idx < ITEM_STEPS.length - 1 && (
                <div
                  aria-hidden="true"
                  className={`h-[2px] flex-1 rounded-full transition-colors ${
                    idx < activeIdx ? 'bg-campus' : 'bg-[#E2DFD5]'
                  }`}
                />
              )}
            </div>
            <span
              className={`text-[11px] leading-tight ${
                isDone || isCurrent
                  ? 'font-bold text-navy'
                  : 'font-medium text-[#76828A]'
              }`}
            >
              {step.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
