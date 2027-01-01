export function BrandMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="14" fill="#142B3B" />
      <rect
        x="6"
        y="6"
        width="52"
        height="52"
        rx="10"
        fill="none"
        stroke="#E8B86D"
        strokeWidth="2.5"
        strokeOpacity="0.6"
      />
      <text
        x="32"
        y="32"
        dy="0.35em"
        textAnchor="middle"
        fontFamily="Inter, ui-sans-serif, system-ui, -apple-system, sans-serif"
        fontSize="24"
        fontWeight="700"
        fill="#F6F5F0"
      >
        CC
      </text>
    </svg>
  );
}
