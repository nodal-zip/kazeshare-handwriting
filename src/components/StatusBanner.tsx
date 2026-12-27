import { AlertCircle, CheckCircle2, Info, TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';

type BannerVariant = 'info' | 'warning' | 'danger' | 'success';

interface StatusBannerProps {
  variant: BannerVariant;
  children: ReactNode;
  role?: 'status' | 'alert';
  className?: string;
}

export function StatusBanner({ variant, children, role, className }: StatusBannerProps) {
  const Icon =
    variant === 'danger'
      ? AlertCircle
      : variant === 'warning'
        ? TriangleAlert
        : variant === 'success'
          ? CheckCircle2
          : Info;

  return (
    <div
      className={`ks-banner ks-banner--${variant}${className ? ` ${className}` : ''}`}
      role={role ?? (variant === 'danger' ? 'alert' : 'status')}
    >
      <Icon size={16} aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}
