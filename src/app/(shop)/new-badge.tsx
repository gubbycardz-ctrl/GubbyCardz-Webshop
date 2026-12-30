export function NewBadge({ className = "" }: { className?: string }) {
  return (
    <span className={`badge-pulse rounded-full bg-brand-red px-3 py-1 text-xs font-extrabold italic tracking-wide text-white ${className}`}>
      NEU
    </span>
  );
}
