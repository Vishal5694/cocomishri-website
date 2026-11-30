"use client";

import * as React from "react";
import Link from "next/link";
import imageLoader from "@/lib/image-loader";
import { useSectionConfig } from "@/lib/customizer/CustomizerContext";
import { images, type ImageEntry, type ImageKey } from "@/lib/images";
import { cn } from "@/lib/utils";

export type PhotoPairBg =
  | "sand-100"
  | "cream-50"
  | "blush-100"
  | "caramel-100"
  | "sage-100";

export type PhotoPairPhoneLayout = "side-by-side" | "stacked";
export type PhotoPairTextPosition = "over" | "under";

export interface PhotoPairConfig {
  id: string;
  srTitle: string;
  background: PhotoPairBg;
  textPosition: PhotoPairTextPosition;
  tile1LinkText: string;
  tile1AriaLabel: string;
  tile1Label: string;
  tile1Title: string;
  tile1Line: string;
  tile1Href: string;
  tile1ImageKey: ImageKey;
  tile1PhoneImageKey: ImageKey;
  tile1FocusX: number;
  tile1FocusY: number;
  tile2LinkText: string;
  tile2AriaLabel: string;
  tile2Label: string;
  tile2Title: string;
  tile2Line: string;
  tile2Href: string;
  tile2ImageKey: ImageKey;
  tile2PhoneImageKey: ImageKey;
  tile2FocusX: number;
  tile2FocusY: number;
  gradientStrength: number;
  cornerRadius: number;
  cornerStyle?: "arch" | "rounded";
  phoneLayout: PhotoPairPhoneLayout;
  gap: number;
  stampOn?: boolean;
  stampText?: string;
  bigWordsOn?: boolean;
  bigWordsOpacity?: number;
  bigWordsColorGirls?: string;
  bigWordsColorBoys?: string;
  animationOn: boolean;
}

const BIG_WORD_HEX: Record<string, string> = {
  "blush-700": "#9A4F45",
  "caramel-700": "#94521F",
  "sage-700": "#56633A",
  "cocoa-700": "#6B4A35",
  "cream-50": "#FCF8F2",
};

export const PHOTO_PAIR_BG_HEX: Record<PhotoPairBg, string> = {
  "sand-100": "#F4EADD",
  "cream-50": "#FCF8F2",
  "blush-100": "#F8E6DF",
  "caramel-100": "#F7E8D8",
  "sage-100": "#EEF0DF",
};

export const PHOTO_PAIR_LABEL_HEX: Record<PhotoPairBg, string> = {
  "sand-100": "#6B4A35",
  "cream-50": "#6B4A35",
  "blush-100": "#9A4F45",
  "caramel-100": "#94521F",
  "sage-100": "#56633A",
};

function resolveEntrySrc(entry: ImageEntry | undefined): string | null {
  if (!entry) return null;
  const isDev = process.env.NODE_ENV !== "production";
  const showSample =
    isDev || process.env.NEXT_PUBLIC_SHOW_SAMPLE_IMAGES === "true";
  return entry.src || (showSample ? entry.sampleSrc : null);
}

export function PhotoPair({
  defaultConfig,
  useCustomizerConfig = false,
}: {
  defaultConfig: PhotoPairConfig;
  useCustomizerConfig?: boolean;
}) {
  const customCfg = useSectionConfig<PhotoPairConfig>(defaultConfig.id);
  const cfg = (useCustomizerConfig ? customCfg : null) ?? defaultConfig;

  const sectionRef = React.useRef<HTMLElement>(null);
  const hasPlayedRef = React.useRef(false);
  const raf1Ref = React.useRef<number | null>(null);
  const raf2Ref = React.useRef<number | null>(null);

  const [phase, setPhase] = React.useState<"done" | "armed" | "playing">(
    "done"
  );
  const [isInView, setIsInView] = React.useState(false);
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
    if (!cfg.animationOn || reducedMotion) {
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
  }, [clearRafs, cfg.animationOn, reducedMotion]);

  React.useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (!cfg.animationOn || reducedMotion) {
      setPhase("done");
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
        if (
          cfg.animationOn &&
          !reducedMotion &&
          entry.isIntersecting &&
          entry.intersectionRatio >= 0.25 &&
          !hasPlayedRef.current
        ) {
          hasPlayedRef.current = true;
          triggerPlay();
        } else if (!entry.isIntersecting) {
          clearRafs();
          hasPlayedRef.current = false;
          if (cfg.animationOn && !reducedMotion) {
            setPhase("armed");
          }
        }
      },
      { threshold: [0, 0.25] }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [cfg.animationOn, clearRafs, reducedMotion, triggerPlay]);

  const isArmed = phase === "armed";
  const isPlaying = phase === "playing";
  const headingId = `${cfg.id}-heading`;

  const tiles = [
    {
      key: "tile-1",
      linkText: cfg.tile1LinkText,
      ariaLabel: cfg.tile1AriaLabel,
      label: cfg.tile1Label,
      title: cfg.tile1Title,
      line: cfg.tile1Line,
      href: cfg.tile1Href,
      imageKey: cfg.tile1ImageKey,
      phoneImageKey: cfg.tile1PhoneImageKey,
      focusX: cfg.tile1FocusX,
      focusY: cfg.tile1FocusY,
      delayMs: 150,
    },
    {
      key: "tile-2",
      linkText: cfg.tile2LinkText,
      ariaLabel: cfg.tile2AriaLabel,
      label: cfg.tile2Label,
      title: cfg.tile2Title,
      line: cfg.tile2Line,
      href: cfg.tile2Href,
      imageKey: cfg.tile2ImageKey,
      phoneImageKey: cfg.tile2PhoneImageKey,
      focusX: cfg.tile2FocusX,
      focusY: cfg.tile2FocusY,
      delayMs: 300,
    },
  ];

  const isSideBySidePhone = cfg.phoneLayout === "side-by-side";
  const isArch = cfg.cornerStyle === "arch";
  const bigWordsOpacity = Math.max(
    0.06,
    Math.min(1, cfg.bigWordsOpacity ?? 0.35)
  );
  const girlsWordHex =
    (cfg.bigWordsColorGirls && BIG_WORD_HEX[cfg.bigWordsColorGirls]) ||
    PHOTO_PAIR_LABEL_HEX[cfg.background];
  const boysWordHex =
    (cfg.bigWordsColorBoys && BIG_WORD_HEX[cfg.bigWordsColorBoys]) ||
    PHOTO_PAIR_LABEL_HEX[cfg.background];
  const stampText = `${(cfg.stampText ?? "").slice(0, 40)} `;
  const stampCircleId = `${cfg.id}-stamp-circle`;
  const stampRunning = isInView && !reducedMotion && !isArmed;

  return (
    <section
      ref={sectionRef}
      aria-labelledby={headingId}
      style={
        {
          backgroundColor: PHOTO_PAIR_BG_HEX[cfg.background],
          "--pp-gap-d": `${cfg.gap}px`,
          "--pp-gap-m": isSideBySidePhone ? "12px" : "16px",
          "--pp-bw-op-d": isArmed ? 0 : bigWordsOpacity,
          "--pp-bw-op-m": isArmed ? 0 : 0.3,
        } as React.CSSProperties
      }
      className="relative w-full overflow-hidden px-[16px] md:px-6 pt-[56px] pb-[64px] md:pt-[96px] md:pb-[104px]"
    >
      {/* Big Decorative Words */}
      {cfg.bigWordsOn && (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1] pointer-events-none select-none overflow-hidden"
        >
          <span
            className="absolute top-3 left-3 md:top-5 md:left-[2%] font-heading [font-variation-settings:'SOFT'_75] font-medium leading-none text-[64px] md:text-[clamp(80px,13vw,200px)] opacity-[var(--pp-bw-op-m)] md:opacity-[var(--pp-bw-op-d)]"
            style={{
              color: girlsWordHex,
              transition:
                isPlaying && !reducedMotion ? "opacity 1s ease 0ms" : undefined,
            }}
          >
            {cfg.tile1Label || "Girls"}
          </span>
          <span
            className="absolute bottom-[12px] right-3 md:bottom-[24px] md:right-[2%] font-heading [font-variation-settings:'SOFT'_75] font-medium leading-[1.1] pb-[0.06em] text-[64px] md:text-[clamp(80px,13vw,200px)] opacity-[var(--pp-bw-op-m)] md:opacity-[var(--pp-bw-op-d)]"
            style={{
              color: boysWordHex,
              transition:
                isPlaying && !reducedMotion ? "opacity 1s ease 0ms" : undefined,
            }}
          >
            {cfg.tile2Label || "Boys"}
          </span>
        </div>
      )}

      <div className="relative z-[2] mx-auto max-w-[1100px]">
        <h2 id={headingId} className="sr-only">
          {cfg.srTitle}
        </h2>

        <div className="relative">
          <div
            className={cn(
              "grid gap-[var(--pp-gap-m)] md:gap-[var(--pp-gap-d)]",
              cfg.phoneLayout === "stacked"
                ? "grid-cols-1 md:grid-cols-2"
                : "grid-cols-2"
            )}
          >
            {tiles.map((tile) => {
              const desktopEntry = images[tile.imageKey] as
                | ImageEntry
                | undefined;
              const phoneEntry = images[tile.phoneImageKey] as
                | ImageEntry
                | undefined;
              const desktopRaw = resolveEntrySrc(desktopEntry);
              const phoneRaw = resolveEntrySrc(phoneEntry) ?? desktopRaw;
              const desktopUrl = desktopRaw
                ? imageLoader({ src: desktopRaw, width: 900, quality: 60 })
                : null;
              const phoneUrl = phoneRaw
                ? imageLoader({ src: phoneRaw, width: 480, quality: 60 })
                : null;

              const isOverlay = cfg.textPosition === "over";
              const stop0 = cfg.gradientStrength / 100;
              const stop28 = isOverlay
                ? Math.min(0.88, (cfg.gradientStrength * (70 / 82)) / 100)
                : 0;

              return (
                <div
                  key={tile.key}
                  style={{
                    opacity: isArmed ? 0 : 1,
                    transform: isArmed ? "translateY(24px)" : "translateY(0)",
                    transition:
                      isPlaying && !reducedMotion
                        ? `opacity 0.9s ease ${tile.delayMs}ms, transform 0.9s ease ${tile.delayMs}ms`
                        : undefined,
                  }}
                >
                  <Link
                    href={tile.href}
                    aria-label={tile.ariaLabel}
                    className="group relative block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-900 focus-visible:ring-offset-4"
                  >
                    <div
                      className={cn(
                        "relative w-full overflow-hidden bg-caramel-100",
                        isArch ? "aspect-[3/4]" : "aspect-[4/5]"
                      )}
                      style={{
                        borderRadius: isArch
                          ? "999px 999px 24px 24px"
                          : `${cfg.cornerRadius}px`,
                      }}
                    >
                      {desktopUrl ? (
                        <picture className="block w-full h-full">
                          {phoneUrl && (
                            <source
                              media="(max-width: 767px)"
                              srcSet={phoneUrl}
                            />
                          )}
                          <img
                            src={desktopUrl}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] md:group-hover:scale-[1.07]"
                            style={{
                              objectPosition: `${tile.focusX}% ${tile.focusY}%`,
                            }}
                          />
                        </picture>
                      ) : null}

                      {/* Bottom Scrim */}
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 pointer-events-none"
                        style={{
                          background: isOverlay
                            ? `linear-gradient(to top, rgba(69, 33, 4, ${stop0.toFixed(2)}) 0%, rgba(69, 33, 4, ${stop28.toFixed(2)}) 28%, rgba(69, 33, 4, 0) 60%)`
                            : `linear-gradient(to top, rgba(69, 33, 4, ${stop0.toFixed(2)}) 0%, rgba(69, 33, 4, 0) 40%)`,
                        }}
                      />

                      {/* Overlay Text Block (Over Photo) */}
                      {isOverlay ? (
                        <div className="absolute bottom-0 inset-x-0 px-3 pb-4 md:px-7 md:pb-8 text-center text-cream-50 pointer-events-none">
                          {tile.label && (
                            <p className="font-body font-semibold text-[10px] md:text-[12px] uppercase tracking-[0.18em] text-blush-100 mb-1.5 md:mb-[10px]">
                              {tile.label}
                            </p>
                          )}
                          {tile.title && (
                            <h3 className="font-heading [font-variation-settings:'SOFT'_75] font-medium text-[18px] md:text-[30px] leading-[1.15] text-cream-50 mb-2 md:mb-[10px]">
                              {tile.title}
                            </h3>
                          )}
                          {tile.line && (
                            <p className="hidden md:block font-body font-normal text-[15px] leading-[1.6] text-cream-50 max-w-[22rem] mx-auto mb-[18px]">
                              {tile.line}
                            </p>
                          )}
                          <span className="inline-block font-body font-semibold text-[12px] md:text-[15px] uppercase tracking-[0.12em] text-cream-50 underline underline-offset-[5px] decoration-1 md:group-hover:decoration-2 transition-all">
                            {tile.linkText}
                          </span>
                        </div>
                      ) : (
                        <span className="absolute bottom-[20px] md:bottom-[32px] inset-x-0 text-center pointer-events-none">
                          <span className="inline-block font-body font-semibold text-[12px] md:text-[15px] uppercase tracking-[0.12em] text-cream-50 underline underline-offset-[5px] decoration-1 md:group-hover:decoration-2 transition-all">
                            {tile.linkText}
                          </span>
                        </span>
                      )}
                    </div>
                  </Link>

                  {/* Text Block Below Photo (only when textPosition === "under") */}
                  {!isOverlay && (tile.label || tile.title || tile.line) && (
                    <div className="pt-4 md:pt-7 px-1 text-center flex flex-col items-center">
                      {tile.label && (
                        <p
                          className="font-body font-semibold text-[12px] uppercase tracking-[0.18em] mb-[10px]"
                          style={{ color: PHOTO_PAIR_LABEL_HEX[cfg.background] }}
                        >
                          {tile.label}
                        </p>
                      )}
                      {tile.title && (
                        <h3 className="font-heading [font-variation-settings:'SOFT'_75] font-medium text-cocoa-900 text-[20px] md:text-[30px] leading-[1.15] mb-[10px]">
                          {tile.title}
                        </h3>
                      )}
                      {tile.line && (
                        <p className="font-body font-normal text-cocoa-700 text-[13px] md:text-[15px] leading-[1.7] max-w-[24rem] mx-auto">
                          {tile.line}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Spinning Stamp (centre between the two arches) */}
          {cfg.stampOn && (
            <div
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none select-none"
            >
              <div
                style={{
                  opacity: isArmed ? 0 : 1,
                  transform: isArmed ? "scale(0.8)" : "scale(1)",
                  transition:
                    isPlaying && !reducedMotion
                      ? "opacity 0.6s ease 450ms, transform 0.6s ease 450ms"
                      : undefined,
                }}
              >
                <div className="relative size-[72px] md:size-[120px] rounded-full bg-cream-50 shadow-[0_8px_24px_rgba(69,33,4,0.12)] flex items-center justify-center">
                  <svg
                    viewBox="0 0 100 100"
                    className="w-full h-full"
                    style={{
                      animation: !reducedMotion
                        ? "cm-pair-stamp-spin 16s linear infinite"
                        : undefined,
                      animationPlayState: stampRunning ? "running" : "paused",
                    }}
                  >
                    <defs>
                      <path
                        id={stampCircleId}
                        d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
                      />
                    </defs>
                    <text
                      fill="#452104"
                      fontSize="8.2"
                      fontWeight="600"
                      letterSpacing="2"
                      className="font-body uppercase"
                    >
                      <textPath href={`#${stampCircleId}`} startOffset="0%">
                        {stampText}
                      </textPath>
                    </text>
                  </svg>

                  {/* Centre 4-point sparkle */}
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="absolute size-[14px] md:size-[22px]"
                  >
                    <path
                      d="M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2Z"
                      fill="#D27821"
                    />
                  </svg>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes cm-pair-stamp-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </section>
  );
}
