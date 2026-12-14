import { AlertTriangle, X } from 'lucide-react';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel,
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-primary-navy/45 transition-opacity"
        onClick={onCancel}
        aria-hidden="true"
      />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        className="relative z-10 w-full max-w-md rounded-xl bg-light-surface border border-light-outline shadow-2xl overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-light-outline flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {destructive && (
              <span className="w-8 h-8 rounded-lg bg-danger-tint text-status-red flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </span>
            )}
            <h2 id="confirm-modal-title" className="text-[16px] font-semibold text-light-on-surface">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close dialog"
            className="p-1.5 rounded-lg text-light-on-surface-muted hover:bg-light-surface-subtle cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-5">
          <p className="text-[14px] leading-[22px] text-light-on-surface-subtle">{description}</p>
        </div>

        <div className="px-6 py-4 border-t border-light-outline bg-light-surface-subtle/50 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border border-light-outline bg-light-surface text-[13px] font-semibold text-light-on-surface hover:bg-light-surface-subtle cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2 rounded-lg text-[13px] font-semibold text-white transition-opacity hover:opacity-95 cursor-pointer ${
              destructive ? 'bg-status-red' : 'bg-light-primary'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
