"use client";

import * as React from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { dismissToast, useToastState } from "@/lib/ui/toast-store";

const AUTO_HIDE_MS = 4000;

export function Toaster() {
  const toast = useToastState();
  const [paused, setPaused] = React.useState(false);

  React.useEffect(() => {
    if (!toast || paused) return;
    const timer = window.setTimeout(() => {
      dismissToast();
    }, AUTO_HIDE_MS);
    return () => window.clearTimeout(timer);
  }, [toast, paused]);

  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="fixed bottom-[calc(var(--toast-offset,88px)+env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 md:bottom-auto md:left-auto md:translate-x-0 md:top-[84px] md:right-6 z-[65] max-w-[calc(100vw-32px)] sm:max-w-[380px] bg-cocoa-900 text-cream-50 rounded-[12px] shadow-lg px-4 py-2.5 flex items-center gap-3 font-body text-[14px] motion-reduce:transition-none"
    >
      <span className="leading-snug whitespace-nowrap">{toast.message}</span>

      {toast.actionLabel && toast.href ? (
        <Link
          href={toast.href}
          onClick={() => dismissToast()}
          className="font-semibold underline underline-offset-2 text-cream-50 hover:text-caramel-100 whitespace-nowrap py-1 focus-visible:outline-2 focus-visible:outline-cream-50 focus-visible:outline-offset-2"
        >
          {toast.actionLabel}
        </Link>
      ) : null}

      {toast.actionLabel && toast.onAction && !toast.href ? (
        <button
          type="button"
          onClick={() => {
            toast.onAction?.();
            dismissToast();
          }}
          className="font-semibold underline underline-offset-2 text-cream-50 hover:text-caramel-100 whitespace-nowrap py-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-cream-50 focus-visible:outline-offset-2"
        >
          {toast.actionLabel}
        </button>
      ) : null}

      <button
        type="button"
        onClick={() => dismissToast()}
        aria-label="Close notification"
        className="ml-1 min-w-[32px] min-h-[32px] flex items-center justify-center rounded-full text-cream-50/80 hover:text-cream-50 hover:bg-cream-50/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-cream-50 focus-visible:outline-offset-2"
      >
        <X size={16} strokeWidth={1.75} />
      </button>
    </div>
  );
}
