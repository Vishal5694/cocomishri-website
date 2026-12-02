"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface OtpInputProps {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  disabled?: boolean;
  hasError?: boolean;
  autoFocus?: boolean;
  focusTrigger?: number;
}

export function OtpInput({
  length = 6,
  value,
  onChange,
  onComplete,
  disabled = false,
  hasError = false,
  autoFocus = true,
  focusTrigger = 0,
}: OtpInputProps) {
  const inputRefs = React.useRef<Array<HTMLInputElement | null>>([]);
  const [focusedIndex, setFocusedIndex] = React.useState<number | null>(null);
  const completedRef = React.useRef<string>("");

  const digits = React.useMemo(() => {
    const clean = value.replace(/\D/g, "").slice(0, length);
    return Array.from({ length }, (_, idx) => clean[idx] ?? "");
  }, [value, length]);

  React.useEffect(() => {
    if (autoFocus && !disabled) {
      const timer = window.setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 60);
      return () => window.clearTimeout(timer);
    }
  }, [autoFocus, disabled, focusTrigger]);

  React.useEffect(() => {
    if (value.length < length) {
      completedRef.current = "";
    }
  }, [value, length]);

  const commitValue = (nextDigits: string[]) => {
    const joined = nextDigits.join("").slice(0, length);
    onChange(joined);
    if (joined.length === length && onComplete && completedRef.current !== joined) {
      completedRef.current = joined;
      onComplete(joined);
    }
  };

  const handleChange = (index: number, raw: string) => {
    if (disabled) return;
    const onlyDigits = raw.replace(/\D/g, "");

    if (!onlyDigits) {
      const next = [...digits];
      next[index] = "";
      commitValue(next);
      return;
    }

    // Handle paste or OS one-time-code autofill into any box
    if (onlyDigits.length > 1) {
      const next = [...digits];
      for (let offset = 0; offset < onlyDigits.length && index + offset < length; offset++) {
        next[index + offset] = onlyDigits[offset];
      }
      commitValue(next);
      const nextFocus = Math.min(index + onlyDigits.length, length - 1);
      inputRefs.current[nextFocus]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = onlyDigits[0];
    commitValue(next);

    if (index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (disabled) return;
    if (/^[0-9]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      const next = [...digits];
      next[index] = e.key;
      commitValue(next);
      if (index < length - 1) {
        inputRefs.current[index + 1]?.focus();
      }
      return;
    }
    if (e.key === "Backspace") {
      if (digits[index]) {
        e.preventDefault();
        const next = [...digits];
        next[index] = "";
        commitValue(next);
      } else if (index > 0) {
        e.preventDefault();
        const next = [...digits];
        next[index - 1] = "";
        commitValue(next);
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < length - 1) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (
    index: number,
    e: React.ClipboardEvent<HTMLInputElement>
  ) => {
    if (disabled) return;
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;
    e.preventDefault();
    const next = [...digits];
    const start = pasted.length >= length ? 0 : index;
    for (let i = 0; i < pasted.length && start + i < length; i++) {
      next[start + i] = pasted[i];
    }
    commitValue(next);
    const targetIdx = Math.min(start + pasted.length, length - 1);
    inputRefs.current[targetIdx]?.focus();
  };

  return (
    <div className="flex items-center justify-between gap-1.5 sm:gap-2.5">
      {digits.map((digit, index) => {
        const isActive = focusedIndex === index;
        return (
          <input
            key={index}
            ref={(el) => {
              inputRefs.current[index] = el;
            }}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            maxLength={length}
            value={digit}
            disabled={disabled}
            aria-label={`Digit ${index + 1} of ${length}`}
            onChange={(e) => handleChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={(e) => handlePaste(index, e)}
            onFocus={() => {
              setFocusedIndex(index);
            }}
            onBlur={() => setFocusedIndex((prev) => (prev === index ? null : prev))}
            className={cn(
              "w-[46px] h-[54px] sm:w-[50px] sm:h-[58px] rounded-[14px] text-center font-heading text-xl font-medium text-cocoa-900 bg-white transition-colors outline-none caret-transparent selection:bg-transparent",
              isActive
                ? "border-2 border-blush-700"
                : hasError
                  ? "border border-blush-700"
                  : "border border-sand-300",
              disabled && "opacity-50 cursor-not-allowed bg-sand-100"
            )}
          />
        );
      })}
    </div>
  );
}
