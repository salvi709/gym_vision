import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { ToastMessage } from '../types';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: number) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[70] flex flex-col gap-2 max-w-sm w-[calc(100vw-2.5rem)] sm:w-auto"
    >
      {toasts.map((toast) => {
        const icon =
          toast.tone === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-status-green shrink-0" />
          ) : toast.tone === 'danger' ? (
            <AlertTriangle className="w-4 h-4 text-status-red shrink-0" />
          ) : toast.tone === 'warning' ? (
            <AlertTriangle className="w-4 h-4 text-status-amber shrink-0" />
          ) : (
            <Info className="w-4 h-4 text-primary-80 shrink-0" />
          );

        return (
          <div
            key={toast.id}
            role="status"
            className="flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border bg-primary-navy text-white border-primary-30 text-[13px] font-medium"
          >
            {icon}
            <span className="flex-1 leading-[18px]">{toast.text}</span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="text-white/70 hover:text-white cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
