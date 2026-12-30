"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { Container } from "@/components/layout/Container";
import { cn } from "@/lib/utils";
import { getContent } from "@/content";
import { HEADER_CONFIG } from "@/lib/header-config";
import { getBrandHex } from "@/lib/brand-colors";

const headerContent = getContent("siteChrome").header;

export function TopBar() {
  const cfg = HEADER_CONFIG;
  const messages = React.useMemo(
    () =>
      cfg.topBarMessages
        .filter((m) => m.enabled)
        .map((m) => siteConfig.topBarMessages[m.id])
        .filter((m): m is string => Boolean(m)),
    [cfg.topBarMessages]
  );
  const [index, setIndex] = React.useState(0);
  const [visible, setVisible] = React.useState(true);
  const [isPaused, setIsPaused] = React.useState(false);
  const [reducedMotion, setReducedMotion] = React.useState(false);
  const [isFloating, setIsFloating] = React.useState(false);
  const fadeTimer = React.useRef<number | null>(null);

  React.useEffect(() => {
    const check = () => {
      setIsFloating(
        Boolean(document.querySelector('[data-floating-header="true"]'))
      );
    };
    check();
    const raf = window.requestAnimationFrame(check);
    const observer = new MutationObserver(check);
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["data-floating-header"],
      subtree: true,
      childList: true,
    });
    return () => {
      window.cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, []);

  const safeIndex = messages.length > 0 ? index % messages.length : 0;

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const stepTo = React.useCallback(
    (nextIdx: number) => {
      if (messages.length === 0) return;
      const normalized = (nextIdx + messages.length) % messages.length;
      if (reducedMotion) {
        setIndex(normalized);
        setVisible(true);
        return;
      }
      if (fadeTimer.current !== null) {
        window.clearTimeout(fadeTimer.current);
      }
      setVisible(false);
      fadeTimer.current = window.setTimeout(() => {
        setIndex(normalized);
        setVisible(true);
        fadeTimer.current = null;
      }, 150);
    },
    [messages.length, reducedMotion]
  );

  React.useEffect(() => {
    return () => {
      if (fadeTimer.current !== null) {
        window.clearTimeout(fadeTimer.current);
      }
    };
  }, []);

  React.useEffect(() => {
    if (reducedMotion || isPaused || messages.length <= 1 || !cfg.topBarOn)
      return;
    const id = window.setInterval(() => {
      stepTo(safeIndex + 1);
    }, cfg.rotateSec * 1000);
    return () => window.clearInterval(id);
  }, [
    reducedMotion,
    isPaused,
    messages.length,
    safeIndex,
    stepTo,
    cfg.rotateSec,
    cfg.topBarOn,
  ]);

  if (!cfg.topBarOn || messages.length === 0) {
    return null;
  }

  if (isFloating) {
    const joined = messages.join(" • ");
    return (
      <div
        className="relative z-50 w-full h-[30px] bg-cocoa-900 text-cream-50 overflow-hidden flex items-center"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
      >
        <style>{`
          @keyframes cm-topbar-marquee {
            from { transform: translateX(0); }
            to { transform: translateX(-50%); }
          }
        `}</style>
        {reducedMotion ? (
          <p className="w-full text-center font-body font-bold text-[11px] uppercase tracking-[0.08em] truncate px-3">
            {messages[0]}
          </p>
        ) : (
          <div
            className="flex w-max whitespace-nowrap font-body font-bold text-[11px] uppercase tracking-[0.08em]"
            style={{
              animation: "cm-topbar-marquee 40s linear infinite",
              animationPlayState: isPaused ? "paused" : "running",
            }}
          >
            <span className="pr-8">{joined} •</span>
            <span aria-hidden="true" className="pr-8">
              {joined} •
            </span>
          </div>
        )}
      </div>
    );
  }

  const bgHex = getBrandHex(cfg.topBarBg);
  const textHex = getBrandHex(cfg.topBarText);

  return (
    <div
      className="relative z-50 w-full"
      style={{
        height: `${cfg.topBarHeight}px`,
        backgroundColor: bgHex,
        color: textHex,
      }}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
    >
      <Container className="h-full flex items-center justify-center relative">
        {cfg.topBarArrows && (
          <button
            type="button"
            onClick={() => stepTo(safeIndex - 1)}
            aria-label={headerContent.topBarPrevAriaLabel}
            style={{ color: textHex }}
            className="hidden lg:flex absolute left-4 xl:left-8 top-1/2 -translate-y-1/2 size-11 items-center justify-center rounded-pill hover:bg-sand-100/70 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
          >
            <ChevronLeft size={16} strokeWidth={1.5} />
          </button>
        )}

        <p
          aria-live="polite"
          className={cn(
            "text-[13px] font-medium leading-none text-center truncate px-2 lg:px-14 transition-opacity duration-300 ease-soft motion-reduce:transition-none",
            visible ? "opacity-100" : "opacity-0"
          )}
        >
          {messages[safeIndex]}
        </p>

        {cfg.topBarArrows && (
          <button
            type="button"
            onClick={() => stepTo(safeIndex + 1)}
            aria-label={headerContent.topBarNextAriaLabel}
            style={{ color: textHex }}
            className="hidden lg:flex absolute right-4 xl:right-8 top-1/2 -translate-y-1/2 size-11 items-center justify-center rounded-pill hover:bg-sand-100/70 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
          >
            <ChevronRight size={16} strokeWidth={1.5} />
          </button>
        )}
      </Container>
    </div>
  );
}
