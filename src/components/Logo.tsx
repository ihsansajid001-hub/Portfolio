/** Small thunderbolt mark. */
export default function Logo({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M13.5 1.5 4.5 13.6h6.1L9.6 22.5l9.9-12.6h-6.3l.3-8.4Z" fill="currentColor" />
    </svg>
  );
}
