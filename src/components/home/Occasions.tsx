"use client";

import * as React from "react";
import Link from "next/link";
import imageLoader from "@/lib/image-loader";
import { useSectionConfig } from "@/lib/customizer/CustomizerContext";
import { images, type ImageEntry, type ImageKey } from "@/lib/images";
import {
  DEFAULT_OCCASIONS_CONFIG,
  type OccasionsBg,
  type OccasionsConfig,
  type OccasionsCornerStyle,
} from "@/lib/occasions-config";
import { cn } from "@/lib/utils";

function resolveEntrySrc(entry: ImageEntry | undefined): string | null {
  if (!entry) return null;
  const isDev = process.env.NODE_ENV !== "production";
  const showSample =
    isDev || process.env.NEXT_PUBLIC_SHOW_SAMPLE_IMAGES === "true";
  return entry.src || (showSample ? entry.sampleSrc : null);
}

const BG_CLASS: Record<OccasionsBg, string> = {
  "sage-700": "bg-sage-700",
  "cocoa-900": "bg-cocoa-900",
  "caramel-700": "bg-caramel-700",
  "blush-700": "bg-blush-700",
};

const CORNER_CLASS: Record<OccasionsCornerStyle, string> = {
  rounded: "rounded-[24px]",
  arch: "rounded-t-[999px] rounded-b-[24px]",
  square: "rounded-none",
};

interface TileData {
  label: string;
  href: string;
  imageKey: ImageKey;
  focusX: number;
  focusY: number;
}

export function Occasions() {
  const customCfg = useSectionConfig<OccasionsConfig>("occasions");
  const cfg = customCfg ?? DEFAULT_OCCASIONS_CONFIG;

  const sectionRef = React.useRef<HTMLElement>(null);
  const trackRef = React.useRef<HTMLDivElement>(null);
  const tileRefs = React.useRef<(HTMLAnchorElement | null)[]>([]);
  const hasPlayedRef = React.useRef(false);
  const rafScrollRef = React.useRef<number | null>(null);
  const raf1Ref = React.useRef<number | null>(null);
  const raf2Ref = React.useRef<number | null>(null);

  const [phase, setPhase] = React.useState<"done" | "armed" | "playing">(
    "done"
  );
  const [reducedMotion, setReducedMotion] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(0);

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
    if (rafScrollRef.current !== null) {
      window.cancelAnimationFrame(rafScrollRef.current);
      rafScrollRef.current = null;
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
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (
          entry.isIntersecting &&
          entry.intersectionRatio >= 0.25 &&
          !hasPlayedRef.current
        ) {
          hasPlayedRef.current = true;
          triggerPlay();
        } else if (!entry.isIntersecting) {
          if (raf1Ref.current !== null) {
            window.cancelAnimationFrame(raf1Ref.current);
            raf1Ref.current = null;
          }
          if (raf2Ref.current !== null) {
            window.cancelAnimationFrame(raf2Ref.current);
            raf2Ref.current = null;
          }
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
  }, [cfg.animationOn, reducedMotion, triggerPlay]);

  const handleTrackScroll = React.useCallback(() => {
    if (rafScrollRef.current !== null) return;
    rafScrollRef.current = window.requestAnimationFrame(() => {
      rafScrollRef.current = null;
      const track = trackRef.current;
      if (!track) return;
      const trackCenter = track.scrollLeft + track.clientWidth / 2;
      let closestIdx = 0;
      let closestDist = Infinity;
      tileRefs.current.forEach((tileEl, idx) => {
        if (!tileEl) return;
        const tileCenter = tileEl.offsetLeft + tileEl.offsetWidth / 2;
        const dist = Math.abs(trackCenter - tileCenter);
        if (dist < closestDist) {
          closestDist = dist;
          closestIdx = idx;
        }
      });
      setActiveIndex(closestIdx);
    });
  }, []);

  const scrollToTile = React.useCallback(
    (idx: number) => {
      const track = trackRef.current;
      const tileEl = tileRefs.current[idx];
      if (!track || !tileEl) return;
      const targetLeft =
        tileEl.offsetLeft - (track.clientWidth - tileEl.offsetWidth) / 2;
      track.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: reducedMotion ? "auto" : "smooth",
      });
      setActiveIndex(idx);
    },
    [reducedMotion]
  );

  const tiles: TileData[] = [
    {
      label: cfg.tile1Label,
      href: cfg.tile1Href,
      imageKey: cfg.tile1ImageKey,
      focusX: cfg.tile1FocusX,
      focusY: cfg.tile1FocusY,
    },
    {
      label: cfg.tile2Label,
      href: cfg.tile2Href,
      imageKey: cfg.tile2ImageKey,
      focusX: cfg.tile2FocusX,
      focusY: cfg.tile2FocusY,
    },
    {
      label: cfg.tile3Label,
      href: cfg.tile3Href,
      imageKey: cfg.tile3ImageKey,
      focusX: cfg.tile3FocusX,
      focusY: cfg.tile3FocusY,
    },
    {
      label: cfg.tile4Label,
      href: cfg.tile4Href,
      imageKey: cfg.tile4ImageKey,
      focusX: cfg.tile4FocusX,
      focusY: cfg.tile4FocusY,
    },
  ];

  const isArmed = phase === "armed";
  const isPlaying = phase === "playing";
  const isCarouselPhone = cfg.phoneLayout === "carousel";
  const desktopAspectClass =
    cfg.desktopAspect === "3/4" ? "md:aspect-[3/4]" : "md:aspect-[2/3]";

  return (
    <section
      ref={sectionRef}
      aria-labelledby="occasions-heading"
      style={
        {
          "--occasions-title-desktop": `${cfg.titleSizeDesktop}px`,
          "--occasions-title-phone": `${cfg.titleSizePhone}px`,
        } as React.CSSProperties
      }
      className={cn(
        "w-full pt-[56px] pb-[48px] md:pt-[88px] md:pb-[96px]",
        BG_CLASS[cfg.background]
      )}
    >
      <div className="md:max-w-[1200px] md:mx-auto md:px-6">
        <h2
          id="occasions-heading"
          className="cm-occasions-title font-heading [font-variation-settings:'SOFT'_75] font-medium text-cream-50 leading-[1.15] text-center mb-[24px] md:mb-[48px] px-6 md:px-0"
          style={{
            opacity: isArmed ? 0 : 1,
            transform: isArmed ? "translateY(12px)" : "translateY(0)",
            transition:
              isPlaying && !reducedMotion
                ? "opacity 0.7s ease 0ms, transform 0.7s ease 0ms"
                : undefined,
          }}
        >
          {cfg.title}
        </h2>

        <div
          ref={trackRef}
          onScroll={isCarouselPhone ? handleTrackScroll : undefined}
          className={cn(
            isCarouselPhone
              ? "cm-occasions-track flex gap-[24px] px-[24px] scroll-px-[24px] overflow-x-auto snap-x snap-mandatory overscroll-x-contain md:grid md:grid-cols-4 md:gap-[12px] lg:gap-[20px] md:px-0 md:scroll-px-0 md:overflow-visible"
              : "grid grid-cols-2 gap-4 px-[24px] md:grid-cols-4 md:gap-[12px] lg:gap-[20px] md:px-0"
          )}
        >
          {tiles.map((tile, idx) => {
            const entry = images[tile.imageKey] as ImageEntry | undefined;
            const rawSrc = resolveEntrySrc(entry);
            const desktopUrl = rawSrc
              ? imageLoader({ src: rawSrc, width: 600, quality: 60 })
              : null;
            const phoneUrl = rawSrc
              ? imageLoader({ src: rawSrc, width: 828, quality: 60 })
              : null;

            const isPhoneRevealTarget = !isCarouselPhone || idx === activeIndex;
            const shouldArmTile = isArmed && isPhoneRevealTarget;
            const delayMs = idx * 100;

            return (
              <Link
                key={`${tile.href}-${idx}`}
                ref={(el) => {
                  tileRefs.current[idx] = el;
                }}
                href={tile.href}
                aria-label={tile.label}
                onFocus={() => {
                  if (!isCarouselPhone) return;
                  if (window.innerWidth < 768) {
                    scrollToTile(idx);
                  }
                }}
                style={{
                  opacity: shouldArmTile ? 0 : 1,
                  transform: shouldArmTile
                    ? "translateY(12px)"
                    : "translateY(0)",
                  transition:
                    isPlaying && !reducedMotion
                      ? `opacity 0.7s ease ${delayMs}ms, transform 0.7s ease ${delayMs}ms`
                      : undefined,
                }}
                className={cn(
                  "group flex flex-col items-center text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream-50 focus-visible:ring-offset-4 focus-visible:ring-offset-sage-700 rounded-[24px]",
                  isCarouselPhone
                    ? "shrink-0 w-full snap-center snap-always md:w-auto"
                    : "w-full"
                )}
              >
                <div
                  className={cn(
                    "relative w-full aspect-[4/5] overflow-hidden bg-cocoa-900/15",
                    desktopAspectClass,
                    CORNER_CLASS[cfg.cornerStyle]
                  )}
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
                        alt={entry?.alt ?? tile.label}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover md:transition-transform md:duration-1000 md:ease-out md:group-hover:scale-105"
                        style={{
                          objectPosition: `${tile.focusX}% ${tile.focusY}%`,
                        }}
                      />
                    </picture>
                  ) : null}
                </div>

                <span className="mt-[16px] min-h-[44px] inline-flex items-center justify-center font-body font-semibold text-[12px] md:text-[13px] uppercase tracking-[0.12em] text-cream-50 underline underline-offset-[5px] decoration-1 md:group-hover:decoration-2 transition-all">
                  {tile.label}
                </span>
              </Link>
            );
          })}
        </div>

        {isCarouselPhone && (
          <div
            className="mt-[12px] flex items-center justify-center md:hidden"
            style={{
              opacity: isArmed ? 0 : 1,
              transform: isArmed ? "translateY(12px)" : "translateY(0)",
              transition:
                isPlaying && !reducedMotion
                  ? "opacity 0.7s ease 100ms, transform 0.7s ease 100ms"
                  : undefined,
            }}
          >
            {tiles.map((tile, idx) => {
              const isActive = activeIndex === idx;
              return (
                <button
                  key={`dot-${idx}`}
                  type="button"
                  onClick={() => scrollToTile(idx)}
                  aria-label={`Show ${tile.label}`}
                  aria-current={isActive ? "true" : undefined}
                  className="size-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream-50 rounded-pill"
                >
                  <span
                    className={cn(
                      "h-2 rounded-full bg-cream-50 transition-all duration-300",
                      isActive ? "w-6 opacity-100" : "w-2 opacity-50"
                    )}
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      <style>{`
        .cm-occasions-title {
          font-size: var(--occasions-title-phone);
        }
        @media (min-width: 768px) {
          .cm-occasions-title {
            font-size: var(--occasions-title-desktop);
          }
        }
        .cm-occasions-track {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .cm-occasions-track::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </section>
  );
}
