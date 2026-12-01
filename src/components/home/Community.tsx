"use client";

import * as React from "react";
import imageLoader from "@/lib/image-loader";
import { COMMUNITY_CONFIG } from "@/lib/community-config";
import { images, type ImageEntry } from "@/lib/images";
import { siteConfig } from "@/lib/site-config";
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
  const isDummyPrimary = cfg.primaryLink.href === "#";
  const [line1, line2] = cfg.heading.split(", ");

  return (
    <section
      ref={sectionRef}
      aria-labelledby="community-heading"
      className="w-full bg-cream-50 py-[48px] px-[3.5%]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] items-center gap-[32px] lg:gap-[40px]">
        {/* Text column: top on phone/tablet, right 40% vertically centred on desktop */}
        <div
          className={cn(
            "order-1 lg:order-2 flex flex-col items-center justify-center text-center",
            !reducedMotion &&
              "transition-[opacity,transform] duration-[600ms] ease-out",
            isArmed ? "opacity-0 translate-y-[12px]" : "opacity-100 translate-y-0"
          )}
        >
          <h2
            id="community-heading"
            className="font-heading [font-variation-settings:'SOFT'_75] font-medium text-[32px] lg:text-[46px] leading-[1.08] text-cocoa-900"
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

          <div className="mt-[26px] flex flex-col items-center">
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
            <p className="mt-1 font-body text-[13px] text-cocoa-700">
              {cfg.primaryNote}
            </p>
          </div>

          <a
            href={cfg.secondaryLink.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-[18px] min-h-[44px] inline-flex items-center justify-center font-body font-bold text-[13px] tracking-[0.12em] uppercase text-cocoa-900 underline underline-offset-[6px] hover:text-blush-700 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
          >
            {cfg.secondaryLink.text}
          </a>
        </div>

        {/* Photo grid: bottom on phone/tablet, left 60% on desktop */}
        <div className="order-2 lg:order-1 grid grid-cols-2 md:grid-cols-3 gap-[4px]">
          {cfg.photos.map((slot, index) => {
            const entry = images[slot.imageKey];
            const src = resolveEntrySrc(entry);
            const alt = slot.alt || entry?.alt || "";
            const href = slot.href || siteConfig.social.instagram.url;

            return (
              <a
                key={slot.imageKey}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={alt || "See this on Instagram"}
                className={cn(
                  "group relative block aspect-[3/4] rounded-none overflow-hidden bg-sand-100 focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2",
                  !reducedMotion && "transition-opacity duration-[500ms] ease-out",
                  isArmed ? "opacity-0" : "opacity-100"
                )}
                style={
                  !reducedMotion && (isArmed || phase === "playing")
                    ? { transitionDelay: `${index * 60}ms` }
                    : undefined
                }
              >
                {src && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imageLoader({ src, width: 800, quality: 75 })}
                    alt={alt}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-[400ms] ease-out group-hover:scale-[1.03]"
                  />
                )}
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
