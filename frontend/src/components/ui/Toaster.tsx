import { useToast } from '@/context/ToastContext';
import { cn } from '@/lib/utils';

const VARIANT_STYLES: Record<string, string> = {
  success: 'border-status-good/30 bg-green-50 text-green-900',
  error: 'border-status-critical/30 bg-red-50 text-red-900',
  info: 'border-brand-200 bg-brand-50 text-brand-900',
};

const VARIANT_ICON: Record<string, string> = {
  success: '✓',
  error: '✕',
  info: 'ℹ',
};

export function Toaster() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-4 z-50 flex flex-col items-center gap-2 px-4 sm:items-end sm:right-4 sm:left-auto"
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={cn(
            'pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-lg border p-4 shadow-popover sm:w-96',
            VARIANT_STYLES[toast.variant],
          )}
        >
          <span aria-hidden="true" className="mt-0.5 font-bold">
            {VARIANT_ICON[toast.variant]}
          </span>
          <div className="flex-1">
            <p className="text-sm font-semibold">{toast.title}</p>
            {toast.description && <p className="mt-0.5 text-sm opacity-90">{toast.description}</p>}
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="rounded p-1 text-sm opacity-60 hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-current"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
