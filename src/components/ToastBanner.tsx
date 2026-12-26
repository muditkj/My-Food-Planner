import React from 'react';
import { Check, AlertCircle, Info, X } from 'lucide-react';
import type { ToastMessage } from '../store/useAppStore';

interface ToastBannerProps {
  toast: ToastMessage | null;
  dismissLabel: string;
  onDismiss: () => void;
}

export const ToastBanner: React.FC<ToastBannerProps> = ({
  toast,
  dismissLabel,
  onDismiss,
}) => {
  if (!toast) return null;

  const isError = toast.tone === 'error';
  const isInfo = toast.tone === 'info';

  return (
    <div
      className="fixed bottom-20 left-4 right-4 z-50 mx-auto max-w-md lg:bottom-6 lg:left-auto lg:right-6"
      role="status"
      aria-live="polite"
    >
      <div
        className={`flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm font-medium shadow-lg ${
          isError
            ? 'bg-danger text-white'
            : isInfo
              ? 'bg-ink text-white'
              : 'bg-accent text-white'
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          {isError ? (
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : isInfo ? (
            <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span className="truncate">{toast.text}</span>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label={dismissLabel}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white/85 hover:bg-white/15 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
