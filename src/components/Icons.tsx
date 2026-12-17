// Job: the app's inline SVG icons. Imports nothing; exports one component per icon.
// Icons are decorative, so always put a word beside them.
function Icon({ d }: { d: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

export const WarningIcon = () => <Icon d="M12 3 2 21h20L12 3zM12 10v5M12 18v.5" />;
export const LockIcon = () => <Icon d="M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4" />;
export const CheckIcon = () => <Icon d="M4 12l5 5L20 6" />;
export const TrendingUpIcon = () => <Icon d="M3 17l6-6 4 4 8-8M15 7h6v6" />;
export const HalfCircleIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0">
    <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
    <path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor" />
  </svg>
);