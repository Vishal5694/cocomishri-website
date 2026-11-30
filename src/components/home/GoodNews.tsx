"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { asset } from "@/lib/asset";
import { useSectionConfig } from "@/lib/customizer/CustomizerContext";
import {
  DEFAULT_GOOD_NEWS_CONFIG,
  type GoodNewsConfig,
} from "@/lib/good-news-config";

export function GoodNews() {
  const customCfg = useSectionConfig<GoodNewsConfig>("good-news");
  const cfg = customCfg ?? DEFAULT_GOOD_NEWS_CONFIG;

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

  const isArmed = phase === "armed";
  const isPlaying = phase === "playing";
  const fadeStart = cfg.fadeStartPct;
  const fadeMid = Math.min(86, fadeStart + 28);
  const fadeEnd = Math.min(96, fadeStart + 42);
  const desktopGradient = `linear-gradient(to right, transparent ${fadeStart}%, rgba(252,248,242,0.92) ${fadeMid}%, #FCF8F2 ${fadeEnd}%)`;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="good-news-heading"
      style={
        {
          "--gn-height-desktop": `${cfg.stripHeightDesktop}px`,
          "--gn-title-desktop": `${cfg.titleSizeDesktop}px`,
          "--gn-desktop-gradient": desktopGradient,
        } as React.CSSProperties
      }
      className="cm-good-news-section relative w-full overflow-hidden bg-cream-50"
    >
      {/* Photo Layer: 220px tall on phone, full-bleed strip on desktop */}
      <div className="relative w-full h-[220px] md:absolute md:inset-0 md:h-full overflow-hidden">
        <div
          className="relative w-full h-full"
          style={{
            transform: isArmed ? "scale(1.06)" : "scale(1)",
            transition:
              isPlaying && !reducedMotion
                ? "transform 1.6s ease-out 0ms"
                : undefined,
          }}
        >
          <Image
            src={asset("/images/home/good-news.webp")}
            alt="Clear mishri crystals close up, soft and sparkling"
            fill
            sizes="100vw"
            unoptimized
            className="object-cover"
            style={{ objectPosition: `${cfg.focusX}% ${cfg.focusY}%` }}
          />
        </div>

        {/* Gradient Overlay */}
        <div
          aria-hidden="true"
          className="cm-good-news-gradient absolute inset-0 pointer-events-none"
        />
      </div>

      {/* Text Block: below photo on phone, right 8% vertically centred on desktop */}
      <div className="relative z-10 px-[20px] pt-[8px] pb-[36px] text-left md:absolute md:right-[8%] md:top-1/2 md:-translate-y-1/2 md:w-full md:max-w-[430px] md:p-0">
        <p
          className="font-body font-semibold text-[12px] uppercase tracking-[0.2em] text-caramel-700"
          style={{
            opacity: isArmed ? 0 : 1,
            transform: isArmed ? "translateY(12px)" : "translateY(0)",
            transition:
              isPlaying && !reducedMotion
                ? "opacity 0.7s ease 0ms, transform 0.7s ease 0ms"
                : undefined,
          }}
        >
          Good news travels sweet
        </p>

        <h2
          id="good-news-heading"
          className="cm-good-news-title font-heading [font-variation-settings:'SOFT'_75] font-medium text-cocoa-900 leading-[1.08] mt-2"
          style={{
            opacity: isArmed ? 0 : 1,
            transform: isArmed ? "translateY(12px)" : "translateY(0)",
            transition:
              isPlaying && !reducedMotion
                ? "opacity 0.7s ease 120ms, transform 0.7s ease 120ms"
                : undefined,
          }}
        >
          &ldquo;It&apos;s a baby!&rdquo;{" "}
          <br className="hidden md:inline" />
          Bring the mishri.
        </h2>

        <p
          className="font-body font-normal text-[16px] leading-[1.7] text-cocoa-700 mt-[16px] mb-[22px]"
          style={{
            opacity: isArmed ? 0 : 1,
            transform: isArmed ? "translateY(12px)" : "translateY(0)",
            transition:
              isPlaying && !reducedMotion
                ? "opacity 0.7s ease 240ms, transform 0.7s ease 240ms"
                : undefined,
          }}
        >
          In India, good news always comes with something sweet. Send a gift that
          feels just as sweet, and much softer.
        </p>

        <div
          style={{
            opacity: isArmed ? 0 : 1,
            transform: isArmed ? "translateY(12px)" : "translateY(0)",
            transition:
              isPlaying && !reducedMotion
                ? "opacity 0.7s ease 360ms, transform 0.7s ease 360ms"
                : undefined,
          }}
        >
          <Link
            href="/gifting"
            className="min-h-[44px] inline-flex items-center font-body font-semibold text-[13px] uppercase tracking-[0.12em] text-cocoa-900 underline underline-offset-[5px] hover:text-blush-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-900 focus-visible:ring-offset-2 rounded-pill"
          >
            Send a newborn gift
          </Link>
        </div>
      </div>

      <style>{`
        .cm-good-news-title {
          font-size: 28px;
        }
        .cm-good-news-gradient {
          background: linear-gradient(to bottom, transparent 40%, #FCF8F2 100%);
        }
        @media (min-width: 768px) {
          .cm-good-news-section {
            height: var(--gn-height-desktop);
          }
          .cm-good-news-title {
            font-size: var(--gn-title-desktop);
          }
          .cm-good-news-gradient {
            background: var(--gn-desktop-gradient);
          }
        }
      `}</style>
    </section>
  );
}
