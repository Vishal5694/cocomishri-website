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
    if (reducedMotion) {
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
  }, [clearRafs, reducedMotion]);

  React.useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (reducedMotion) {
      setPhase("done");
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!hasPlayedRef.current) {
            hasPlayedRef.current = true;
            triggerPlay();
          }
        } else {
          hasPlayedRef.current = false;
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion, triggerPlay]);

  const isArmed = phase === "armed" && !reducedMotion;
  const isAnimating = !reducedMotion && (isArmed || phase === "playing");
  const isDummyButton = cfg.button.href === "#";
  const [line1, line2] = cfg.heading.split(", ");

  const textAnimClass = cn(
    !reducedMotion &&
      "transition-[opacity,transform] duration-[600ms] ease-out",
    isArmed ? "opacity-0 translate-y-[12px]" : "opacity-100 translate-y-0"
  );

  return (
    <section
      ref={sectionRef}
      aria-labelledby="community-heading"
      className="w-full bg-cream-50 p-[16px] md:py-[48px] md:px-[3.5%]"
    >
      <div className="bg-cocoa-900 rounded-none px-[20px] py-[32px] md:py-[56px] md:px-[4%]">
        <div className="grid grid-cols-1 lg:grid-cols-2 items-center gap-[32px] lg:gap-[48px]">
          {/* Text: top on phone/tablet, right column on desktop */}
          <div className="order-1 lg:order-2 lg:pl-[4%] text-left">
            <p
              className={cn(
                "font-body font-semibold text-[12px] tracking-[0.2em] uppercase text-caramel-100",
                textAnimClass
              )}
              style={isAnimating ? { transitionDelay: "0ms" } : undefined}
            >
              {cfg.eyebrow}
            </p>

            <h2
              id="community-heading"
              className={cn(
                "mt-[14px] font-heading [font-variation-settings:'SOFT'_75] font-medium text-[34px] lg:text-[52px] leading-[1.08] text-cream-50",
                textAnimClass
              )}
              style={isAnimating ? { transitionDelay: "100ms" } : undefined}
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

            <p
              className={cn(
                "mt-[18px] font-body text-[16px] leading-[1.7] text-caramel-100 max-w-[26rem]",
                textAnimClass
              )}
              style={isAnimating ? { transitionDelay: "200ms" } : undefined}
            >
              {cfg.body}
            </p>

            <div
              className={cn("mt-[24px]", textAnimClass)}
              style={isAnimating ? { transitionDelay: "300ms" } : undefined}
            >
              <a
                href={cfg.button.href}
                target={isDummyButton ? undefined : "_blank"}
                rel={isDummyButton ? undefined : "noopener noreferrer"}
                onClick={
                  isDummyButton ? (e) => e.preventDefault() : undefined
                }
                className="inline-flex items-center justify-center min-h-[44px] rounded-pill bg-caramel-500 text-cocoa-900 font-body font-bold text-[13px] tracking-[0.12em] uppercase px-[26px] py-[14px] transition-colors hover:bg-caramel-700 hover:text-cream-50 focus-visible:bg-caramel-700 focus-visible:text-cream-50 focus-visible:outline-2 focus-visible:outline-cream-50 focus-visible:outline-offset-2"
              >
                {cfg.button.text}
              </a>
            </div>
          </div>

          {/* Mosaic: bottom on phone/tablet, left column on desktop */}
          <div className="order-2 lg:order-1 grid grid-cols-2 gap-[8px] md:grid-cols-[2fr_1fr_1fr] md:grid-rows-2 md:gap-[10px] md:h-[440px] lg:h-[520px]">
            {cfg.photos.map((slot, index) => {
              const entry = images[slot.imageKey];
              const src = resolveEntrySrc(entry);
              const alt = slot.alt || entry?.alt || "";
              const isBig = index === 0;

              const tileClass = cn(
                "relative block rounded-[20px] overflow-hidden bg-sand-100/10",
                isBig
                  ? "col-span-2 aspect-[4/5] md:col-span-1 md:row-span-2 md:aspect-auto md:h-full"
                  : "aspect-square md:aspect-auto md:h-full",
                isBig
                  ? !reducedMotion &&
                      "transition-[opacity,transform] duration-[900ms] ease-out"
                  : !reducedMotion &&
                      "transition-opacity duration-[600ms] ease-out",
                isBig
                  ? isArmed
                    ? "opacity-0 scale-[1.04]"
                    : "opacity-100 scale-100"
                  : isArmed
                    ? "opacity-0"
                    : "opacity-100"
              );

              const tileStyle =
                !isBig && isAnimating
                  ? { transitionDelay: `${(index - 1) * 80}ms` }
                  : undefined;

              const imgEl = src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={imageLoader({
                    src,
                    width: isBig ? 1200 : 800,
                    quality: 75,
                  })}
                  alt={alt}
                  loading="lazy"
                  style={{ objectPosition: `${slot.focusX}% ${slot.focusY}%` }}
                  className="w-full h-full object-cover"
                />
              ) : null;

              if (slot.href) {
                return (
                  <a
                    key={slot.imageKey}
                    href={slot.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={alt || "Cocomishri community photo"}
                    className={cn(
                      tileClass,
                      "focus-visible:outline-2 focus-visible:outline-cream-50 focus-visible:outline-offset-2"
                    )}
                    style={tileStyle}
                  >
                    {imgEl}
                  </a>
                );
              }

              return (
                <div key={slot.imageKey} className={tileClass} style={tileStyle}>
                  {imgEl}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
