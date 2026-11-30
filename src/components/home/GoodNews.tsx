"use client";

import * as React from "react";
import Link from "next/link";
import { BrandImage } from "@/components/ui/BrandImage";
import { useSectionConfig } from "@/lib/customizer/CustomizerContext";
import {
  DEFAULT_GOOD_NEWS_CONFIG,
  type GoodNewsBg,
  type GoodNewsConfig,
} from "@/lib/good-news-config";
import { cn } from "@/lib/utils";

const BG_CLASS: Record<GoodNewsBg, string> = {
  "caramel-100": "bg-caramel-100",
  "blush-100": "bg-blush-100",
  "sand-100": "bg-sand-100",
  "cream-50": "bg-cream-50",
};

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
          observer.disconnect();
        }
      },
      { threshold: [0, 0.3] }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [cfg.animationOn, reducedMotion, triggerPlay]);

  const isArmed = phase === "armed";
  const isPlaying = phase === "playing";
  const isPhotoRight = cfg.photoSide === "right";

  return (
    <section
      ref={sectionRef}
      aria-labelledby="good-news-heading"
      style={
        {
          "--gn-title-desktop": `${cfg.titleSizeDesktop}px`,
        } as React.CSSProperties
      }
      className={cn(
        "w-full pt-[48px] pb-[52px] md:py-0 overflow-hidden",
        BG_CLASS[cfg.background]
      )}
    >
      <div className="max-w-[1100px] mx-auto px-4 md:px-6 flex flex-row items-center md:items-stretch gap-4 md:gap-0">
        {/* Photo Column: 38% width on phone (left, 4/5, 16px radius), 42% width on desktop (full height, 0 radius) */}
        <div
          className={cn(
            "w-[38%] md:w-[42%] shrink-0 overflow-hidden rounded-[16px] md:rounded-none",
            isPhotoRight ? "md:order-2" : "md:order-1"
          )}
        >
          <div
            className="w-full h-full"
            style={{
              transform: isArmed ? "scale(1.08)" : "scale(1)",
              transition:
                isPlaying && !reducedMotion
                  ? "transform 1.4s ease-out 0ms"
                  : undefined,
            }}
          >
            <BrandImage
              imageKey="good-news"
              ratioOverride="4/5"
              sizes="(max-width: 768px) 38vw, 42vw"
              className="w-full !rounded-[16px] md:!rounded-none md:!aspect-auto md:h-full [&_img]:!object-[50%_40%] md:[&_img]:!object-[50%_45%]"
            />
          </div>
        </div>

        {/* Text Column: 62% on phone, 58% on desktop with 80px top/bottom padding matching Clothesline */}
        <div
          className={cn(
            "flex-1 md:w-[58%] flex flex-col justify-center md:py-[80px] md:px-10 lg:px-14",
            isPhotoRight ? "md:order-1" : "md:order-2"
          )}
        >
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
            className="cm-good-news-title font-heading [font-variation-settings:'SOFT'_75] font-medium text-cocoa-900 leading-[1.1] mt-2 md:mt-3"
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
            Bring the mithai.
          </h2>

          <p
            className={cn(
              "font-body font-normal text-[16px] leading-[1.7] text-cocoa-700 max-w-[28rem] mt-3 md:mt-4",
              cfg.showBodyOnPhone ? "block" : "hidden md:block"
            )}
            style={{
              opacity: isArmed ? 0 : 1,
              transform: isArmed ? "translateY(12px)" : "translateY(0)",
              transition:
                isPlaying && !reducedMotion
                  ? "opacity 0.7s ease 240ms, transform 0.7s ease 240ms"
                  : undefined,
            }}
          >
            In India, good news always comes with something sweet. When a little
            one arrives, send a gift that feels just as sweet, and much softer.
          </p>

          <div
            className="mt-2 md:mt-5"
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
              className="min-h-[44px] inline-flex items-center font-body font-semibold text-[13px] uppercase tracking-[0.12em] text-cocoa-900 underline underline-offset-[5px] hover:text-caramel-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-900 focus-visible:ring-offset-2 rounded-pill"
            >
              Send a newborn gift
            </Link>
          </div>
        </div>
      </div>

      <style>{`
        .cm-good-news-title {
          font-size: 26px;
        }
        @media (min-width: 768px) {
          .cm-good-news-title {
            font-size: var(--gn-title-desktop);
          }
        }
      `}</style>
    </section>
  );
}
