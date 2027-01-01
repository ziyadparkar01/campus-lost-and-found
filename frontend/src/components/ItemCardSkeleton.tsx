export function ItemCardSkeleton({ compact = false }: { compact?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col gap-3 rounded-[18px] border border-[#E4E2D9] bg-white p-5"
    >
      <div className="flex items-center justify-between">
        <div className="fl-skeleton h-6 w-16 rounded-full" />
        <div className="fl-skeleton h-4 w-20 rounded" />
      </div>
      {!compact && <div className="fl-skeleton aspect-[16/10] w-full rounded-xl" />}
      <div className="fl-skeleton mt-1 h-5 w-3/4 rounded" />
      <div className="fl-skeleton h-4 w-1/2 rounded" />
      <div className="fl-skeleton mt-auto h-11 w-full rounded-[12px]" />
    </div>
  );
}
