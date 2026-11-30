"use client";

import * as React from "react";
import Link from "next/link";
import imageLoader from "@/lib/image-loader";
import { images, type ImageEntry } from "@/lib/images";
import { STORY_VIDEO_CONFIG } from "@/lib/story-video-config";
import { Sparkle } from "@/components/ui/sparkle";
import { cn } from "@/lib/utils";

function resolveEntrySrc(entry: ImageEntry | undefined): string | null {
  if (!entry) return null;
  const isDev = process.env.NODE_ENV !== "production";
  const showSample =
    isDev || process.env.NEXT_PUBLIC_SHOW_SAMPLE_IMAGES === "true";
  return entry.src || (showSample ? entry.sampleSrc : null);
}

export function StoryVideo() {
  const cfg = STORY_VIDEO_CONFIG;

  const sectionRef = React.useRef<HTMLElement>(null);
  const bgVideoRef = React.useRef<HTMLVideoElement>(null);
  const fgVideoRef = React.useRef<HTMLVideoElement>(null);
  const hasPlayedRef = React.useRef(false);
  const raf1Ref = React.useRef<number | null>(null);
  const raf2Ref = React.useRef<number | null>(null);

  const [phase, setPhase] = React.useState<"done" | "armed" | "playing">(
    "done"
  );
  const [isInView, setIsInView] = React.useState(false);
  const [reducedMotion, setReducedMotion] = React.useState(false);
  const [videoFailed, setVideoFailed] = React.useState(false);

  React.useEffect(() => {
    setVideoFailed(false);
  }, [cfg.videoSrc]);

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
        const bgV = bgVideoRef.current;
        const fgV = fgVideoRef.current;
        if (entry.isIntersecting && entry.intersectionRatio >= 0.25) {
          if (cfg.animationOn && !reducedMotion && !hasPlayedRef.current) {
            hasPlayedRef.current = true;
            triggerPlay();
          }
          if (bgV && fgV && !reducedMotion) {
            if (Math.abs(bgV.currentTime - fgV.currentTime) > 0.15) {
              fgV.currentTime = bgV.currentTime;
            }
            bgV.play().catch(() => {});
            fgV.play().catch(() => {});
          }
        } else if (!entry.isIntersecting) {
          clearRafs();
          hasPlayedRef.current = false;
          if (cfg.animationOn && !reducedMotion) {
            setPhase("armed");
          }
          bgV?.pause();
          fgV?.pause();
        }
      },
      { threshold: [0, 0.25] }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [cfg.animationOn, clearRafs, reducedMotion, triggerPlay]);

  const handleVideoError = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const v = e.currentTarget;
    if (v.networkState === HTMLMediaElement.NETWORK_NO_SOURCE || Boolean(v.error)) {
      setVideoFailed(true);
    }
  };

  const posterEntry = images[cfg.posterKey] as ImageEntry | undefined;
  const phonePosterEntry = images[cfg.phonePosterKey] as ImageEntry | undefined;
  const posterRaw = resolveEntrySrc(posterEntry);
  const phonePosterRaw = resolveEntrySrc(phonePosterEntry) ?? posterRaw;

  const bgPosterUrl = posterRaw
    ? imageLoader({ src: posterRaw, width: 1400, quality: 55 })
    : null;
  const fgPosterUrl = posterRaw
    ? imageLoader({ src: posterRaw, width: 900, quality: 55 })
    : null;
  const phonePosterUrl = phonePosterRaw
    ? imageLoader({ src: phonePosterRaw, width: 900, quality: 55 })
    : null;

  const trimmedVideo = cfg.videoSrc.trim();
  const trimmedWebm = cfg.videoSrcWebm.trim();
  const showVideo =
    (Boolean(trimmedVideo) || Boolean(trimmedWebm)) &&
    !videoFailed &&
    !reducedMotion;
  const resolvedVideoSrc = showVideo && trimmedVideo ? trimmedVideo : null;
  const resolvedWebmSrc = showVideo && trimmedWebm ? trimmedWebm : null;

  const isArmed = phase === "armed";
  const isPlaying = phase === "playing";
  const isVideoRight = (cfg.videoSide as string) === "right";

  return (
    <section
      ref={sectionRef}
      aria-labelledby="story-video-heading"
      style={{
        minHeight: `min(${cfg.sectionHeightVh}vh, 960px)`,
      }}
      className="relative w-full overflow-hidden bg-cocoa-900 flex items-center justify-center"
    >
      {/* Background Blurred & Darkened Media */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none select-none overflow-hidden"
        style={{
          opacity: isArmed ? 0 : 1,
          transition:
            isPlaying && !reducedMotion ? "opacity 1s ease 0ms" : undefined,
        }}
      >
        {showVideo && (resolvedWebmSrc || resolvedVideoSrc) ? (
          <video
            ref={bgVideoRef}
            poster={bgPosterUrl ?? undefined}
            muted
            loop
            playsInline
            autoPlay
            preload="metadata"
            onError={handleVideoError}
            className="w-full h-full object-cover"
            style={{
              filter: `blur(${cfg.blurPx}px)`,
              transform: "scale(1.1)",
            }}
          >
            {resolvedVideoSrc && (
              <source src={resolvedVideoSrc} type="video/mp4" />
            )}
            {resolvedWebmSrc && (
              <source src={resolvedWebmSrc} type="video/webm" />
            )}
          </video>
        ) : bgPosterUrl ? (
          <img
            src={bgPosterUrl}
            alt=""
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
            style={{
              filter: `blur(${cfg.blurPx}px)`,
              transform: "scale(1.1)",
            }}
          />
        ) : null}

        <div
          className="absolute inset-0"
          style={{
            backgroundColor: "#452104",
            opacity: cfg.overlayStrength / 100,
          }}
        />
      </div>

      {/* Foreground Framed Cards */}
      <div className="relative z-10 w-full mx-auto max-w-[1100px] px-[20px] py-[48px] md:px-6 md:py-[80px]">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-4 lg:gap-6 items-stretch">
          {/* Framed Video / Poster Card */}
          <div
            className={cn(
              "order-1",
              isVideoRight ? "md:order-2" : "md:order-1"
            )}
            style={{
              opacity: isArmed ? 0 : 1,
              transform: isArmed ? "translateY(24px)" : "translateY(0)",
              transition:
                isPlaying && !reducedMotion
                  ? "opacity 0.9s ease 150ms, transform 0.9s ease 150ms"
                  : undefined,
            }}
          >
            <div className="bg-cream-50 p-3 md:p-4 h-full flex">
              <div className="relative w-full aspect-[4/5] md:aspect-[3/4] overflow-hidden bg-cocoa-900">
                {showVideo && (resolvedWebmSrc || resolvedVideoSrc) ? (
                  <video
                    ref={fgVideoRef}
                    poster={fgPosterUrl ?? undefined}
                    muted
                    loop
                    playsInline
                    autoPlay
                    preload="metadata"
                    aria-hidden="true"
                    onError={handleVideoError}
                    className="w-full h-full object-cover"
                    style={{ objectPosition: "60% 50%" }}
                  >
                    {resolvedVideoSrc && (
                      <source src={resolvedVideoSrc} type="video/mp4" />
                    )}
                    {resolvedWebmSrc && (
                      <source src={resolvedWebmSrc} type="video/webm" />
                    )}
                  </video>
                ) : fgPosterUrl ? (
                  <picture className="block w-full h-full">
                    {phonePosterUrl && (
                      <source
                        media="(max-width: 767px)"
                        srcSet={phonePosterUrl}
                      />
                    )}
                    <img
                      src={fgPosterUrl}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                      style={{
                        objectPosition: "60% 50%",
                        animation:
                          cfg.kenBurnsOn && !reducedMotion
                            ? "cm-story-kenburns 14s ease-in-out infinite alternate"
                            : undefined,
                        animationPlayState:
                          isInView && !reducedMotion ? "running" : "paused",
                      }}
                    />
                  </picture>
                ) : null}
              </div>
            </div>
          </div>

          {/* Cream Story Card */}
          <div
            className={cn(
              "order-2",
              isVideoRight ? "md:order-1" : "md:order-2"
            )}
            style={{
              opacity: isArmed ? 0 : 1,
              transform: isArmed ? "translateY(24px)" : "translateY(0)",
              transition:
                isPlaying && !reducedMotion
                  ? "opacity 0.9s ease 300ms, transform 0.9s ease 300ms"
                  : undefined,
            }}
          >
            <div className="bg-cream-50 h-full px-6 py-10 md:px-7 md:py-10 lg:px-12 lg:py-16 flex flex-col items-center justify-center text-center">
              <p className="font-body font-semibold text-[12px] uppercase tracking-[0.18em] text-caramel-700">
                {cfg.label}
              </p>

              <h2
                id="story-video-heading"
                className="font-heading [font-variation-settings:'SOFT'_75] font-medium text-cocoa-900 text-[30px] md:text-[32px] lg:text-[40px] leading-[1.1] mt-3 mb-5"
              >
                {cfg.title}
              </h2>

              <Sparkle
                size={16}
                className="text-amber-500 shrink-0"
                aria-hidden="true"
              />

              <p className="font-body font-normal text-[15px] lg:text-[16px] leading-[1.75] text-cocoa-700 max-w-[26rem] mx-auto my-5">
                {cfg.body}
              </p>

              <p className="font-heading italic font-normal text-[20px] text-cocoa-900 mt-2 mb-1.5">
                {cfg.quote}
              </p>

              <p className="font-body font-semibold text-[12px] uppercase tracking-[0.14em] text-cocoa-700">
                {cfg.quoteBy}
              </p>

              <Link
                href={cfg.href}
                className="mt-7 inline-flex items-center justify-center min-h-[44px] px-2 font-body font-semibold text-[13px] uppercase tracking-[0.12em] text-cocoa-900 underline underline-offset-4 hover:text-cocoa-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-900 focus-visible:ring-offset-2"
              >
                {cfg.linkText}
              </Link>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes cm-story-kenburns {
          from { transform: scale(1); }
          to { transform: scale(1.06); }
        }
      `}</style>
    </section>
  );
}
