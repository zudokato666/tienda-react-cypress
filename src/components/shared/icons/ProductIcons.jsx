const common = {
  fill: 'none',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

export const iconPaths = {
  headphones: (
    <svg viewBox="0 0 64 64" {...common}>
      <path d="M8 34v-2a24 24 0 0 1 48 0v2" />
      <rect x="6" y="34" width="12" height="18" rx="3" />
      <rect x="46" y="34" width="12" height="18" rx="3" />
    </svg>
  ),
  phone: (
    <svg viewBox="0 0 64 64" {...common}>
      <rect x="18" y="6" width="28" height="52" rx="5" />
      <line x1="28" y1="14" x2="36" y2="14" />
      <line x1="27" y1="50" x2="37" y2="50" />
    </svg>
  ),
  monitor: (
    <svg viewBox="0 0 64 64" {...common}>
      <rect x="8" y="10" width="48" height="32" rx="3" />
      <line x1="32" y1="42" x2="32" y2="50" />
      <line x1="20" y1="54" x2="44" y2="54" />
    </svg>
  ),
  speaker: (
    <svg viewBox="0 0 64 64" {...common}>
      <rect x="14" y="8" width="36" height="48" rx="6" />
      <circle cx="32" cy="24" r="6" />
      <circle cx="32" cy="42" r="9" />
    </svg>
  ),
  glass: (
    <svg viewBox="0 0 64 64" {...common}>
      <rect x="14" y="8" width="36" height="48" rx="5" />
      <line x1="22" y1="16" x2="22" y2="48" strokeDasharray="2 4" />
      <line x1="30" y1="14" x2="14" y2="30" />
    </svg>
  ),
  keyboard: (
    <svg viewBox="0 0 64 64" {...common}>
      <rect x="6" y="18" width="52" height="28" rx="3" />
      <line x1="14" y1="26" x2="14" y2="26" />
      <line x1="22" y1="26" x2="22" y2="26" />
      <line x1="30" y1="26" x2="30" y2="26" />
      <line x1="38" y1="26" x2="38" y2="26" />
      <line x1="46" y1="26" x2="46" y2="26" />
      <line x1="20" y1="40" x2="44" y2="40" />
    </svg>
  ),
  watch: (
    <svg viewBox="0 0 64 64" {...common}>
      <rect x="20" y="20" width="24" height="24" rx="5" />
      <path d="M26 20V10h12v10M26 44v10h12V44" />
      <circle cx="32" cy="32" r="2" fill="currentColor" />
    </svg>
  ),
  ssd: (
    <svg viewBox="0 0 64 64" {...common}>
      <rect x="10" y="20" width="44" height="24" rx="4" />
      <circle cx="46" cy="32" r="4" />
      <line x1="16" y1="28" x2="30" y2="28" />
      <line x1="16" y1="36" x2="30" y2="36" />
    </svg>
  ),
  powerbank: (
    <svg viewBox="0 0 64 64" {...common}>
      <rect x="18" y="8" width="28" height="48" rx="4" />
      <path d="M34 16l-8 14h7l-4 12 12-16h-7z" fill="currentColor" stroke="none" />
    </svg>
  ),
  case: (
    <svg viewBox="0 0 64 64" {...common}>
      <rect x="16" y="6" width="32" height="52" rx="8" />
      <rect x="24" y="14" width="16" height="24" rx="2" />
      <circle cx="32" cy="46" r="3" />
    </svg>
  ),
  tool: (
    <svg viewBox="0 0 64 64" {...common}>
      <path d="M40 12a10 10 0 0 0-13 13L10 42l6 6 17-17a10 10 0 0 0 13-13l-7 7-6-6 7-7z" />
    </svg>
  ),
  wrench: (
    <svg viewBox="0 0 64 64" {...common}>
      <path d="M46 10a12 12 0 0 0-15 15L12 44l8 8 19-19a12 12 0 0 0 15-15l-8 8-8-8 8-8z" />
    </svg>
  ),
  brick: (
    <svg viewBox="0 0 64 64" {...common}>
      <rect x="6" y="14" width="24" height="14" rx="1" />
      <rect x="34" y="14" width="24" height="14" rx="1" />
      <rect x="20" y="34" width="24" height="14" rx="1" />
      <rect x="6" y="34" width="10" height="14" rx="1" />
      <rect x="48" y="34" width="10" height="14" rx="1" />
    </svg>
  ),
  paint: (
    <svg viewBox="0 0 64 64" {...common}>
      <path d="M18 8h20v14l6 6v20a8 8 0 0 1-16 0" />
      <path d="M18 22h20" />
      <circle cx="28" cy="48" r="2" fill="currentColor" />
    </svg>
  ),
  pipe: (
    <svg viewBox="0 0 64 64" {...common}>
      <path d="M8 24v-8a6 6 0 0 1 6-6h6v14" />
      <rect x="8" y="24" width="24" height="12" rx="2" />
      <path d="M32 30h16a8 8 0 0 1 8 8v18" />
      <rect x="48" y="46" width="12" height="12" rx="2" />
    </svg>
  ),
  bolt: (
    <svg viewBox="0 0 64 64" {...common}>
      <path d="M34 6 12 36h14l-4 22 26-32H34l6-20z" />
    </svg>
  ),
  shield: (
    <svg viewBox="0 0 64 64" {...common}>
      <path d="M32 6 12 14v16c0 14 8 24 20 28 12-4 20-14 20-28V14L32 6z" />
      <path d="M24 32l6 6 12-12" />
    </svg>
  ),
  leaf: (
    <svg viewBox="0 0 64 64" {...common}>
      <path d="M12 52C10 30 26 10 52 10c2 24-16 42-40 42z" />
      <path d="M12 52 34 30" />
    </svg>
  ),
};

export default function ProductIcon({ name, className }) {
  return <span className={className}>{iconPaths[name] || iconPaths.tool}</span>;
}
