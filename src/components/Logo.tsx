interface LogoProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
  compact?: boolean;
}

export function Logo({ size = 30, showWordmark = true, className, compact = false }: LogoProps) {
  const wordmarkVisible = showWordmark && !compact;
  return (
    <a
      className={['logo', className].filter(Boolean).join(' ')}
      style={{ gap: size >= 28 ? 10 : 8 }}
      href="#top"
      aria-label="Kazeshare home"
    >
      <svg width={size} height={size} viewBox="0 0 32 32" role="img" aria-label="Kazeshare">
        <rect width="32" height="32" rx="9" fill="#15171a" />
        <path d="M10.5 7v18M11 17l8.4-8M15.5 15l7.5 10" fill="none" stroke="#fcfbf8" strokeWidth="3" />
        <circle cx="23" cy="6.5" r="2.4" fill="#f3b98a" />
      </svg>
      {wordmarkVisible && <span>Kazeshare</span>}
    </a>
  );
}
