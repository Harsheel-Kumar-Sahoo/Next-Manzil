// Job: the app's inline SVG icons. Imports nothing; exports one component per icon.
// Icons are decorative, so give the button or link a word or aria-label.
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
export const GlobeIcon = () => <Icon d="M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />;
export const MenuIcon = () => <Icon d="M4 6h16M4 12h16M4 18h16" />;
export const CloseIcon = () => <Icon d="M6 6l12 12M18 6 6 18" />;
export const HomeIcon = () => <Icon d="M3 11l9-8 9 8M5 10v11h14V10" />;
export const UserIcon = () => <Icon d="M8 8a4 4 0 1 0 8 0 4 4 0 1 0-8 0M4 21c0-5 4-7 8-7s8 2 8 7" />;
export const QuizIcon = () => <Icon d="M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2M12 18v.5" />;
export const CompareIcon = () => <Icon d="M5 21V10M12 21V3M19 21v-7" />;
export const ListIcon = () => <Icon d="M9 6h11M9 12h11M9 18h11M4 6h.5M4 12h.5M4 18h.5" />;
export const ShieldIcon = () => <Icon d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z" />;
export const HalfCircleIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0">
    <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
    <path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor" />
  </svg>
);