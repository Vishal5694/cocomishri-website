"use client";

import * as React from "react";
import { useSectionConfig } from "@/lib/customizer/CustomizerContext";
import {
  DEFAULT_CLOTHESLINE_CONFIG,
  type ClotheslineBg,
  type ClotheslineConfig,
  type ClotheslineFill,
  type ClotheslineOutline,
  type ClotheslineShape,
} from "@/lib/clothesline-config";
import { cn } from "@/lib/utils";

const BG_CLASS: Record<ClotheslineBg, string> = {
  "sage-100": "bg-sage-100",
  "cream-50": "bg-cream-50",
  "blush-100": "bg-blush-100",
  "caramel-100": "bg-caramel-100",
  "sand-100": "bg-sand-100",
};

const FILL_HEX: Record<ClotheslineFill, string> = {
  "blush-100": "#F8E6DF",
  "caramel-100": "#F7E8D8",
  "cream-50": "#FCF8F2",
  "sage-100": "#EEF0DF",
  "sand-100": "#F4EADD",
};

const OUTLINE_HEX: Record<ClotheslineOutline, string> = {
  "blush-700": "#9A4F45",
  "caramel-700": "#94521F",
  "sage-700": "#56633A",
  "cocoa-900": "#452104",
  "cocoa-500": "#8C6B55",
};

const SWAY_DELAYS = ["-0.3s", "-1.4s", "-2.2s", "-0.9s"] as const;
// Vertical offsets so each peg clips onto the curved quadratic Bezier line
const PEG_TOP_OFFSETS = [8, 15, 15, 8] as const;

function OutfitSvg({
  shape,
  fill,
  outline,
}: {
  shape: ClotheslineShape;
  fill: string;
  outline: string;
}) {
  const strokeProps = {
    fill,
    stroke: outline,
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  return (
    <svg
      viewBox="0 0 72 72"
      aria-hidden="true"
      className="w-[64px] h-[64px] md:w-[110px] md:h-[110px] md:transition-transform md:duration-300 md:ease-out md:group-hover:-translate-y-1"
    >
      {shape === "t-shirt" && (
        <>
          <path
            d="M24 14 Q36 21 48 14 L62 24 L56 35 L49 31 L49 58 L23 58 L23 31 L16 35 L10 24 Z"
            {...strokeProps}
          />
          <path
            d="M27 15 Q36 24 45 15"
            fill="none"
            stroke={outline}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </>
      )}

      {shape === "dress" && (
        <>
          <path
            d="M27 13 L27 23 Q36 26 45 23 L45 13 M27 20 L21 25 L16 58 L56 58 L51 25 L45 20"
            {...strokeProps}
          />
          <path
            d="M23 33 Q36 36 49 33"
            fill="none"
            stroke={outline}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </>
      )}

      {shape === "romper" && (
        <>
          <path
            d="M25 14 L25 22 Q36 27 47 22 L47 14 M25 19 L19 25 L22 48 L30 57 L36 52 L42 57 L50 48 L53 25 L47 19 Z"
            {...strokeProps}
          />
          <circle cx="33" cy="51" r="1.2" fill={outline} />
          <circle cx="39" cy="51" r="1.2" fill={outline} />
        </>
      )}

      {shape === "shirt" && (
        <>
          <path
            d="M25 14 L36 18 L47 14 L61 24 L55 34 L48 30 L48 58 L24 58 L24 30 L17 34 L11 24 Z"
            {...strokeProps}
          />
          <path
            d="M26 14 L31 23 L36 18 L41 23 L46 14"
            fill="none"
            stroke={outline}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <line
            x1="36"
            y1="23"
            x2="36"
            y2="58"
            stroke={outline}
            strokeWidth="1.2"
          />
          <circle cx="36" cy="33" r="1.6" fill={outline} />
          <circle cx="36" cy="44" r="1.6" fill={outline} />
        </>
      )}

      {shape === "frock" && (
        <>
          <path
            d="M26 14 Q36 20 46 14 L56 23 L50 31 L46 28 L55 58 L17 58 L26 28 L22 31 L16 23 Z"
            {...strokeProps}
          />
          <path
            d="M25 32 Q36 35 47 32"
            fill="none"
            stroke={outline}
            strokeWidth="1.5"
          />
        </>
      )}

      {shape === "jhabla" && (
        <>
          <path
            d="M27 14 L36 19 L45 14 L58 24 L52 34 L46 30 L49 57 L23 57 L26 30 L20 34 L14 24 Z"
            {...strokeProps}
          />
          <path
            d="M36 19 L36 35 M33 27 L39 24 M33 27 L39 30"
            fill="none"
            stroke={outline}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
}

export function Clothesline() {
  const customCfg = useSectionConfig<ClotheslineConfig>("clothesline");
  const cfg = customCfg ?? DEFAULT_CLOTHESLINE_CONFIG;

  const sectionRef = React.useRef<HTMLElement>(null);
  const hasPlayedRef = React.useRef(false);
  const raf1Ref = React.useRef<number | null>(null);
  const raf2Ref = React.useRef<number | null>(null);

  const [phase, setPhase] = React.useState<"done" | "armed" | "playing">(
    "done"
  );
  const [isInView, setIsInView] = React.useState(true);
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
    if (!cfg.dropInOn || reducedMotion) {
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
  }, [clearRafs, cfg.dropInOn, reducedMotion]);

  React.useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (reducedMotion) {
      setPhase("done");
      setIsInView(false);
      return;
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
          if (cfg.dropInOn && !reducedMotion) {
            setPhase("armed");
          }
        }
      },
      { threshold: [0, 0.3] }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [cfg.dropInOn, clearRafs, reducedMotion, triggerPlay]);

  const items = [
    {
      label: cfg.item1Label,
      shape: cfg.item1Shape,
      fill: FILL_HEX[cfg.item1Fill],
      outline: OUTLINE_HEX[cfg.item1Outline],
    },
    {
      label: cfg.item2Label,
      shape: cfg.item2Shape,
      fill: FILL_HEX[cfg.item2Fill],
      outline: OUTLINE_HEX[cfg.item2Outline],
    },
    {
      label: cfg.item3Label,
      shape: cfg.item3Shape,
      fill: FILL_HEX[cfg.item3Fill],
      outline: OUTLINE_HEX[cfg.item3Outline],
    },
    {
      label: cfg.item4Label,
      shape: cfg.item4Shape,
      fill: FILL_HEX[cfg.item4Fill],
      outline: OUTLINE_HEX[cfg.item4Outline],
    },
  ];

  const isArmed = phase === "armed";
  const isPlaying = phase === "playing";
  const padPhoneTop = Math.round((cfg.sectionPaddingPx * 48) / 80);
  const padPhoneBottom = Math.round((cfg.sectionPaddingPx * 52) / 80);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="clothesline-heading"
      style={
        {
          "--cl-pad-desktop": `${cfg.sectionPaddingPx}px`,
          "--cl-pad-phone-top": `${padPhoneTop}px`,
          "--cl-pad-phone-bottom": `${padPhoneBottom}px`,
          "--cl-line-desktop": `${cfg.lineSizeDesktop}px`,
          "--cl-line-phone": `${cfg.lineSizePhone}px`,
          "--cl-sway-deg": `${cfg.swayDeg}deg`,
          "--cl-sway-dur": `${cfg.swaySpeedSec}s`,
        } as React.CSSProperties
      }
      className={cn(
        "cm-clothesline-section w-full border-y border-sand-300 overflow-hidden",
        BG_CLASS[cfg.background]
      )}
    >
      <h2 id="clothesline-heading" className="sr-only">
        What makes Cocomishri
      </h2>

      <div className="max-w-[1100px] mx-auto px-3 md:px-6">
        <div className="relative w-full">
          {/* Curved Clothesline SVG */}
          <svg
            viewBox="0 0 1100 36"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="w-full h-[36px] block pointer-events-none"
          >
            <path
              d="M 0 6 Q 550 34 1100 6"
              fill="none"
              stroke="#8C6B55"
              strokeWidth="1.5"
              strokeDasharray="1200"
              style={{
                strokeDashoffset: isArmed ? 1200 : 0,
                transition:
                  isPlaying && !reducedMotion
                    ? "stroke-dashoffset 0.9s ease 0ms"
                    : undefined,
              }}
            />
          </svg>

          {/* 4 Hanging Outfits */}
          <div className="-mt-[36px] flex justify-around items-start">
            {items.map((item, idx) => {
              const delayMs = 200 + idx * 120;
              return (
                <div
                  key={idx}
                  className="group flex flex-col items-center text-center w-1/4 px-1"
                  style={{
                    marginTop: `${PEG_TOP_OFFSETS[idx]}px`,
                    opacity: isArmed ? 0 : 1,
                    transform: isArmed ? "translateY(-20px)" : "translateY(0)",
                    transition:
                      isPlaying && !reducedMotion
                        ? `opacity 0.5s ease ${delayMs}ms, transform 0.5s ease ${delayMs}ms`
                        : undefined,
                  }}
                >
                  {/* Wooden Peg */}
                  <div
                    aria-hidden="true"
                    className="w-[10px] h-[14px] rounded-[3px] bg-caramel-700 shrink-0"
                  />

                  {/* Swaying Outfit */}
                  <div
                    className="cm-clothesline-sway -mt-[2px] flex justify-center"
                    style={{
                      animationDelay: SWAY_DELAYS[idx],
                      animationPlayState:
                        isInView && !reducedMotion && cfg.swayDeg > 0
                          ? "running"
                          : "paused",
                    }}
                  >
                    <OutfitSvg
                      shape={item.shape}
                      fill={item.fill}
                      outline={item.outline}
                    />
                  </div>

                  {/* Label */}
                  <p className="mt-[10px] font-body font-semibold text-[10px] md:text-[13px] uppercase tracking-[0.14em] text-cocoa-900 leading-[1.35] md:transition-colors md:group-hover:text-blush-700">
                    {item.label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Italic Tagline Below */}
        <p
          className="cm-clothesline-line mt-[32px] font-heading italic font-normal text-cocoa-900 text-center"
          style={{
            opacity: isArmed ? 0 : 1,
            transform: isArmed ? "translateY(12px)" : "translateY(0)",
            transition:
              isPlaying && !reducedMotion
                ? "opacity 0.6s ease 680ms, transform 0.6s ease 680ms"
                : undefined,
          }}
        >
          {cfg.lineText}
        </p>
      </div>

      <style>{`
        .cm-clothesline-section {
          padding-top: var(--cl-pad-phone-top);
          padding-bottom: var(--cl-pad-phone-bottom);
        }
        @media (min-width: 768px) {
          .cm-clothesline-section {
            padding-top: var(--cl-pad-desktop);
            padding-bottom: var(--cl-pad-desktop);
          }
        }
        .cm-clothesline-line {
          font-size: var(--cl-line-phone);
        }
        @media (min-width: 768px) {
          .cm-clothesline-line {
            font-size: var(--cl-line-desktop);
          }
        }
        @keyframes cm-clothesline-sway-kf {
          0%, 100% {
            transform: rotate(calc(var(--cl-sway-deg) * -1));
          }
          50% {
            transform: rotate(var(--cl-sway-deg));
          }
        }
        .cm-clothesline-sway {
          transform-origin: top center;
          animation: cm-clothesline-sway-kf var(--cl-sway-dur) ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .cm-clothesline-sway {
            animation: none;
            transform: none;
          }
        }
      `}</style>
    </section>
  );
}
