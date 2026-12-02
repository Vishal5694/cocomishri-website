"use client";

import * as React from "react";
import imageLoader from "@/lib/image-loader";
import { COMMUNITY_CONFIG } from "@/lib/community-config";
import { images, type ImageEntry } from "@/lib/images";
import { cn } from "@/lib/utils";

function resolveEntrySrc(entry: ImageEntry | undefined): string | null {
  if (!entry) return null;
  const isDev = process.env.NODE_ENV !== "production";
  const showSample =
    isDev || process.env.NEXT_PUBLIC_SHOW_SAMPLE_IMAGES === "true";
  return entry.src || (showSample ? entry.sampleSrc : null);
}

interface PolaroidPlacement {
  posClass: string;
  desktopDeg: number;
  compactDeg: number;
}

const POLAROID_PLACEMENTS: readonly PolaroidPlacement[] = [
  { posClass: "lg:left-[6%] lg:top-[7%]", desktopDeg: -6, compactDeg: -3 },
  {
    posClass: "lg:left-[20%] xl:left-[24%] lg:top-[40%]",
    desktopDeg: 4,
    compactDeg: 3,
  },
  { posClass: "lg:left-[8%] lg:top-[54%]", desktopDeg: 5, compactDeg: -3 },
  { posClass: "lg:left-[70%] lg:top-[5%]", desktopDeg: 6, compactDeg: 3 },
  { posClass: "lg:left-[80%] lg:top-[40%]", desktopDeg: -5, compactDeg: -3 },
  {
    posClass: "lg:left-[66%] xl:left-[62%] lg:top-[52%]",
    desktopDeg: -3,
    compactDeg: 3,
  },
];

export function Community() {
  const cfg = COMMUNITY_CONFIG;
  const sectionRef = React.useRef<HTMLElement>(null);
  const hasPlayedRef = React.useRef(false);
  const raf1Ref = React.useRef<number | null>(null);
  const raf2Ref = React.useRef<number | null>(null);

  // Default "done" so SSR / no-JS never hides content
  const [phase, setPhase] = React.useState<"done" | "armed" | "playing">(
    "done"
  );
  const [reducedMotion, setReducedMotion] = React.useState(false);
  const [isDesktop, setIsDesktop] = React.useState(false);
  const [activeCard, setActiveCard] = React.useState<number | null>(null);

  React.useEffect(() => {
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mqMotion.matches);
    const onMotion = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mqMotion.addEventListener("change", onMotion);

    const mqDesktop = window.matchMedia("(min-width: 1024px)");
    setIsDesktop(mqDesktop.matches);
    const onDesktop = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mqDesktop.addEventListener("change", onDesktop);

    return () => {
      mqMotion.removeEventListener("change", onMotion);
      mqDesktop.removeEventListener("change", onDesktop);
    };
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
    if (reducedMotion) {
      setPhase("done");
      return;
    }
    setPhase("armed");
    raf1Ref.current = window.requestAnimationFrame(() => {
      raf1Ref.current = null;
      void sectionRef.current?.offsetHeight;
      raf2Ref.current = window.requestAnimationFrame(() => {
        raf2Ref.current = null;
        setPhase("playing");
      });
    });
  }, [clearRafs, reducedMotion]);

  React.useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (reducedMotion) {
      setPhase("done");
      return;
    }

    // Arm immediately on first load if the section starts off screen
    const rect = el.getBoundingClientRect();
    if (rect.top >= window.innerHeight || rect.bottom <= 0) {
      setPhase("armed");
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          clearRafs();
          hasPlayedRef.current = false;
          setPhase("armed");
          return;
        }
        if (entry.intersectionRatio >= 0.15 && !hasPlayedRef.current) {
          hasPlayedRef.current = true;
          triggerPlay();
        }
      },
      { threshold: [0, 0.15] }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [clearRafs, reducedMotion, triggerPlay]);

  const isArmed = phase === "armed" && !reducedMotion;
  const isDummyPrimary = cfg.primaryLink.href === "#";
  const [line1, line2] = cfg.heading.split(", ");

  return (
    <section
      ref={sectionRef}
      aria-labelledby="community-heading"
      className="w-full bg-cream-50 py-[32px] px-[16px] md:py-[48px] md:px-[3.5%]"
    >
      <div className="bg-sand-100 rounded-none relative overflow-hidden lg:h-[560px] xl:h-[670px]">
        {/* Centre text block (top on phone/tablet, centred on desktop) */}
        <div
          className={cn(
            "relative z-10 mx-auto max-w-[420px] px-6 pt-[40px] pb-[24px] md:p-[40px] text-center lg:absolute lg:left-1/2 lg:top-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2 lg:w-max lg:p-0",
            !reducedMotion && !isArmed &&
              "transition-[opacity,transform] duration-[600ms] ease-out",
            isArmed
              ? "opacity-0 translate-y-[12px] lg:translate-y-[calc(-50%+12px)]"
              : "opacity-100 translate-y-0 lg:-translate-y-1/2"
          )}
          style={isArmed ? { transition: "none" } : undefined}
        >
          <span
            aria-hidden="true"
            className="block text-[22px] leading-none text-amber-500"
          >
            ✦
          </span>

          <h2
            id="community-heading"
            className="mt-2 font-heading [font-variation-settings:'SOFT'_75] font-medium text-[34px] lg:text-[52px] leading-[1.08] text-cocoa-900"
          >
            {line2 ? (
              <>
                {line1},
                <br />
                {line2}
              </>
            ) : (
              cfg.heading
            )}
          </h2>

          <div className="mt-[24px] flex flex-col items-center">
            <a
              href={cfg.primaryLink.href}
              target={isDummyPrimary ? undefined : "_blank"}
              rel={isDummyPrimary ? undefined : "noopener noreferrer"}
              onClick={
                isDummyPrimary ? (e) => e.preventDefault() : undefined
              }
              className="min-h-[44px] inline-flex items-center justify-center font-body font-bold text-[14px] tracking-[0.12em] uppercase text-cocoa-900 underline underline-offset-[6px] hover:text-blush-700 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
            >
              {cfg.primaryLink.text}
            </a>
            <p className="mt-[12px] font-body text-[13px] text-cocoa-700">
              {cfg.primaryNote}
            </p>
          </div>
        </div>

        {/* Polaroids: swipe row on phone, 3x2 grid on tablet, scattered on desktop */}
        <div
          tabIndex={isDesktop ? undefined : 0}
          aria-label={isDesktop ? undefined : "Community photos"}
          className={cn(
            "flex overflow-x-auto snap-x snap-mandatory gap-[16px] px-[24px] pt-[12px] pb-[44px]",
            "[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden",
            "md:grid md:grid-cols-3 md:gap-[24px] md:px-[40px] md:pt-0 md:pb-[40px] md:overflow-visible",
            "lg:block lg:static lg:p-0 lg:h-full"
          )}
        >
          {cfg.photos.map((slot, index) => {
            const entry = images[slot.imageKey];
            const src = resolveEntrySrc(entry);
            const alt = slot.alt || entry?.alt || "";
            const placement = POLAROID_PLACEMENTS[index];
            const targetDeg = isDesktop
              ? placement.desktopDeg
              : placement.compactDeg;
            const isLifted = isDesktop && !reducedMotion && activeCard === index;

            const transform = isArmed
              ? "translateY(-18px) rotate(0deg)"
              : isLifted
                ? "translateY(-6px) rotate(0deg)"
                : `translateY(0px) rotate(${targetDeg}deg)`;

            const transitionDuration = isLifted
              ? "250ms"
              : activeCard === null && phase === "done"
                ? "250ms"
                : "600ms";

            const transitionDelay =
              !reducedMotion && phase === "playing" && !isLifted
                ? `${index * 90}ms`
                : "0ms";

            return (
              <div
                key={slot.imageKey}
                tabIndex={isDesktop && !reducedMotion ? 0 : undefined}
                onMouseEnter={
                  isDesktop && !reducedMotion
                    ? () => setActiveCard(index)
                    : undefined
                }
                onMouseLeave={
                  isDesktop && !reducedMotion
                    ? () => setActiveCard(null)
                    : undefined
                }
                onFocus={
                  isDesktop && !reducedMotion
                    ? () => setActiveCard(index)
                    : undefined
                }
                onBlur={
                  isDesktop && !reducedMotion
                    ? () => setActiveCard(null)
                    : undefined
                }
                className={cn(
                  "shrink-0 w-[68vw] snap-center md:w-auto lg:absolute lg:w-[150px] xl:w-[clamp(150px,13vw,200px)]",
                  placement.posClass,
                  "bg-cream-50 p-[10px] pb-[34px] rounded-none select-none",
                  "focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2",
                  !reducedMotion && !isArmed && "transition-[opacity,transform,box-shadow] ease-out",
                  isArmed ? "opacity-0" : "opacity-100",
                  isLifted && "z-20"
                )}
                style={{
                  transform,
                  boxShadow: isLifted
                    ? "0 18px 38px rgba(69,33,4,0.22)"
                    : "0 12px 30px rgba(69,33,4,0.16)",
                  ...(isArmed || reducedMotion
                    ? { transition: "none" }
                    : {
                        transitionDuration,
                        transitionDelay,
                      }),
                }}
              >
                <div className="aspect-[4/5] w-full overflow-hidden bg-sand-200/40">
                  {src && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imageLoader({ src, width: 600, quality: 75 })}
                      alt={alt}
                      loading="lazy"
                      className="w-full h-full object-cover pointer-events-none"
                    />
                  )}
                </div>

                {slot.caption ? (
                  <p className="mt-2 font-heading italic text-[13px] text-cocoa-700 text-center">
                    {slot.caption}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
