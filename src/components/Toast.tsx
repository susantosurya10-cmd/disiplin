import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import type { ToastMessage } from '../types/habit';

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;

  const Icon =
    toast.tone === 'success'
      ? CheckCircle2
      : toast.tone === 'error'
        ? AlertCircle
        : Info;

  const iconColor =
    toast.tone === 'success'
      ? 'text-emerald-400'
      : toast.tone === 'error'
        ? 'text-rose-400'
        : 'text-[#98A1AE]';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 max-w-sm rounded-xl bg-[#161B22] border border-[#2A3240] shadow-xl px-4 py-3 flex items-center gap-3 animate-toast-in"
    >
      <Icon className={`h-4 w-4 shrink-0 ${iconColor}`} />
      <span className="text-sm text-[#E5E9F0]">{toast.text}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Tutup notifikasi"
        className="ml-1 text-[#727C8A] hover:text-[#F1F3F5] transition-colors shrink-0 cursor-pointer"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
