import { useEffect, useId, useRef } from 'react';
import { AlertTriangle } from 'lucide-react';

export default function ConfirmDialog({
  open,
  title = 'Confirm action',
  message,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  destructive = true,
  loading = false,
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
      dialog.returnValue = '';
    }
  }, [open]);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog) {
      dialog.returnValue = '';
    }
    onCancel?.();
  };

  const handleCancelEvent = (e) => {
    if (loading) {
      e.preventDefault();
      return;
    }
    handleClose();
  };

  const handleBackdropClick = (e) => {
    if (loading) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const rect = dialog.getBoundingClientRect();
    const clickedOutside =
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom;
    if (clickedOutside) {
      onCancel?.();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descId}
      onCancel={handleCancelEvent}
      onClick={handleBackdropClick}
      className="m-auto w-[min(92vw,26rem)] rounded-xl border border-[#E2E8F0] bg-white p-6 text-[#0F172A] shadow-xl dark:border-slate-700/80 dark:bg-[#0F172A] dark:text-slate-100"
    >
      <div className="flex items-start gap-3.5">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${
            destructive
              ? 'border-red-200 bg-red-50 text-red-600 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400'
              : 'border-blue-200 bg-blue-50 text-[#2563EB] dark:border-cyan-400/30 dark:bg-cyan-500/10 dark:text-cyan-300'
          }`}
          aria-hidden="true"
        >
          <AlertTriangle className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 id={titleId} className="text-base font-semibold text-[#0F172A] dark:text-white">
            {title}
          </h1>
          <p id={descId} className="mt-1.5 text-sm leading-relaxed text-[#64748B] dark:text-slate-400">
            {message}
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          autoFocus
          disabled={loading}
          onClick={onCancel}
          className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-[#0F172A] transition hover:bg-[#F8FAFC] disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={onConfirm}
          className={`inline-flex min-h-[40px] items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition disabled:opacity-60 ${
            destructive
              ? 'bg-red-600 hover:bg-red-700'
              : 'bg-[#2563EB] hover:bg-[#1D4ED8]'
          }`}
        >
          {loading ? 'Processing…' : confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
