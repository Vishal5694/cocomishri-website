"use client";

import * as React from "react";
import Image from "next/image";
import { X } from "lucide-react";
import type { CartLine } from "@/lib/cart/cart-store";
import { bagContent } from "@/content/bag";

const sheetText = bagContent.removeSheet;

interface RemoveConfirmSheetProps {
  line: CartLine | null;
  triggerEl: HTMLElement | null;
  onClose: () => void;
  onRemove: (line: CartLine) => void;
  onMoveToWishlist: (line: CartLine) => void;
}

export function RemoveConfirmSheet({
  line,
  triggerEl,
  onClose,
  onRemove,
  onMoveToWishlist,
}: RemoveConfirmSheetProps) {
  const sheetRef = React.useRef<HTMLDivElement>(null);
  const firstButtonRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    if (!line) return;

    const focusTimer = window.setTimeout(() => {
      firstButtonRef.current?.focus();
    }, 30);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === "Tab" && sheetRef.current) {
        const focusable = Array.from(
          sheetRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      triggerEl?.focus();
    };
  }, [line, onClose, triggerEl]);

  if (!line) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-cocoa-900/30"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="remove-sheet-heading"
        className="fixed inset-x-0 bottom-[calc(136px+env(safe-area-inset-bottom))] md:inset-x-auto md:bottom-6 md:right-6 w-full md:w-[400px] bg-cream-50 rounded-t-[16px] md:rounded-[12px] border border-sand-300 shadow-[0_20px_50px_rgba(69,33,4,0.22)] p-5 space-y-4"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={sheetText.closeAriaLabel}
          className="absolute top-2.5 right-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-cocoa-700 hover:bg-sand-100 hover:text-cocoa-900 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
        >
          <X size={18} strokeWidth={1.75} />
        </button>

        <div className="flex items-start gap-3.5 pr-10">
          <div className="shrink-0 w-[56px] h-[70px] rounded-[8px] overflow-hidden bg-sand-100">
            <Image
              src={line.image}
              alt={line.name}
              width={56}
              height={70}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-1">
            <h2
              id="remove-sheet-heading"
              className="font-heading text-lg font-medium text-cocoa-900"
            >
              {sheetText.title}
            </h2>
            <p className="text-sm text-cocoa-700 leading-snug">
              {sheetText.body}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            ref={firstButtonRef}
            type="button"
            onClick={() => onRemove(line)}
            className="min-h-[44px] px-4 rounded-pill border border-cocoa-900 text-cocoa-900 font-body font-semibold text-xs tracking-[0.06em] uppercase hover:bg-sand-100 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
          >
            {sheetText.removeLabel}
          </button>

          <button
            type="button"
            onClick={() => onMoveToWishlist(line)}
            className="min-h-[44px] px-4 rounded-pill bg-cocoa-900 text-cream-50 font-body font-semibold text-xs tracking-[0.06em] uppercase hover:bg-cocoa-700 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
          >
            {sheetText.moveToWishlistLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
