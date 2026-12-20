import { useCallback, useRef, useState } from 'react';
import { ToastContext } from './useToast';
import { AlertCircleIcon, CheckCircleIcon, XIcon } from '../components/Icons';

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const idCounter = useRef(0);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback((type, text, title = '') => {
    idCounter.current += 1;
    const id = idCounter.current;
    setToasts((prev) => [...prev, { id, type, text, title }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0 pointer-events-none"
      >
        {toasts.map((toast) => {
          const isSuccess = toast.type === 'success';
          return (
            <div
              key={toast.id}
              className={`pointer-events-auto animate-toast-in relative overflow-hidden rounded-lg border border-l-4 bg-white shadow-lg ${
                isSuccess
                  ? 'border-[#E5E0D7] border-l-[#166534]'
                  : 'border-[#E5E0D7] border-l-[#C8331D]'
              }`}
            >
              <div className="flex items-start gap-3 px-4 py-3.5">
                <span
                  className={`mt-0.5 shrink-0 ${
                    isSuccess ? 'text-[#166534]' : 'text-[#C8331D]'
                  }`}
                >
                  {isSuccess ? (
                    <CheckCircleIcon className="h-4 w-4" />
                  ) : (
                    <AlertCircleIcon className="h-4 w-4" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  {toast.title && (
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#1C1917]">
                      {toast.title}
                    </p>
                  )}
                  <p className="text-sm text-[#44403C]">{toast.text}</p>
                </div>
                <button
                  type="button"
                  onClick={() => dismiss(toast.id)}
                  aria-label="Dismiss notification"
                  className="rounded p-0.5 text-[#78716C] transition hover:bg-[#F5F2EC] hover:text-[#1C1917] active:scale-95"
                >
                  <XIcon className="h-4 w-4" />
                </button>
              </div>
              <div
                className={`toast-progress-bar h-[2px] w-full ${
                  isSuccess ? 'bg-[#166534]/45' : 'bg-[#C8331D]/45'
                }`}
              />
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
