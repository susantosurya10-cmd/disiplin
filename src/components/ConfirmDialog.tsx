interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  danger = true,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div
        aria-hidden="true"
        onClick={onCancel}
        className="fixed inset-0 bg-black/75 backdrop-blur-[2px] animate-backdrop-fade"
      />
      <div className="relative z-10 w-full max-w-md rounded-xl bg-[#12151A] border border-[#262C37] shadow-2xl p-6 space-y-5 animate-modal-rise">
        <div className="space-y-2">
          <h2 id="confirm-dialog-title" className="text-base font-semibold text-[#F1F3F5]">
            {title}
          </h2>
          <p className="text-sm leading-relaxed text-[#98A1AE]">{description}</p>
        </div>

        <div className="flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border border-[#2A3240] text-sm font-medium text-[#D6DCE5] hover:bg-[#1A2029] transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
              danger
                ? 'bg-rose-600 text-white hover:bg-rose-500'
                : 'bg-[#F1F3F5] text-[#0B0D10] hover:bg-white'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
