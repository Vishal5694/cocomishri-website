"use client";

import * as React from "react";
import Link from "next/link";
import imageLoader from "@/lib/image-loader";
import { useSectionConfig } from "@/lib/customizer/CustomizerContext";
import { images, type ImageEntry } from "@/lib/images";
import {
  PHOTO_PAIR_BG_HEX,
  type PhotoPairConfig,
} from "@/lib/girls-boys-config";
import { cn } from "@/lib/utils";

function resolveEntrySrc(entry: ImageEntry | undefined): string | null {
  if (!entry) return null;
  const isDev = process.env.NODE_ENV !== "production";
  const showSample =
    isDev || process.env.NEXT_PUBLIC_SHOW_SAMPLE_IMAGES === "true";
  return entry.src || (showSample ? entry.sampleSrc : null);
}

export function PhotoPair({
  defaultConfig,
  useCustomizerConfig = true,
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
          observer.disconnect();
        }
      },
      { threshold: [0, 0.25] }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [cfg.animationOn, reducedMotion, triggerPlay]);

  const isArmed = phase === "armed";
  const isPlaying = phase === "playing";
  const headingId = `${cfg.id}-heading`;

  const tiles = [
    {
      key: "tile-1",
      linkText: cfg.tile1LinkText,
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
      href: cfg.tile2Href,
      imageKey: cfg.tile2ImageKey,
      phoneImageKey: cfg.tile2PhoneImageKey,
      focusX: cfg.tile2FocusX,
      focusY: cfg.tile2FocusY,
      delayMs: 300,
    },
  ];

  return (
    <section
      ref={sectionRef}
      aria-labelledby={headingId}
      style={
        {
          backgroundColor: PHOTO_PAIR_BG_HEX[cfg.background],
          "--pp-t-d": `${cfg.titleSizeDesktop}px`,
          "--pp-t-m": `${cfg.titleSizeMobile}px`,
          "--pp-gap-d": `${cfg.gap}px`,
          "--pp-gap-m": `${Math.round(cfg.gap / 2)}px`,
        } as React.CSSProperties
      }
      className="w-full px-4 md:px-6 pt-[56px] pb-[64px] md:pt-[80px] md:pb-[88px]"
    >
      <div className="mx-auto max-w-[1200px]">
        <h2
          id={headingId}
          className="font-heading [font-variation-settings:'SOFT'_75] font-medium text-cocoa-900 uppercase tracking-[0.04em] leading-[1.15] text-center mb-8 md:mb-12 text-[length:var(--pp-t-m)] md:text-[length:var(--pp-t-d)]"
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
          className={cn(
            "grid gap-[var(--pp-gap-m)] md:gap-[var(--pp-gap-d)]",
            cfg.phoneLayout === "stacked"
              ? "grid-cols-1 md:grid-cols-2"
              : "grid-cols-2"
          )}
        >
          {tiles.map((tile) => {
            const desktopEntry = images[tile.imageKey] as ImageEntry | undefined;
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

            return (
              <div
                key={tile.key}
                style={{
                  opacity: isArmed ? 0 : 1,
                  transform: isArmed ? "translateY(12px)" : "translateY(0)",
                  transition:
                    isPlaying && !reducedMotion
                      ? `opacity 0.7s ease ${tile.delayMs}ms, transform 0.7s ease ${tile.delayMs}ms`
                      : undefined,
                }}
              >
                <Link
                  href={tile.href}
                  className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-900 focus-visible:ring-offset-4"
                >
                  <div
                    className="relative w-full aspect-[4/5] overflow-hidden bg-caramel-100"
                    style={{ borderRadius: `${cfg.cornerRadius}px` }}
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
                          className="w-full h-full object-cover transition-transform duration-[600ms] ease-out md:group-hover:scale-[1.03]"
                          style={{
                            objectPosition: `${tile.focusX}% ${tile.focusY}%`,
                          }}
                        />
                      </picture>
                    ) : null}
                  </div>

                  <span className="mt-[20px] flex items-center justify-center min-h-[44px] font-body font-semibold text-[12px] md:text-[14px] uppercase tracking-[0.08em] text-cocoa-900 underline underline-offset-4 group-hover:text-cocoa-700 transition-colors">
                    {tile.linkText}
                  </span>
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
