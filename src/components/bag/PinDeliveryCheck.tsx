"use client";

import * as React from "react";
import { ChevronDown, Truck } from "lucide-react";
import { cn } from "@/lib/utils";
import { bagContent } from "@/content/bag";

const pinText = bagContent.pinCheck;

const PIN_STORAGE_KEY = "cm_pin";
const PIN_REGEX = /^[1-9][0-9]{5}$/;

export interface PinDeliveryCheckProps {
  variant?: "collapsible" | "inline";
}

export function PinDeliveryCheck({
  variant = "collapsible",
}: PinDeliveryCheckProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [pin, setPin] = React.useState("");
  const [status, setStatus] = React.useState<"idle" | "valid" | "invalid">("idle");
  const pinInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (isOpen) {
      const timer = window.setTimeout(() => {
        pinInputRef.current?.focus();
      }, 20);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen]);

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(PIN_STORAGE_KEY);
      if (saved && PIN_REGEX.test(saved)) {
        setPin(saved);
        setStatus("valid");
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pin.trim();
    if (!PIN_REGEX.test(cleaned)) {
      setStatus("invalid");
      return;
    }
    setStatus("valid");
    try {
      window.localStorage.setItem(PIN_STORAGE_KEY, cleaned);
    } catch {
      // Ignore storage errors
    }
  };

  if (variant === "inline") {
    return (
      <div>
        <div className="border border-sand-300 bg-paper py-[13px] px-[12px]">
          <form onSubmit={handleSubmit} className="flex items-center gap-3">
            <input
              ref={pinInputRef}
              type="text"
              inputMode="numeric"
              maxLength={6}
              autoComplete="postal-code"
              placeholder={pinText.inlinePlaceholder}
              aria-label={pinText.inlinePlaceholder}
              value={pin}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, "").slice(0, 6);
                setPin(digits);
                if (status !== "idle") setStatus("idle");
              }}
              className="flex-1 min-w-0 bg-transparent text-[13.5px] text-cocoa-900 placeholder:text-cocoa-500 outline-none"
            />
            <button
              type="submit"
              className="shrink-0 font-body font-semibold text-[11px] tracking-[0.12em] uppercase text-cocoa-900 underline underline-offset-4 hover:text-blush-700 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
            >
              {pinText.inlineButtonLabel}
            </button>
          </form>
        </div>

        <div aria-live="polite" className="min-h-[20px] mt-1.5">
          {status === "invalid" ? (
            <p className="text-[13px] font-medium text-blush-700">
              {pinText.invalidPinMessage}
            </p>
          ) : status === "valid" ? (
            // TODO Phase 8: replace with Shiprocket serviceability + estimated date.
            <p className="text-[13px] font-medium text-sage-700">
              {pinText.validPinMessage}
            </p>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-[12px] border border-sand-300 bg-cream-50">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full min-h-[44px] px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2 rounded-[12px]"
      >
        <div className="flex items-center gap-3 min-w-0">
          <Truck
            size={18}
            strokeWidth={1.6}
            className="shrink-0 text-cocoa-900"
            aria-hidden="true"
          />
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-sm">
            <span className="font-semibold text-cocoa-900">
              {pinText.collapsibleTitle}
            </span>
            <span className="text-cocoa-700">
              {pinText.collapsibleSubtitle}
            </span>
          </div>
        </div>

        <ChevronDown
          size={18}
          strokeWidth={1.75}
          aria-hidden="true"
          className={cn(
            "shrink-0 text-cocoa-700 transition-transform duration-200 motion-reduce:transition-none",
            isOpen && "rotate-180"
          )}
        />
      </button>

      {isOpen ? (
        <div className="px-4 pb-4 pt-1 border-t border-sand-300/60 space-y-2">
          <form onSubmit={handleSubmit} className="flex flex-wrap sm:flex-nowrap gap-2 pt-2">
            <input
              ref={pinInputRef}
              type="text"
              inputMode="numeric"
              maxLength={6}
              autoComplete="postal-code"
              placeholder={pinText.collapsiblePlaceholder}
              aria-label={pinText.collapsiblePlaceholder}
              value={pin}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, "").slice(0, 6);
                setPin(digits);
                if (status !== "idle") setStatus("idle");
              }}
              className="flex-1 min-w-[160px] h-11 rounded-pill border border-sand-300 bg-white px-4 text-sm text-cocoa-900 placeholder:text-cocoa-500 outline-none focus:border-blush-700"
            />
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-pill border border-cocoa-900 text-cocoa-900 text-sm font-semibold hover:bg-cocoa-900 hover:text-cream-50 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
            >
              {pinText.collapsibleButtonLabel}
            </button>
          </form>

          <div aria-live="polite" className="min-h-[20px]">
            {status === "invalid" ? (
              <p className="text-[13px] font-medium text-blush-700">
                {pinText.invalidPinMessage}
              </p>
            ) : status === "valid" ? (
              // TODO Phase 8: replace with Shiprocket serviceability + estimated date.
              <p className="text-[13px] font-medium text-sage-700">
                {pinText.validPinMessage}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
