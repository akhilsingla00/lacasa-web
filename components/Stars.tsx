export function Stars({ rating = 5, className = "size-3.5" }: { rating?: number; className?: string }) {
  return (
    <span role="img" className="inline-flex gap-0.5 text-[#f5a623]" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} viewBox="0 0 20 20" className={className} fill={i < Math.round(rating) ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.2} aria-hidden>
          <path d="M10 1.8l2.5 5.3 5.8.7-4.3 4 1.1 5.7L10 14.7l-5.1 2.8 1.1-5.7-4.3-4 5.8-.7z" />
        </svg>
      ))}
    </span>
  );
}
