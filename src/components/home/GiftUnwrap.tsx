"use client";

import * as React from "react";
import Link from "next/link";
import imageLoader from "@/lib/image-loader";
import { useSectionConfig } from "@/lib/customizer/CustomizerContext";
import { images, type ImageEntry } from "@/lib/images";
import {
  DEFAULT_GIFT_SHOP_CONFIG,
  type GiftCoverColor,
  type GiftRibbonColor,
  type GiftShopConfig,
  type GiftUnwrapSpeed,
} from "@/lib/gifting-config";
import { cn } from "@/lib/utils";

function resolveEntrySrc(entry: ImageEntry | undefined): string | null {
  if (!entry) return null;
  const isDev = process.env.NODE_ENV !== "production";
  const showSample =
    isDev || process.env.NEXT_PUBLIC_SHOW_SAMPLE_IMAGES === "true";
  return entry.src || (showSample ? entry.sampleSrc : null);
}

const COVER_BG: Record<GiftCoverColor, string> = {
  "caramel-100": "bg-caramel-100",
  "blush-100": "bg-blush-100",
  "cream-50": "bg-cream-50",
  "sand-100": "bg-sand-100",
};

const RIBBON_STYLE: Record<
  GiftRibbonColor,
  { fill: string; stroke: string; band: string; border: string }
> = {
  "blush-500": {
    fill: "#D4917F",
    stroke: "#9A4F45",
    band: "bg-blush-500",
    border: "border-blush-700",
  },
  "caramel-500": {
    fill: "#C47D44",
    stroke: "#94521F",
    band: "bg-caramel-500",
    border: "border-caramel-700",
  },
  "sage-500": {
    fill: "#8A9A68",
    stroke: "#56633A",
    band: "bg-sage-500",
    border: "border-sage-700",
  },
};

const SPEED_MULT: Record<GiftUnwrapSpeed, number> = {
  slow: 1.4,
  normal: 1,
  fast: 0.65,
};

export function GiftUnwrap() {
  const customCfg = useSectionConfig<GiftShopConfig>("gift-shop");
  const cfg = customCfg ?? DEFAULT_GIFT_SHOP_CONFIG;

  const sectionRef = React.useRef<HTMLElement>(null);
  const hasPlayedRef = React.useRef(false);
  const raf1Ref = React.useRef<number | null>(null);
  const raf2Ref = React.useRef<number | null>(null);

  // Default state without JS = "done" (unwrapped), so nothing is ever hidden
  const [phase, setPhase] = React.useState<"done" | "armed" | "playing">(
    "done"
  );
  const [reducedMotion, setReducedMotion] = React.useState(false);

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const clearRafs = React.useCallback(() => {
    if (raf1Ref.current !== null) {
      window.cancelAnimationFrame(raf1Ref.current);
      raf1Ref.current = null;
    }
    if (raf2Ref.current !== null) {
      window.cancelAnimationFrame(raf2Ref.current);
      raf2Ref.current = null;
    }
  }, []);

  React.useEffect(() => clearRafs, [clearRafs]);

  const triggerPlay = React.useCallback(() => {
    clearRafs();
    if (!cfg.wrappingOn || reducedMotion) {
      setPhase("done");
      return;
    }
    setPhase("armed");
    raf1Ref.current = window.requestAnimationFrame(() => {
      raf1Ref.current = null;
      raf2Ref.current = window.requestAnimationFrame(() => {
        raf2Ref.current = null;
        setPhase("playing");
      });
    });
  }, [clearRafs, cfg.wrappingOn, reducedMotion]);

  React.useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (!cfg.wrappingOn || reducedMotion) {
      setPhase("done");
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (
          entry.isIntersecting &&
          entry.intersectionRatio >= 0.35 &&
          !hasPlayedRef.current
        ) {
          hasPlayedRef.current = true;
          triggerPlay();
        } else if (!entry.isIntersecting) {
          clearRafs();
          hasPlayedRef.current = false;
          if (cfg.wrappingOn && !reducedMotion) {
            setPhase("armed");
          }
        }
      },
      { threshold: [0, 0.35] }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [cfg.wrappingOn, clearRafs, reducedMotion, triggerPlay]);

  React.useEffect(() => {
    const handleReplay = () => {
      hasPlayedRef.current = true;
      triggerPlay();
    };
    window.addEventListener("cm-gift-replay", handleReplay);
    return () => window.removeEventListener("cm-gift-replay", handleReplay);
  }, [triggerPlay]);

  const desktopEntry = images[cfg.imageKey] as ImageEntry | undefined;
  const phoneEntry = images[cfg.phoneImageKey] as ImageEntry | undefined;
  const desktopRaw = resolveEntrySrc(desktopEntry);
  const phoneRaw = resolveEntrySrc(phoneEntry) ?? desktopRaw;

  const desktopUrl = desktopRaw
    ? imageLoader({ src: desktopRaw, width: 1600, quality: 60 })
    : null;
  const phoneUrl = phoneRaw
    ? imageLoader({ src: phoneRaw, width: 828, quality: 60 })
    : null;

  const isArmed = phase === "armed";
  const isPlaying = phase === "playing";
  const showWrapping =
    cfg.wrappingOn && !reducedMotion && (isArmed || isPlaying);

  const m = SPEED_MULT[cfg.unwrapSpeed];
  const ms = (val: number) => `${Math.round(val * m)}ms`;

  const ribbon = RIBBON_STYLE[cfg.ribbonColor];
  const overlayBottom = cfg.overlayStrength / 100;
  const overlayTop = Math.round((cfg.overlayStrength / 70) * 20) / 100;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="gift-shop-heading"
      style={
        {
          "--gift-height-vh": `${cfg.sectionHeightVh}vh`,
          "--gift-title-desktop": `${cfg.titleSizeDesktop}px`,
          "--gift-title-phone": `${cfg.titleSizePhone}px`,
        } as React.CSSProperties
      }
      className="cm-gift-section relative w-full overflow-hidden bg-cocoa-900 flex items-center justify-center"
    >
      {/* Background Photo */}
      {desktopUrl ? (
        <picture className="absolute inset-0 block w-full h-full">
          {phoneUrl && (
            <source media="(max-width: 767px)" srcSet={phoneUrl} />
          )}
          <img
            src={desktopUrl}
            alt={desktopEntry?.alt ?? "A gift box tied with a soft ribbon"}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
            style={{ objectPosition: `${cfg.focusX}% ${cfg.focusY}%` }}
          />
        </picture>
      ) : null}

      {/* Cocoa Gradient Overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `linear-gradient(to top, rgba(69, 33, 4, ${overlayBottom}) 0%, rgba(69, 33, 4, ${overlayTop}) 100%)`,
        }}
      />

      {/* Foreground Text */}
      <div className="relative z-10 w-full max-w-[34rem] mx-auto px-6 py-12 text-center text-cream-50 flex flex-col items-center">
        <p
          className="font-body font-semibold text-[12px] uppercase tracking-[0.2em] text-blush-100"
          style={{
            opacity: isArmed ? 0 : 1,
            transform: isArmed ? "translateY(16px)" : "translateY(0)",
            transition:
              isPlaying && !reducedMotion
                ? `opacity ${ms(800)} ease ${ms(1200)}, transform ${ms(800)} ease ${ms(1200)}`
                : undefined,
          }}
        >
          {cfg.label}
        </p>

        <h2
          id="gift-shop-heading"
          className="cm-gift-title font-heading [font-variation-settings:'SOFT'_75] font-medium text-cream-50 leading-[1.1] mt-[12px] mb-[14px]"
          style={{
            opacity: isArmed ? 0 : 1,
            transform: isArmed ? "translateY(16px)" : "translateY(0)",
            transition:
              isPlaying && !reducedMotion
                ? `opacity ${ms(800)} ease ${ms(1300)}, transform ${ms(800)} ease ${ms(1300)}`
                : undefined,
          }}
        >
          {cfg.title}
        </h2>

        <p
          className="font-body font-normal text-[15px] md:text-[17px] leading-[1.7] text-cream-50"
          style={{
            opacity: isArmed ? 0 : 1,
            transform: isArmed ? "translateY(16px)" : "translateY(0)",
            transition:
              isPlaying && !reducedMotion
                ? `opacity ${ms(800)} ease ${ms(1400)}, transform ${ms(800)} ease ${ms(1400)}`
                : undefined,
          }}
        >
          {cfg.line}
        </p>

        <div
          className="mt-5 flex flex-wrap items-center justify-center gap-x-[24px] gap-y-2"
          style={{
            opacity: isArmed ? 0 : 1,
            transform: isArmed ? "translateY(16px)" : "translateY(0)",
            transition:
              isPlaying && !reducedMotion
                ? `opacity ${ms(800)} ease ${ms(1500)}, transform ${ms(800)} ease ${ms(1500)}`
                : undefined,
          }}
        >
          <Link
            href={cfg.link1Href}
            className="min-h-[44px] inline-flex items-center font-body font-semibold text-[13px] uppercase tracking-[0.12em] text-cream-50 underline underline-offset-4 hover:text-blush-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream-50 focus-visible:ring-offset-2 focus-visible:ring-offset-cocoa-900 rounded-pill px-1"
          >
            {cfg.link1Text}
          </Link>
          <Link
            href={cfg.link2Href}
            className="min-h-[44px] inline-flex items-center font-body font-semibold text-[13px] uppercase tracking-[0.12em] text-cream-50 underline underline-offset-4 hover:text-blush-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream-50 focus-visible:ring-offset-2 focus-visible:ring-offset-cocoa-900 rounded-pill px-1"
          >
            {cfg.link2Text}
          </Link>
        </div>

        <div
          className="mt-[24px]"
          style={{
            opacity: isArmed ? 0 : 1,
            transform: isArmed ? "translateY(16px)" : "translateY(0)",
            transition:
              isPlaying && !reducedMotion
                ? `opacity ${ms(800)} ease ${ms(1600)}, transform ${ms(800)} ease ${ms(1600)}`
                : undefined,
          }}
        >
          <Link
            href={cfg.buttonHref}
            className="min-h-[48px] px-[32px] rounded-pill bg-cream-50 text-cocoa-900 font-body font-semibold text-[13px] uppercase tracking-[0.12em] inline-flex items-center justify-center hover:bg-cocoa-700 hover:text-cream-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream-50 focus-visible:ring-offset-2 focus-visible:ring-offset-cocoa-900"
          >
            {cfg.buttonText}
          </Link>
        </div>
      </div>

      {/* Decorative Wrapping Layer (armed/playing only; absent without JS or reduced motion) */}
      {showWrapping && (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-20 pointer-events-none select-none overflow-hidden"
        >
          {/* Cover layer */}
          <div
            className={cn("absolute inset-0", COVER_BG[cfg.coverColor])}
            style={{
              opacity: isPlaying ? 0 : 1,
              transition: isPlaying
                ? `opacity ${ms(800)} ease ${ms(700)}`
                : undefined,
            }}
          />

          {/* Horizontal Ribbon */}
          <div
            className={cn(
              "absolute left-0 right-0 top-1/2 h-[20px] md:h-[28px] border-y",
              ribbon.band,
              ribbon.border
            )}
            style={{
              transform: isPlaying
                ? "translateY(-50%) translateX(110%)"
                : "translateY(-50%) translateX(0)",
              transition: isPlaying
                ? `transform ${ms(1100)} cubic-bezier(.7,0,.2,1) ${ms(250)}`
                : undefined,
            }}
          />

          {/* Vertical Ribbon */}
          <div
            className={cn(
              "absolute top-0 bottom-0 left-1/2 w-[20px] md:w-[28px] border-x",
              ribbon.band,
              ribbon.border
            )}
            style={{
              transform: isPlaying
                ? "translateX(-50%) translateY(-110%)"
                : "translateX(-50%) translateY(0)",
              transition: isPlaying
                ? `transform ${ms(1100)} cubic-bezier(.7,0,.2,1) ${ms(250)}`
                : undefined,
            }}
          />

          {/* Center SVG Bow */}
          <svg
            viewBox="0 0 120 120"
            className="absolute top-1/2 left-1/2 w-[84px] h-[84px] md:w-[120px] md:h-[120px]"
            style={{
              opacity: isPlaying ? 0 : 1,
              transform: isPlaying
                ? "translate(-50%, -50%) scale(0.6)"
                : "translate(-50%, -50%) scale(1)",
              transition: isPlaying
                ? `opacity ${ms(500)} ease 0ms, transform ${ms(500)} ease 0ms`
                : undefined,
            }}
          >
            {/* Left & Right Tails */}
            <path
              d="M54 62 L32 98 L45 92 L58 66 Z"
              fill={ribbon.fill}
              stroke={ribbon.stroke}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M66 62 L88 98 L75 92 L62 66 Z"
              fill={ribbon.fill}
              stroke={ribbon.stroke}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Left Loop */}
            <path
              d="M54 56 C38 30, 12 34, 16 54 C19 68, 40 66, 54 60 Z"
              fill={ribbon.fill}
              stroke={ribbon.stroke}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Right Loop */}
            <path
              d="M66 56 C82 30, 108 34, 104 54 C101 68, 80 66, 66 60 Z"
              fill={ribbon.fill}
              stroke={ribbon.stroke}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Center Knot */}
            <rect
              x="51"
              y="49"
              width="18"
              height="18"
              rx="6"
              fill={ribbon.fill}
              stroke={ribbon.stroke}
              strokeWidth="2"
            />
          </svg>
        </div>
      )}

      <style>{`
        .cm-gift-section {
          height: max(78vh, 520px);
        }
        @media (min-width: 768px) {
          .cm-gift-section {
            height: min(var(--gift-height-vh), 760px);
          }
        }
        .cm-gift-title {
          font-size: var(--gift-title-phone);
        }
        @media (min-width: 768px) {
          .cm-gift-title {
            font-size: var(--gift-title-desktop);
          }
        }
      `}</style>
    </section>
  );
}
