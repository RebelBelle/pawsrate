import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { Toast as BootstrapToast } from 'bootstrap/dist/js/bootstrap.bundle.min.js';

export interface ToastMessage {
  id: number;
  message: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

// The element stays mounted so Bootstrap can finish its transitions.
export const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  const [shownToast, setShownToast] = useState(toast);
  const toastRef = useRef<HTMLDivElement>(null);
  const currentId = useRef<number | undefined>(undefined);
  const hidingId = useRef<number | undefined>(undefined);
  const previousFocus = useRef<HTMLElement | null>(null);

  // Keeps the last message visible while the toast slides away.
  if (toast && toast !== shownToast) setShownToast(toast);

  const dismiss = useCallback(() => {
    if (!toastRef.current) return;

    BootstrapToast.getOrCreateInstance(toastRef.current).hide();
  }, []);

  useEffect(() => {
    const element = toastRef.current;
    if (!element) return;

    const handleHide = () => {
      hidingId.current = currentId.current;
      if (element.contains(document.activeElement)) {
        previousFocus.current?.focus();
      }
    };

    const handleHidden = () => {
      // A newer message arrived while the last one was sliding away.
      if (
        currentId.current !== undefined &&
        currentId.current !== hidingId.current
      ) {
        BootstrapToast.getOrCreateInstance(element).show();
        return;
      }
      onDismiss();
    };

    element.addEventListener('hide.bs.toast', handleHide);
    element.addEventListener('hidden.bs.toast', handleHidden);
    return () => {
      element.removeEventListener('hide.bs.toast', handleHide);
      element.removeEventListener('hidden.bs.toast', handleHidden);
    };
  }, [onDismiss]);

  useEffect(() => {
    if (!toastRef.current) return;

    currentId.current = toast?.id;
    // The timer line decides when to hide, so it can pause and continue.
    const instance = BootstrapToast.getOrCreateInstance(toastRef.current, {
      autohide: false,
    });
    if (toast) instance.show();
    else dismiss();
  }, [dismiss, toast]);

  return (
    <div className="toast-container position-fixed bottom-0 end-0 p-3">
      <p className="visually-hidden" role="status">
        {toast && <span key={toast.id}>{toast.message}</span>}
      </p>
      <div
        ref={toastRef}
        className="toast fade text-bg-dark border-0 overflow-hidden"
        onFocus={(event) => {
          previousFocus.current = event.relatedTarget as HTMLElement | null;
        }}>
        <div className="d-flex align-items-center">
          <div
            className="toast-body d-flex align-items-center gap-3"
            aria-hidden="true">
            <span className="toast-icon bg-success rounded-circle">
              <Check size={16} strokeWidth={3} />
            </span>
            {shownToast?.message}
          </div>
          <button
            type="button"
            className="btn-close btn-close-white p-2 me-2 ms-auto"
            onClick={dismiss}
            aria-label="Dismiss Message"></button>
        </div>
        <span
          key={shownToast?.id}
          className="toast-timer bg-success"
          onAnimationEnd={dismiss}
        />
      </div>
    </div>
  );
};
