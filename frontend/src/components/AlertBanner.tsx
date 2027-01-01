import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from 'lucide-react';

export type AlertVariant = 'info' | 'success' | 'warning' | 'error';

interface AlertBannerProps {
  variant?: AlertVariant;
  title?: string;
  message: string;
  onDismiss?: () => void;
  className?: string;
}

const VARIANT_STYLES: Record<
  AlertVariant,
  { container: string; icon: typeof Info; role: 'status' | 'alert' }
> = {
  info: {
    container: 'border-navy-200 bg-navy-50 text-navy',
    icon: Info,
    role: 'status',
  },
  success: {
    container: 'border-campus-100 bg-campus-50 text-campus-800',
    icon: CheckCircle2,
    role: 'status',
  },
  warning: {
    container: 'border-amberaccent-400/50 bg-amberaccent-50 text-amberaccent-700',
    icon: TriangleAlert,
    role: 'status',
  },
  error: {
    container: 'border-red-200 bg-red-50 text-red-900',
    icon: AlertCircle,
    role: 'alert',
  },
};

export function AlertBanner({
  variant = 'info',
  title,
  message,
  onDismiss,
  className = '',
}: AlertBannerProps) {
  const style = VARIANT_STYLES[variant];
  const Icon = style.icon;

  return (
    <div
      role={style.role}
      className={`fl-scale-in flex items-start gap-3 rounded-[14px] border px-4 py-3 text-sm ${style.container} ${className}`}
    >
      <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        <p className={title ? 'mt-0.5' : ''}>{message}</p>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="rounded-md p-1 opacity-70 transition-opacity hover:opacity-100"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
