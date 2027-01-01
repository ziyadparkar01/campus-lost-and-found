export function BrandMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="16" fill="#142B3B" />
      <path
        d="M22 39a9 9 0 0 1-5-16.4 9 9 0 0 1 11.4 1.3L35.6 31a9 9 0 1 0 0-12.7"
        fill="none"
        stroke="#F6F5F0"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M42 25a9 9 0 0 1 5 16.4 9 9 0 0 1-11.4-1.3L28.4 33a9 9 0 1 0 0 12.7"
        fill="none"
        stroke="#E8B86D"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="46" cy="18" r="3.5" fill="#E8B86D" />
    </svg>
  );
}
