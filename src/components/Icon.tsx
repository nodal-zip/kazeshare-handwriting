import type { IconName } from '../content';

interface IconProps {
  name: IconName;
  className?: string;
  size?: number;
  label?: string;
}

export function IconSprite() {
  return (
    <svg className="sprite" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <symbol id="i-up" viewBox="0 0 24 24"><path d="M12 16V5M7.5 9.5L12 5l4.5 4.5M4.5 15v3.5a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1V15"/></symbol>
      <symbol id="i-down" viewBox="0 0 24 24"><path d="M12 5v11M7.5 11.5L12 16l4.5-4.5M4.5 15v3.5a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1V15"/></symbol>
      <symbol id="i-qr" viewBox="0 0 24 24"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2M14 18h2v2M18 18h2v2"/></symbol>
      <symbol id="i-scan" viewBox="0 0 24 24"><path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16M4 12h16"/></symbol>
      <symbol id="i-timer" viewBox="0 0 24 24"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 1.8M9.5 2.8h5"/></symbol>
      <symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 3l7.5 3v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6zM8.8 12l2.4 2.4 4-4.4"/></symbol>
      <symbol id="i-trash" viewBox="0 0 24 24"><path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.8 12.5h9.4L17.5 7M10 11v5M14 11v5"/></symbol>
      <symbol id="i-bolt" viewBox="0 0 24 24"><path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/></symbol>
      <symbol id="i-noacc" viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c.4-3.3 3-5 7-5s6.6 1.7 7 5M3.5 3.5l17 17"/></symbol>
      <symbol id="i-devices" viewBox="0 0 24 24"><path d="M3 6h13v9H3zM1.5 18.5H17.5M19 9.5h3v10h-3z"/></symbol>
      <symbol id="i-weight" viewBox="0 0 24 24"><path d="M6 20h12l2-11H4zM9 9a3 3 0 1 1 6 0"/></symbol>
      <symbol id="i-file" viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6zM14 3v4h4"/></symbol>
      <symbol id="i-check" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></symbol>
      <symbol id="i-arrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></symbol>
      <symbol id="i-class" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-3.5 3-5.5 6.5-5.5s6 2 6.5 5.5M16.5 4.8a3 3 0 0 1 0 6.4M18 14.8c2 .6 3.2 2.3 3.5 5.2"/></symbol>
      <symbol id="i-present" viewBox="0 0 24 24"><path d="M3 4.5h18V15H3zM12 15v4.5M8 19.5h8"/></symbol>
      <symbol id="i-photo" viewBox="0 0 24 24"><path d="M3.5 8h4L9 5.5h6L16.5 8h4v11h-17z"/><circle cx="12" cy="13" r="3.3"/></symbol>
      <symbol id="i-shared" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4M9 10l2 2 4-4"/></symbol>
      <symbol id="i-menu" viewBox="0 0 24 24"><path d="M4 8h16M4 16h16"/></symbol>
      <symbol id="i-sheet" viewBox="0 0 24 24"><path d="M4 4h16v16H4zM4 10h16M4 15h16M10 4v16"/></symbol>
      <symbol id="i-zip" viewBox="0 0 24 24"><path d="M6 3h12v18H6zM12 3v4M12 9v2M12 13v2"/><rect x="10" y="16" width="4" height="3"/></symbol>
    </svg>
  );
}

export function Icon({ name, className, size = 24, label }: IconProps) {
  return (
    <svg
      className={['ic', className].filter(Boolean).join(' ')}
      width={size}
      height={size}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {label ? <title>{label}</title> : null}
      <use href={'#i-' + name} />
    </svg>
  );
}
