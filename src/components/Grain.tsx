// The Sacred Tierra wheat grain.
export function Grain({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden>
      <path d="M12 2c3 3.5 3 8.5 0 12-3-3.5-3-8.5 0-12Z" />
      <path d="M12 14v8M12 18c-2-.3-3.4-1.5-4-3.5M12 18c2-.3 3.4-1.5 4-3.5" />
    </svg>
  );
}
