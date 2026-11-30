"use client";

import * as React from "react";
import Link from "next/link";
import { asset } from "@/lib/asset";
import imageLoader from "@/lib/image-loader";
import { useSectionConfig } from "@/lib/customizer/CustomizerContext";
import { images, type ImageEntry } from "@/lib/images";
import {
  DEPT_BG_TOKENS,
  type DepartmentSectionConfig,
} from "@/lib/department-sections-config";
import { cn } from "@/lib/utils";

function resolveEntrySrc(entry: ImageEntry | undefined): string | null {
  if (!entry) return null;
  const isDev = process.env.NODE_ENV !== "production";
  const showSample =
    isDev || process.env.NEXT_PUBLIC_SHOW_SAMPLE_IMAGES === "true";
  return entry.src || (showSample ? entry.sampleSrc : null);
}

export function DepartmentSection({
  defaultConfig,
  useCustomizerConfig = false,
}: {
  defaultConfig: DepartmentSectionConfig;
  useCustomizerConfig?: boolean;
}) {
  const customCfg = useSectionConfig<DepartmentSectionConfig>(defaultConfig.id);
  const cfg = (useCustomizerConfig ? customCfg : null) ?? defaultConfig;

  const sectionRef = React.useRef<HTMLElement>(null);
  const videoRef = React.useRef<HTMLVideoElement>(null);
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
          entry.isIntersecting &&
          entry.intersectionRatio >= 0.3 &&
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
      { threshold: [0, 0.3] }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [cfg.animationOn, clearRafs, reducedMotion, triggerPlay]);

  React.useEffect(() => {
    const handleReplay = (e: Event) => {
      const detail = (e as CustomEvent<{ id?: string }>).detail;
      if (!detail?.id || detail.id === cfg.id) {
        hasPlayedRef.current = true;
        triggerPlay();
      }
    };
    window.addEventListener("cm-dept-replay", handleReplay);
    return () => window.removeEventListener("cm-dept-replay", handleReplay);
  }, [cfg.id, triggerPlay]);

  // Play/pause optional video only while visible and not reduced-motion
  React.useEffect(() => {
    const v = videoRef.current;
    if (!v || !cfg.videoSrc || reducedMotion) return;
    if (isInView) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  }, [isInView, cfg.videoSrc, reducedMotion]);

  const desktopEntry = images[cfg.imageKey] as ImageEntry | undefined;
  const phoneEntry = images[cfg.phoneImageKey] as ImageEntry | undefined;
  const desktopRaw = resolveEntrySrc(desktopEntry);
  const phoneRaw = resolveEntrySrc(phoneEntry) ?? desktopRaw;

  const desktopUrl = desktopRaw
    ? imageLoader({ src: desktopRaw, width: 1200, quality: 60 })
    : null;
  const phoneUrl = phoneRaw
    ? imageLoader({ src: phoneRaw, width: 828, quality: 60 })
    : null;
  const altText = desktopEntry?.alt || cfg.title;

  const { bgHex, labelHex } = DEPT_BG_TOKENS[cfg.background];
  const desktopMaxPx = cfg.sectionHeightDesktop <= 86 ? 760 : 900;

  const isArmed = phase === "armed";
  const isPlaying = phase === "playing";
  const headingId = `${cfg.id}-heading`;

  const eyebrowText = cfg.ageLabel.trim()
    ? `${cfg.label} · ${cfg.ageLabel.trim()}`
    : cfg.label;

  const textRevealStyle = (index: number): React.CSSProperties => ({
    opacity: isArmed ? 0 : 1,
    transform: isArmed ? "translateY(12px)" : "translateY(0)",
    transition:
      isPlaying && !reducedMotion
        ? `opacity 0.7s ease ${200 + index * 120}ms, transform 0.7s ease ${200 + index * 120}ms`
        : undefined,
  });

  return (
    <section
      ref={sectionRef}
      aria-labelledby={headingId}
      style={
        {
          backgroundColor: bgHex,
          "--dept-h-d": `min(${cfg.sectionHeightDesktop}vh, ${desktopMaxPx}px)`,
          "--dept-t-d": `${cfg.titleSizeDesktop}px`,
          "--dept-t-m": `${cfg.titleSizeMobile}px`,
          "--dept-fx-d": `${cfg.focusX}%`,
          "--dept-fy-d": `${cfg.focusY}%`,
          "--dept-fx-m": `${cfg.phoneFocusX}%`,
          "--dept-fy-m": `${cfg.phoneFocusY}%`,
        } as React.CSSProperties
      }
      className="w-full overflow-hidden"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-0 md:h-[70vh] lg:h-[var(--dept-h-d)]">
        {/* Photo Column */}
        <div
          className={cn(
            "relative w-full aspect-[4/5] md:aspect-auto md:h-full overflow-hidden rounded-none bg-caramel-100",
            cfg.photoSide === "right" ? "md:order-2" : "md:order-1"
          )}
        >
          <div
            className="w-full h-full"
            style={{
              opacity: isArmed ? 0 : 1,
              transform: isArmed ? "scale(1.04)" : "scale(1)",
              transition:
                isPlaying && !reducedMotion
                  ? "opacity 1s ease-out 0ms, transform 1s ease-out 0ms"
                  : undefined,
            }}
          >
            {desktopUrl ? (
              <picture className="block w-full h-full">
                {phoneUrl && (
                  <source media="(max-width: 767px)" srcSet={phoneUrl} />
                )}
                <img
                  src={desktopUrl}
                  alt={altText}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-[var(--dept-fx-m)_var(--dept-fy-m)] md:object-[var(--dept-fx-d)_var(--dept-fy-d)]"
                />
              </picture>
            ) : null}

            {cfg.videoSrc && !reducedMotion && (
              <video
                ref={videoRef}
                src={asset(cfg.videoSrc)}
                poster={desktopUrl ?? undefined}
                muted
                loop
                playsInline
                preload="none"
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover object-[var(--dept-fx-m)_var(--dept-fy-m)] md:object-[var(--dept-fx-d)_var(--dept-fy-d)]"
              />
            )}
          </div>
        </div>

        {/* Text Panel Column */}
        <div
          className={cn(
            "flex items-center justify-center text-center px-6 pt-10 pb-12 md:px-10 md:py-12",
            cfg.photoSide === "right" ? "md:order-1" : "md:order-2"
          )}
        >
          <div className="w-full max-w-[28rem] flex flex-col items-center">
            <p
              className="font-body font-semibold text-[12px] tracking-[0.18em] uppercase mb-3"
              style={{
                color: labelHex,
                ...textRevealStyle(0),
              }}
            >
              {eyebrowText}
            </p>

            <h2
              id={headingId}
              className="font-heading [font-variation-settings:'SOFT'_75] font-medium text-cocoa-900 leading-[1.12] max-w-[14ch] mb-[14px] text-[length:var(--dept-t-m)] lg:text-[length:var(--dept-t-d)]"
              style={textRevealStyle(1)}
            >
              {cfg.title}
            </h2>

            <p
              className="font-body font-normal text-[15px] lg:text-[17px] leading-[1.7] text-cocoa-700 max-w-[26rem] mb-7"
              style={textRevealStyle(2)}
            >
              {cfg.line}
            </p>

            <div style={textRevealStyle(3)}>
              <Link
                href={cfg.href}
                className="inline-flex items-center justify-center min-h-[48px] px-8 rounded-pill bg-cocoa-900 text-cream-50 font-body font-semibold text-[13px] uppercase tracking-[0.12em] transition-colors hover:bg-cocoa-700 focus-visible:bg-cocoa-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-900 focus-visible:ring-offset-2"
              >
                {cfg.buttonText}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
