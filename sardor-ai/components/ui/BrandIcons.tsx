// Brand glyphs (lucide-react v1 ships no brand icons).
type P = { className?: string };
export const InstagramIcon = ({ className }: P) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
    <rect x="3" y="3" width="18" height="18" rx="5.5" />
    <circle cx="12" cy="12" r="4.2" />
    <circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" stroke="none" />
  </svg>
);
export const TelegramIcon = ({ className }: P) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
    <path d="M21.4 4.3 2.9 11.4c-1.3.5-1.2 1.2-.2 1.5l4.7 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.9-.5l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.5c.3-1.3-.5-1.9-1.4-1.5zM9.1 14.2l9-5.7c.4-.3.8-.1.5.2l-7.5 6.8-.3 3.2z" />
  </svg>
);
export const Logo = ({ className }: P) => (
  <span className={`font-display text-[15px] font-bold tracking-[0.06em] ${className ?? ""}`}>
    SARDOR<span className="text-accent">.AI</span>
  </span>
);
