"use client";

import * as React from "react";
import Link from "next/link";
import imageLoader from "@/lib/image-loader";
import { useSectionConfig } from "@/lib/customizer/CustomizerContext";
import { images, type ImageEntry } from "@/lib/images";
import {
  DEFAULT_TRIAL_DEPARTMENTS_CONFIG,
  TRIAL_BG_HEX,
  TRIAL_WORD_HEX,
  type TrialDepartmentsConfig,
} from "@/lib/trial-departments-config";
import { cn } from "@/lib/utils";

function resolveEntrySrc(entry: ImageEntry | undefined): string | null {
  if (!entry) return null;
  const isDev = process.env.NODE_ENV !== "production";
  const showSample =
    isDev || process.env.NEXT_PUBLIC_SHOW_SAMPLE_IMAGES === "true";
  return entry.src || (showSample ? entry.sampleSrc : null);
}

export function BigWordBanner() {
  const customCfg =
    useSectionConfig<TrialDepartmentsConfig>("trial-departments");
  const cfg = customCfg ?? DEFAULT_TRIAL_DEPARTMENTS_CONFIG;

  const panels = [
    {
      key: "p1",
      word: cfg.p1Word,
      bg: cfg.p1Bg,
      href: cfg.p1Href,
      ariaLabel: cfg.p1AriaLabel,
      outfitSide: cfg.p1OutfitSide,
      tilt: cfg.p1Tilt,
      outfitSize: cfg.p1OutfitSize,
      outfitOffset: cfg.p1OutfitOffset,
      imageKey: cfg.p1ImageKey,
      focusX: cfg.p1FocusX,
      focusY: cfg.p1FocusY,
      cutoutMode: cfg.p1CutoutMode,
    },
    {
      key: "p2",
      word: cfg.p2Word,
      bg: cfg.p2Bg,
      href: cfg.p2Href,
      ariaLabel: cfg.p2AriaLabel,
      outfitSide: cfg.p2OutfitSide,
      tilt: cfg.p2Tilt,
      outfitSize: cfg.p2OutfitSize,
      outfitOffset: cfg.p2OutfitOffset,
      imageKey: cfg.p2ImageKey,
      focusX: cfg.p2FocusX,
      focusY: cfg.p2FocusY,
      cutoutMode: cfg.p2CutoutMode,
    },
    ...(cfg.p3Enabled
      ? [
          {
            key: "p3",
            word: cfg.p3Word,
            bg: cfg.p3Bg,
            href: cfg.p3Href,
            ariaLabel: cfg.p3AriaLabel,
            outfitSide: cfg.p3OutfitSide,
            tilt: cfg.p3Tilt,
            outfitSize: cfg.p3OutfitSize,
            outfitOffset: cfg.p3OutfitOffset,
            imageKey: cfg.p3ImageKey,
            focusX: cfg.p3FocusX,
            focusY: cfg.p3FocusY,
            cutoutMode: cfg.p3CutoutMode,
          },
        ]
      : []),
  ];

  const wordHex = TRIAL_WORD_HEX[cfg.wordColor];

  return (
    <section
      aria-label="Shop by department"
      style={
        {
          "--tb-h-d": `${cfg.panelHeightDesktop}px`,
          "--tb-h-m": `${cfg.panelHeightMobile}px`,
          "--tb-w-d": `${cfg.wordSizeDesktop}px`,
          "--tb-w-m": `${cfg.wordSizeMobile}px`,
        } as React.CSSProperties
      }
      className="mx-auto max-w-[1200px]"
    >
      <div
        className={cn(
          "grid gap-3 md:gap-4",
          cfg.phoneLayout === "side-by-side" ? "grid-cols-2" : "grid-cols-1",
          cfg.p3Enabled ? "md:grid-cols-3" : "md:grid-cols-2"
        )}
      >
        {panels.map((p) => {
          const entry = images[p.imageKey] as ImageEntry | undefined;
          const rawSrc = resolveEntrySrc(entry);
          const imgUrl = rawSrc
            ? imageLoader({ src: rawSrc, width: 640, quality: 60 })
            : null;
          const hoverTilt =
            p.tilt > 0 ? p.tilt - 2 : p.tilt < 0 ? p.tilt + 2 : 0;
          const wordShift = p.outfitSide === "right" ? "4px" : "-4px";

          return (
            <Link
              key={p.key}
              href={p.href}
              aria-label={p.ariaLabel}
              style={
                {
                  backgroundColor: TRIAL_BG_HEX[p.bg],
                  "--tb-tilt": `${p.tilt}deg`,
                  "--tb-tilt-hover": `${hoverTilt}deg`,
                  "--tb-shift-hover": wordShift,
                } as React.CSSProperties
              }
              className="tb-panel relative flex items-center justify-center overflow-hidden rounded-[24px] h-[var(--tb-h-m)] md:h-[var(--tb-h-d)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-900 focus-visible:ring-offset-4"
            >
              {/* Tilted Outfit Image */}
              {imgUrl && (
                <div
                  aria-hidden="true"
                  style={{
                    width: `${p.outfitSize}%`,
                    aspectRatio: "3 / 4",
                    top: "50%",
                    left: p.outfitSide === "left" ? `${p.outfitOffset}%` : undefined,
                    right:
                      p.outfitSide === "right" ? `${p.outfitOffset}%` : undefined,
                  }}
                  className={cn(
                    "tb-outfit absolute z-[1] pointer-events-none",
                    !p.cutoutMode &&
                      "rounded-[16px] overflow-hidden shadow-[0_12px_24px_rgba(69,33,4,0.15)]"
                  )}
                >
                  <img
                    src={imgUrl}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className={cn(
                      "w-full h-full",
                      p.cutoutMode ? "object-contain" : "object-cover"
                    )}
                    style={{ objectPosition: `${p.focusX}% ${p.focusY}%` }}
                  />
                </div>
              )}

              {/* Big Word + Shop Now */}
              <span className="tb-word relative z-[2] text-center pointer-events-none px-4">
                <span
                  className="block font-heading [font-variation-settings:'SOFT'_75] font-medium tracking-[0.04em] leading-none text-[length:var(--tb-w-m)] md:text-[length:var(--tb-w-d)]"
                  style={{ color: wordHex }}
                >
                  {p.word}
                </span>
                {cfg.showShopNow && (
                  <span className="mt-2 inline-block font-body font-semibold text-[12px] uppercase tracking-[0.16em] underline underline-offset-4 text-cocoa-900">
                    Shop now
                  </span>
                )}
              </span>
            </Link>
          );
        })}
      </div>

      <style>{`
        .tb-outfit {
          transform: translateY(-50%) rotate(var(--tb-tilt));
        }
        @media (hover: hover) and (prefers-reduced-motion: no-preference) {
          .tb-outfit,
          .tb-word {
            transition: transform 0.4s ease;
          }
          .tb-panel:hover .tb-outfit {
            transform: translateY(calc(-50% - 6px)) rotate(var(--tb-tilt-hover));
          }
          .tb-panel:hover .tb-word {
            transform: translateX(var(--tb-shift-hover));
          }
        }
      `}</style>
    </section>
  );
}
