"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

export type ToastTone = "success" | "info" | "error";

interface Toast {
  id: number;
  message: string;
  tone: ToastTone;
}

type Notify = (message: string, tone?: ToastTone) => void;

const ToastContext = createContext<Notify>(() => {});

const DURATION_MS = 4000;
const MAX_TOASTS = 3;

const TONE: Record<ToastTone, { ring: string; icon: ReactNode }> = {
  success: {
    ring: "border-hl-gold/60",
    icon: <path d="M5 12.5l4.2 4.2L19 7" />,
  },
  info: {
    ring: "border-hl-mystic/60",
    icon: <path d="M12 8h.01M11 12h1v5h1" />,
  },
  error: {
    ring: "border-red-400/60",
    icon: <path d="M12 7v6M12 17h.01" />,
  },
};

/** Small, unobtrusive notifications for finished actions, announced to screen readers. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: number) => {
    setToasts((list) => list.filter((t) => t.id !== id));
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
  }, []);

  const notify = useCallback<Notify>(
    (message, tone = "success") => {
      const id = ++nextId.current;
      setToasts((list) => [...list.slice(-(MAX_TOASTS - 1)), { id, message, tone }]);
      timers.current.set(
        id,
        setTimeout(() => dismiss(id), DURATION_MS),
      );
    },
    [dismiss],
  );

  useEffect(() => {
    const map = timers.current;
    return () => map.forEach((timer) => clearTimeout(timer));
  }, []);

  const value = useMemo(() => notify, [notify]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        role="status"
        aria-live="polite"
        aria-label="Notifications"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] flex flex-col items-center gap-2 sm:inset-x-auto sm:right-6 sm:items-end"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            data-testid="toast"
            className={`pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-lg border bg-hl-purple-dark/95 px-4 py-3 text-sm text-hl-text shadow-[0_8px_30px_rgba(0,0,0,0.5),0_0_20px_rgba(155,114,200,0.2)] backdrop-blur-md [animation:toast-in_0.25s_ease-out_both] ${TONE[t.tone].ring}`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-hl-gold-glow" aria-hidden="true">
              <circle cx="12" cy="12" r="9.5" strokeWidth="1.4" opacity="0.6" />
              {TONE[t.tone].icon}
            </svg>
            <span className="min-w-0 flex-1">{t.message}</span>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss notification"
              className="-mr-1 rounded px-1.5 text-lg leading-none text-hl-text-muted hover:text-hl-text"
            >
              &times;
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): Notify {
  return useContext(ToastContext);
}
