import { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'info', duration = 4500) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      if (duration > 0) {
        window.setTimeout(() => {
          dismissToast(id);
        }, duration);
      }
      return id;
    },
    [dismissToast]
  );

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}
      <div
        role="region"
        aria-label="Notifications"
        aria-live="polite"
        className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[min(92vw,24rem)] flex-col gap-2"
      >
        {toasts.map((toast) => {
          const styles =
            toast.type === 'success'
              ? {
                  border: 'border-emerald-200 dark:border-emerald-500/35',
                  icon: (
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                  ),
                }
              : toast.type === 'error'
                ? {
                    border: 'border-red-200 dark:border-rose-500/35',
                    icon: (
                      <AlertCircle
                        className="h-4 w-4 shrink-0 text-red-600 dark:text-rose-400"
                        aria-hidden="true"
                      />
                    ),
                  }
                : {
                    border: 'border-[#E2E8F0] dark:border-cyan-400/30',
                    icon: (
                      <Info
                        className="h-4 w-4 shrink-0 text-[#2563EB] dark:text-cyan-400"
                        aria-hidden="true"
                      />
                    ),
                  };

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border ${styles.border} bg-white/95 px-4 py-3 text-sm text-[#0F172A] shadow-card-hover backdrop-blur-md dark:bg-slate-900/90 dark:text-slate-100`}
            >
              <div className="mt-0.5">{styles.icon}</div>
              <p className="flex-1 leading-snug">{toast.message}</p>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="rounded-md p-1 text-[#64748B] transition hover:bg-[#F1F5F9] hover:text-[#0F172A] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
