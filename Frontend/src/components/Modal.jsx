import { useEffect } from 'react';
import { XIcon } from './Icons';

export default function Modal({ isOpen, onClose, title, subtitle, maxWidth = 'max-w-md', children }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        onClick={onClose}
        className="animate-backdrop-in absolute inset-0 bg-[#1C1917]/50 backdrop-blur-[1px]"
      />
      <div
        className={`relative z-10 flex w-full ${maxWidth} max-h-[90vh] animate-modal-in flex-col overflow-hidden rounded-xl border border-[#E5E0D7] bg-white shadow-2xl`}
      >
        {(title || subtitle) && (
          <div className="flex items-start justify-between gap-4 border-b border-[#E5E0D7] px-6 py-4">
            <div>
              {title && (
                <h2 className="font-display text-xl font-semibold tracking-tight text-[#1C1917]">
                  {title}
                </h2>
              )}
              {subtitle && <p className="mt-0.5 text-sm text-[#78716C]">{subtitle}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="rounded-md p-1 text-[#78716C] transition hover:bg-[#F5F2EC] hover:text-[#1C1917] active:scale-95"
            >
              <XIcon className="h-5 w-5" />
            </button>
          </div>
        )}
        <div className="overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
}
