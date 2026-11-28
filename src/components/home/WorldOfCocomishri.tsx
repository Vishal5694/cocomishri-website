"use client";

import * as React from "react";
import { asset } from "@/lib/asset";
import imageLoader from "@/lib/image-loader";
import { images } from "@/lib/images";
import {
  WORLD_CONFIG,
  type WorldConfig,
  type WorldTint,
} from "@/lib/world-config";
import { cn } from "@/lib/utils";

const TINT_HEX: Record<WorldTint, string> = {
  "caramel-100": "#F7E8D8",
  "sand-100": "#F4EADD",
  "blush-100": "#F8E6DF",
  "cream-50": "#FCF8F2",
};

const SPEED_MULT: Record<WorldConfig["speed"], number> = {
  slow: 1.5,
  normal: 1,
  fast: 0.7,
};

function tokenizeWords(text: string): string[] {
  return text.trim().split(/\s+/).filter(Boolean);
}

function splitWordPunctuation(token: string): { core: string; trail: string } {
  const match = token.match(/^([^\s.,!?;:]+)([.,!?;:]*)$/);
  if (!match) return { core: token, trail: "" };
  return { core: match[1], trail: match[2] };
}

type AnimPhase = "done" | "armed" | "playing" | "holding" | "resetting";

type AnimStep =
  | { type: "word"; count: number; delayBeforeMs: number }
  | { type: "highlight"; count: number; delayBeforeMs: number }
  | { type: "closing"; delayBeforeMs: number }
  | { type: "beginReset"; delayBeforeMs: number }
  | { type: "beginNextCycle"; delayBeforeMs: number };

export function WorldOfCocomishri() {
  const cfg = WORLD_CONFIG;

  const sectionRef = React.useRef<HTMLElement>(null);
  const hasPlayedRef = React.useRef(false);
  const [phase, setPhase] = React.useState<AnimPhase>("done");
  const phaseRef = React.useRef(phase);
  phaseRef.current = phase;

  const [cycleIndex, setCycleIndex] = React.useState(0);
  const cycleIndexRef = React.useRef(cycleIndex);
  cycleIndexRef.current = cycleIndex;

  const [isInView, setIsInView] = React.useState(false);
  const [reducedMotion, setReducedMotion] = React.useState(false);
  const [shouldLoadFabric, setShouldLoadFabric] = React.useState(false);
  const [fabricDecoded, setFabricDecoded] = React.useState(false);
  const [foldsDecoded, setFoldsDecoded] = React.useState(false);
  const [isPhoneViewport, setIsPhoneViewport] = React.useState(false);
  const fabricImgRef = React.useRef<HTMLImageElement>(null);
  const [revealedWords, setRevealedWords] = React.useState(0);
  const [revealedHighlights, setRevealedHighlights] = React.useState(0);
  const [closingRevealed, setClosingRevealed] = React.useState(true);

  const timerRef = React.useRef<number | null>(null);
  const hoverResumeTimerRef = React.useRef<number | null>(null);
  const raf1Ref = React.useRef<number | null>(null);
  const raf2Ref = React.useRef<number | null>(null);
  const isPausedRef = React.useRef(false);
  const isHoveredRef = React.useRef(false);
  const isVisibleForLoopRef = React.useRef(false);
  const stoppedPermanentlyRef = React.useRef(false);
  const stepIndexRef = React.useRef(0);

  const clearTimers = React.useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (hoverResumeTimerRef.current !== null) {
      window.clearTimeout(hoverResumeTimerRef.current);
      hoverResumeTimerRef.current = null;
    }
    if (raf1Ref.current !== null) {
      window.cancelAnimationFrame(raf1Ref.current);
      raf1Ref.current = null;
    }
    if (raf2Ref.current !== null) {
      window.cancelAnimationFrame(raf2Ref.current);
      raf2Ref.current = null;
    }
  }, []);

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  React.useEffect(() => clearTimers, [clearTimers]);

  const mult = SPEED_MULT[cfg.speed];
  const ms = (val: number) => `${Math.round(val * mult)}ms`;

  const highlightSet = React.useMemo(() => {
    return new Set(
      cfg.highlightWords
        .split(",")
        .map((w) => w.trim().toLowerCase())
        .filter(Boolean)
    );
  }, [cfg.highlightWords]);

  const titleWords = React.useMemo(() => tokenizeWords(cfg.title), [cfg.title]);
  const bodyWords = React.useMemo(
    () => tokenizeWords(cfg.paragraph),
    [cfg.paragraph]
  );

  const totalBodyWords = bodyWords.length;

  const totalHighlights = React.useMemo(() => {
    let count = 0;
    for (const token of bodyWords) {
      if (highlightSet.has(splitWordPunctuation(token).core.toLowerCase())) {
        count += 1;
      }
    }
    return count;
  }, [bodyWords, highlightSet]);

  const cycleAnimateWhole = cycleIndex === 0 || cfg.loopScope === "whole";

  const steps = React.useMemo<AnimStep[]>(() => {
    const queue: AnimStep[] = [];
    const startDelay = cycleAnimateWhole ? 1700 : 500;

    bodyWords.forEach((_, idx) => {
      queue.push({
        type: "word",
        count: idx + 1,
        delayBeforeMs: Math.round((idx === 0 ? startDelay : 28) * mult),
      });
    });

    for (let h = 0; h < totalHighlights; h += 1) {
      queue.push({
        type: "highlight",
        count: h + 1,
        delayBeforeMs: Math.round((h === 0 ? 150 : 320) * mult),
      });
    }

    const closingGap = Math.max(
      250,
      1400 - 150 - Math.max(0, totalHighlights - 1) * 320
    );
    queue.push({
      type: "closing",
      delayBeforeMs: Math.round(closingGap * mult),
    });

    if (cfg.loopOn) {
      queue.push({
        type: "beginReset",
        delayBeforeMs: cfg.holdSeconds * 1000,
      });
      queue.push({
        type: "beginNextCycle",
        delayBeforeMs: 800 + 600,
      });
    }

    return queue;
  }, [
    bodyWords,
    totalHighlights,
    cycleAnimateWhole,
    cfg.loopOn,
    cfg.holdSeconds,
    mult,
  ]);

  const stepsRef = React.useRef(steps);
  stepsRef.current = steps;

  const startCycleRef = React.useRef<(nextCycle: number) => void>(() => {});

  const scheduleNextStep = React.useCallback(() => {
    if (isPausedRef.current || stoppedPermanentlyRef.current) return;
    const queue = stepsRef.current;
    const idx = stepIndexRef.current;
    if (idx >= queue.length) {
      setPhase("done");
      return;
    }
    const step = queue[idx];
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      if (isPausedRef.current || stoppedPermanentlyRef.current) return;

      if (step.type === "word") {
        setRevealedWords(step.count);
      } else if (step.type === "highlight") {
        setRevealedHighlights(step.count);
      } else if (step.type === "closing") {
        setClosingRevealed(true);
        if (cfg.loopOn) {
          setPhase("holding");
        } else {
          setPhase("done");
        }
      } else if (step.type === "beginReset") {
        setRevealedWords(0);
        setRevealedHighlights(0);
        if (cfg.loopScope === "whole") {
          setClosingRevealed(false);
        }
        setPhase("resetting");
      } else if (step.type === "beginNextCycle") {
        startCycleRef.current(cycleIndexRef.current + 1);
        return;
      }

      stepIndexRef.current = idx + 1;
      if (stepIndexRef.current < queue.length && !isPausedRef.current) {
        scheduleNextStep();
      }
    }, step.delayBeforeMs);
  }, [cfg.loopOn, cfg.loopScope]);

  const startCycle = React.useCallback(
    (nextCycle: number) => {
      clearTimers();
      if (!cfg.animationOn || reducedMotion) {
        setRevealedWords(totalBodyWords);
        setRevealedHighlights(totalHighlights);
        setClosingRevealed(true);
        setPhase("done");
        return;
      }
      const isWhole = nextCycle === 0 || cfg.loopScope === "whole";
      isPausedRef.current = false;
      stepIndexRef.current = 0;
      setCycleIndex(nextCycle);
      setRevealedWords(0);
      setRevealedHighlights(0);
      setClosingRevealed(!isWhole);
      setPhase("armed");
      raf1Ref.current = window.requestAnimationFrame(() => {
        raf1Ref.current = null;
        raf2Ref.current = window.requestAnimationFrame(() => {
          raf2Ref.current = null;
          setPhase("playing");
          scheduleNextStep();
        });
      });
    },
    [
      clearTimers,
      cfg.animationOn,
      cfg.loopScope,
      reducedMotion,
      totalBodyWords,
      totalHighlights,
      scheduleNextStep,
    ]
  );

  startCycleRef.current = startCycle;

  const showFinishedState = React.useCallback(() => {
    clearTimers();
    isPausedRef.current = false;
    stepIndexRef.current = stepsRef.current.length;
    setRevealedWords(totalBodyWords);
    setRevealedHighlights(totalHighlights);
    setClosingRevealed(true);
    setPhase("done");
  }, [clearTimers, totalBodyWords, totalHighlights]);

  const stopLoopPermanently = React.useCallback(() => {
    stoppedPermanentlyRef.current = true;
    hasPlayedRef.current = true;
    showFinishedState();
  }, [showFinishedState]);

  // Play once when >= 35% visible; pause when < 20%; resume when >= 35%
  React.useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    if (!cfg.animationOn || reducedMotion) {
      showFinishedState();
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
        if (!cfg.animationOn || reducedMotion) return;

        const ratio = entry.intersectionRatio;
        isVisibleForLoopRef.current = ratio >= 0.35;

        if (ratio >= 0.35) {
          if (stoppedPermanentlyRef.current || isHoveredRef.current) return;
          if (!hasPlayedRef.current) {
            hasPlayedRef.current = true;
            startCycle(0);
          } else if (phaseRef.current !== "done" && isPausedRef.current) {
            isPausedRef.current = false;
            scheduleNextStep();
          }
        } else if (ratio < 0.2) {
          if (phaseRef.current !== "done" && !isPausedRef.current) {
            isPausedRef.current = true;
            if (timerRef.current !== null) {
              window.clearTimeout(timerRef.current);
              timerRef.current = null;
            }
          }
        }
      },
      { threshold: [0, 0.2, 0.35] }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [
    cfg.animationOn,
    reducedMotion,
    showFinishedState,
    startCycle,
    scheduleNextStep,
  ]);

  // Customizer Replay button listener
  React.useEffect(() => {
    const handleReplay = () => {
      stoppedPermanentlyRef.current = false;
      hasPlayedRef.current = true;
      startCycle(0);
    };
    window.addEventListener("cm-world-replay", handleReplay);
    return () => window.removeEventListener("cm-world-replay", handleReplay);
  }, [startCycle]);

  const handleMouseEnter = () => {
    isHoveredRef.current = true;
    if (hoverResumeTimerRef.current !== null) {
      window.clearTimeout(hoverResumeTimerRef.current);
      hoverResumeTimerRef.current = null;
    }
    if (!stoppedPermanentlyRef.current && phaseRef.current !== "done") {
      showFinishedState();
    }
  };

  const handleMouseLeave = () => {
    isHoveredRef.current = false;
    if (
      stoppedPermanentlyRef.current ||
      !cfg.loopOn ||
      !cfg.animationOn ||
      reducedMotion
    ) {
      return;
    }
    hoverResumeTimerRef.current = window.setTimeout(() => {
      hoverResumeTimerRef.current = null;
      if (
        !isHoveredRef.current &&
        !stoppedPermanentlyRef.current &&
        isVisibleForLoopRef.current
      ) {
        setRevealedWords(0);
        setRevealedHighlights(0);
        if (cfg.loopScope === "whole") {
          setClosingRevealed(false);
        }
        setPhase("resetting");
        stepIndexRef.current = Math.max(0, stepsRef.current.length - 1);
        isPausedRef.current = false;
        scheduleNextStep();
      }
    }, 2000);
  };

  const isArmed = phase === "armed";
  const isPlaying = phase === "playing";
  const isResetting = phase === "resetting";
  const isDone =
    phase === "done" ||
    phase === "holding" ||
    !cfg.animationOn ||
    reducedMotion;
  const hideWhole = (isArmed || isResetting) && cycleAnimateWhole;
  const hideText = isArmed || isResetting;
  const loopsRunning = isInView && !reducedMotion;

  let runningHighlightIdx = 0;

  const fabricEntry = images["world-fabric"];
  const foldsEntry = images["world-fabric-folds"];
  const isDev = process.env.NODE_ENV !== "production";
  const showSample =
    isDev || process.env.NEXT_PUBLIC_SHOW_SAMPLE_IMAGES === "true";
  const fabricImgSrc =
    fabricEntry?.src || (showSample ? fabricEntry?.sampleSrc : null);
  const foldsImgSrc =
    foldsEntry?.src || (showSample ? foldsEntry?.sampleSrc : null);

  const showFabricPhoto =
    cfg.background === "fabric-photo" && Boolean(fabricImgSrc);
  const showWoven =
    cfg.background === "woven" ||
    (cfg.background === "fabric-photo" && !fabricImgSrc);

  // Track viewport width for fabric image request (828 phone / 1280 desktop, never doubled by DPR)
  React.useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    setIsPhoneViewport(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setIsPhoneViewport(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Start loading fabric photo well before section enters viewport (rootMargin 800px)
  React.useEffect(() => {
    const el = sectionRef.current;
    if (!el || !showFabricPhoto || shouldLoadFabric) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoadFabric(true);
          observer.disconnect();
        }
      },
      { rootMargin: "800px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [showFabricPhoto, shouldLoadFabric]);

  const resolvedFabricUrl = React.useMemo(() => {
    if (!fabricImgSrc || !shouldLoadFabric) return null;
    return imageLoader({
      src: fabricImgSrc,
      width: isPhoneViewport ? 828 : 1280,
      quality: 50,
    });
  }, [fabricImgSrc, shouldLoadFabric, isPhoneViewport]);

  const resolvedFoldsUrl = React.useMemo(() => {
    if (!cfg.foldsOn || !foldsImgSrc || !shouldLoadFabric) return null;
    return imageLoader({
      src: foldsImgSrc,
      width: isPhoneViewport ? 828 : 1400,
      quality: 55,
    });
  }, [cfg.foldsOn, foldsImgSrc, shouldLoadFabric, isPhoneViewport]);

  // Decode wave folds image off-screen before fading in
  React.useEffect(() => {
    if (!resolvedFoldsUrl) return;
    let cancelled = false;
    const img = new window.Image();
    img.decoding = "async";
    img.src = resolvedFoldsUrl;
    const decodeAndShow = async () => {
      try {
        if (typeof img.decode === "function") {
          await img.decode();
        }
      } catch {
        // Ignore decode errors and reveal folds
      }
      if (!cancelled) {
        setFoldsDecoded(true);
      }
    };
    if (img.complete && img.naturalWidth > 0) {
      decodeAndShow();
    } else {
      img.addEventListener("load", decodeAndShow, { once: true });
    }
    return () => {
      cancelled = true;
      img.removeEventListener("load", decodeAndShow);
    };
  }, [resolvedFoldsUrl]);

  // Decode fabric photo off-screen before fading in
  React.useEffect(() => {
    const img = fabricImgRef.current;
    if (!img || !resolvedFabricUrl) return;
    let cancelled = false;
    const decodeAndShow = async () => {
      try {
        if (typeof img.decode === "function") {
          await img.decode();
        }
      } catch {
        // Ignore decode errors and reveal image
      }
      if (!cancelled) {
        setFabricDecoded(true);
      }
    };
    if (img.complete && img.naturalWidth > 0) {
      decodeAndShow();
    } else {
      img.addEventListener("load", decodeAndShow, { once: true });
    }
    return () => {
      cancelled = true;
      img.removeEventListener("load", decodeAndShow);
    };
  }, [resolvedFabricUrl]);

  const baseBgHex = TINT_HEX[cfg.fabricTint];
  const weaveMult = cfg.weaveStrength / 100;
  const grainOpacity =
    (showFabricPhoto ? 0.04 : 0.06) * (cfg.grainStrength / 100);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="world-heading"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={stopLoopPermanently}
      onFocus={stopLoopPermanently}
      onKeyDown={stopLoopPermanently}
      style={
        {
          backgroundColor: baseBgHex,
          contain: "paint",
          "--w-pad-d": `${cfg.sectionPadding}px`,
          "--w-pad-m": `${Math.round(cfg.sectionPadding * (72 / 112))}px`,
        } as React.CSSProperties
      }
      className="relative w-full overflow-hidden px-6 py-[var(--w-pad-m)] lg:py-[var(--w-pad-d)] text-center"
    >
      {/* Compositor-isolated decorative background & watermark */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none select-none"
        style={{
          contain: "strict",
          isolation: "isolate",
          transform: "translateZ(0)",
        }}
      >
        {/* Real Fabric Photo Background */}
        {showFabricPhoto && fabricImgSrc && (
          <>
            {resolvedFabricUrl && (
              <img
                ref={fabricImgRef}
                src={resolvedFabricUrl}
                alt=""
                sizes="100vw"
                loading="lazy"
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover"
                style={{
                  objectPosition: `${cfg.fabricPosX}% ${cfg.fabricPosY}%`,
                  opacity: fabricDecoded ? 1 : 0,
                  transition: "opacity 0.4s ease",
                }}
              />
            )}
            {/* Wave Folds Layer */}
            {cfg.foldsOn && resolvedFoldsUrl && (
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  backgroundImage: `url("${resolvedFoldsUrl}")`,
                  backgroundSize: "cover",
                  backgroundPosition: cfg.foldPosition,
                  backgroundRepeat: "no-repeat",
                  mixBlendMode: "multiply",
                  opacity: foldsDecoded ? cfg.foldOpacity : 0,
                  transition: "opacity 0.4s ease",
                }}
              />
            )}
            {/* Centre Glow */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(252, 248, 242, 0.45) 0%, rgba(252, 248, 242, 0) 70%)",
              }}
            />
            {/* Fine Grain Tile */}
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: `url("${asset("/textures/grain.webp")}")`,
                backgroundRepeat: "repeat",
                opacity: grainOpacity,
              }}
            />
          </>
        )}

        {/* Woven Fabric Fallback / Pattern */}
        {showWoven && (
          <>
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: [
                  `repeating-linear-gradient(0deg, rgba(69, 33, 4, ${(0.03 * weaveMult).toFixed(4)}) 0 1px, transparent 1px 3px)`,
                  `repeating-linear-gradient(90deg, rgba(69, 33, 4, ${(0.04 * weaveMult).toFixed(4)}) 0 1px, transparent 1px 4px)`,
                ].join(", "),
              }}
            />

            {/* Fine Grain Tile */}
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: `url("${asset("/textures/grain.webp")}")`,
                backgroundRepeat: "repeat",
                opacity: grainOpacity,
              }}
            />

            {/* Soft Cream Vignette (lighter centre for readability) */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(252, 248, 242, 0.55) 0%, transparent 72%)",
              }}
            />
          </>
        )}

        {/* Mascot Watermark ("Printed into the Fabric") */}
        {cfg.watermarkOn && (
          <div className="absolute inset-0 flex items-center justify-center">
            <img
              src={asset("/brand/mascot.svg")}
              alt=""
              loading="lazy"
              decoding="async"
              style={{
                width: `min(${cfg.watermarkSize}px, 92vw)`,
                height: "auto",
                opacity: hideWhole ? 0 : cfg.watermarkOpacity,
                transform: `translateY(${cfg.watermarkOffsetY}%)`,
                maskImage: `url("${asset("/textures/ink-mask.webp")}")`,
                WebkitMaskImage: `url("${asset("/textures/ink-mask.webp")}")`,
                maskSize: "256px 256px",
                WebkitMaskSize: "256px 256px",
                maskRepeat: "repeat",
                WebkitMaskRepeat: "repeat",
                transition:
                  isResetting && !reducedMotion && cycleAnimateWhole
                    ? "opacity 800ms ease 0ms"
                    : isPlaying && !reducedMotion && cycleAnimateWhole
                      ? `opacity ${ms(1600)} ease 0ms`
                      : undefined,
              }}
            />
          </div>
        )}
      </div>

      {/* Decorative Floating Crystals */}
      {cfg.crystalsOn && (
        <div
          aria-hidden="true"
          className="hidden min-[375px]:block pointer-events-none select-none"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            className="absolute left-[8%] top-[16%]"
            style={{
              willChange: "transform",
              animation: !reducedMotion
                ? "cm-world-float 7s ease-in-out 0s infinite"
                : undefined,
              animationPlayState: loopsRunning ? "running" : "paused",
            }}
          >
            <path
              d="M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z"
              fill="#D27821"
            />
          </svg>

          <svg
            width="12"
            height="12"
            viewBox="0 0 16 16"
            className="absolute right-[10%] top-[24%]"
            style={{
              willChange: "transform",
              animation: !reducedMotion
                ? "cm-world-float 7s ease-in-out 1.4s infinite"
                : undefined,
              animationPlayState: loopsRunning ? "running" : "paused",
            }}
          >
            <path
              d="M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z"
              fill="#D18F5A"
            />
          </svg>

          <span
            className="absolute left-[12%] bottom-[20%] size-[11px] rounded-[3px] bg-sand-300"
            style={{
              willChange: "transform",
              animation: !reducedMotion
                ? "cm-world-float 7s ease-in-out 2.6s infinite"
                : undefined,
              animationPlayState: loopsRunning ? "running" : "paused",
            }}
          />

          <span
            className="absolute right-[14%] bottom-[28%] size-[10px] rounded-[3px] bg-blush-100 border border-blush-500/30"
            style={{
              willChange: "transform",
              animation: !reducedMotion
                ? "cm-world-float 7s ease-in-out 3.8s infinite"
                : undefined,
              animationPlayState: loopsRunning ? "running" : "paused",
            }}
          />

          <span
            className="absolute right-[30%] top-[8%] size-[8px] rounded-full bg-blush-500"
            style={{
              willChange: "transform",
              animation: !reducedMotion
                ? "cm-world-float 7s ease-in-out 4.9s infinite"
                : undefined,
              animationPlayState: loopsRunning ? "running" : "paused",
            }}
          />
        </div>
      )}

      {/* Text Content */}
      <div className="relative z-10 mx-auto max-w-5xl flex flex-col items-center">
        {/* Title (h2 = "THE WORLD OF" + real Cocomishri wordmark logo) */}
        <h2
          id="world-heading"
          className="flex flex-col items-center"
        >
          <span
            style={
              {
                "--w-eb-d": `${cfg.eyebrowSizeDesktop}px`,
                "--w-eb-m": `${cfg.eyebrowSizeMobile}px`,
              } as React.CSSProperties
            }
            className="block font-heading [font-variation-settings:'SOFT'_75] font-medium text-cocoa-900 tracking-[0.18em] leading-[1.1] mb-[10px] text-[length:var(--w-eb-m)] lg:text-[length:var(--w-eb-d)]"
          >
            {titleWords.map((word, idx) => (
              <React.Fragment key={`wt-${idx}`}>
                <span
                  className="inline-block"
                  style={{
                    opacity: hideWhole ? 0 : 1,
                    transform: hideWhole ? "translateY(14px)" : "translateY(0)",
                    transition:
                      isResetting && !reducedMotion && cycleAnimateWhole
                        ? "opacity 800ms ease 0ms, transform 800ms ease 0ms"
                        : isPlaying && !reducedMotion && cycleAnimateWhole
                          ? `opacity ${ms(800)} ease ${ms(100 + idx * 140)}, transform ${ms(800)} ease ${ms(100 + idx * 140)}`
                          : undefined,
                  }}
                >
                  {word}
                </span>
                {idx < titleWords.length - 1 && " "}
              </React.Fragment>
            ))}
          </span>

          <img
            src={asset("/brand/wordmark.svg")}
            alt="Cocomishri"
            width={573}
            height={137}
            decoding="async"
            style={
              {
                "--w-logo-d": `min(${cfg.logoWidthDesktop}px, 84vw)`,
                "--w-logo-m": `min(${cfg.logoWidthMobile}px, 84vw)`,
                opacity: hideWhole ? 0 : 1,
                transform: hideWhole ? "scale(0.96)" : "scale(1)",
                transition:
                  isResetting && !reducedMotion && cycleAnimateWhole
                    ? "opacity 800ms ease 0ms, transform 800ms ease 0ms"
                    : isPlaying && !reducedMotion && cycleAnimateWhole
                      ? `opacity ${ms(900)} ease-out ${ms(450)}, transform ${ms(900)} ease-out ${ms(450)}`
                      : undefined,
              } as React.CSSProperties
            }
            className="block mx-auto h-auto w-[var(--w-logo-m)] lg:w-[var(--w-logo-d)]"
          />
        </h2>

        {/* Subtitle */}
        <p
          className="mt-4 font-heading italic font-normal text-cocoa-700 text-[19px] lg:text-[24px] leading-snug"
          style={{
            opacity: hideWhole ? 0 : 1,
            transform: hideWhole ? "translateY(8px)" : "translateY(0)",
            transition:
              isResetting && !reducedMotion && cycleAnimateWhole
                ? "opacity 800ms ease 0ms, transform 800ms ease 0ms"
                : isPlaying && !reducedMotion && cycleAnimateWhole
                  ? `opacity ${ms(800)} ease ${ms(800)}, transform ${ms(800)} ease ${ms(800)}`
                  : undefined,
          }}
        >
          {cfg.subtitle}
        </p>

        {/* Stitch Line */}
        {cfg.stitchOn ? (
          <svg
            aria-hidden="true"
            viewBox="0 0 230 22"
            fill="none"
            className="w-[170px] lg:w-[220px] h-auto mx-auto mt-[14px] mb-7"
          >
            <defs>
              <mask id="cm-world-stitch-mask">
                <path
                  d="M4 14 C 50 2, 90 22, 130 10 S 200 4, 226 12"
                  stroke="#FFFFFF"
                  strokeWidth="4"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray="260"
                  strokeDashoffset={hideText ? 260 : 0}
                  style={{
                    transition:
                      isResetting && !reducedMotion
                        ? "stroke-dashoffset 800ms ease 0ms"
                        : isPlaying && !reducedMotion
                          ? `stroke-dashoffset ${ms(1400)} ease ${ms(cycleAnimateWhole ? 1200 : 0)}`
                          : undefined,
                  }}
                />
              </mask>
            </defs>
            <path
              d="M4 14 C 50 2, 90 22, 130 10 S 200 4, 226 12"
              stroke="#D4917F"
              strokeWidth="2"
              strokeDasharray="7 6"
              strokeLinecap="round"
              fill="none"
              mask="url(#cm-world-stitch-mask)"
            />
          </svg>
        ) : (
          <div className="h-7" aria-hidden="true" />
        )}

        {/* Paragraph */}
        <p
          style={
            {
              "--w-body-d": `${cfg.bodySize}px`,
              "--w-body-m": `${Math.max(14, cfg.bodySize - 2)}px`,
              "--w-p-max": `${cfg.paragraphMaxWidthRem}rem`,
            } as React.CSSProperties
          }
          className="w-full md:max-w-[44rem] lg:max-w-[var(--w-p-max)] mb-7 font-body font-normal leading-[1.8] text-cocoa-700 text-[length:var(--w-body-m)] lg:text-[length:var(--w-body-d)]"
        >
          {bodyWords.map((token, wIdx) => {
            const { core, trail } = splitWordPunctuation(token);
            const isHighlighted = highlightSet.has(core.toLowerCase());
            const hIdx = isHighlighted ? runningHighlightIdx : -1;
            if (isHighlighted) {
              runningHighlightIdx += 1;
            }

            const isWordInked =
              !isResetting && (isDone || !cfg.inkOn || wIdx < revealedWords);
            const wordColor = isWordInked ? undefined : "#E3CFB6";
            const isMarkerShown =
              !isResetting &&
              (isDone || (hIdx >= 0 && hIdx < revealedHighlights));

            const wordTransition =
              isResetting && !reducedMotion && cfg.inkOn
                ? "color 800ms ease 0ms"
                : isPlaying && !reducedMotion && cfg.inkOn
                  ? `color ${ms(400)} ease`
                  : undefined;

            const highlightTransition =
              isResetting && !reducedMotion
                ? [
                    cfg.inkOn ? "color 800ms ease 0ms" : "",
                    "background-size 800ms ease 0ms",
                  ]
                    .filter(Boolean)
                    .join(", ")
                : isPlaying && !reducedMotion
                  ? [
                      cfg.inkOn ? `color ${ms(400)} ease` : "",
                      `background-size ${ms(500)} ease`,
                    ]
                      .filter(Boolean)
                      .join(", ")
                  : undefined;

            return (
              <React.Fragment key={`bw-${wIdx}`}>
                <span
                  style={{
                    color: wordColor,
                    transition: wordTransition,
                  }}
                >
                  {isHighlighted ? (
                    <>
                      <span
                        className="text-cocoa-900 font-semibold px-[1px]"
                        style={{
                          color: wordColor,
                          backgroundImage:
                            "linear-gradient(to top, #F8E6DF 45%, transparent 45%)",
                          backgroundRepeat: "no-repeat",
                          backgroundSize: isMarkerShown
                            ? "100% 100%"
                            : "0% 100%",
                          transition: highlightTransition,
                        }}
                      >
                        {core}
                      </span>
                      {trail}
                    </>
                  ) : (
                    token
                  )}
                </span>
                {wIdx < bodyWords.length - 1 && " "}
              </React.Fragment>
            );
          })}
        </p>

        {/* Closing */}
        <p
          className="font-heading italic font-normal text-cocoa-900 text-[18px] lg:text-[22px]"
          style={{
            opacity:
              (isDone || closingRevealed) && !hideWhole ? 1 : 0,
            transform:
              (isDone || closingRevealed) && !hideWhole
                ? "translateY(0)"
                : "translateY(8px)",
            transition:
              isResetting && !reducedMotion && cycleAnimateWhole
                ? "opacity 800ms ease 0ms, transform 800ms ease 0ms"
                : isPlaying && !reducedMotion
                  ? `opacity ${ms(800)} ease, transform ${ms(800)} ease`
                  : undefined,
          }}
        >
          {cfg.closing}
        </p>

        {/* Optional Bottom Mascot (OFF by default) */}
        {cfg.mascotOn && (
          <div className="mt-6 flex justify-center">
            <img
              src={asset("/brand/mascot.svg")}
              alt=""
              loading="lazy"
              style={
                {
                  "--w-mascot-d": `${cfg.mascotWidth}px`,
                  "--w-mascot-m": `${Math.round(cfg.mascotWidth * (104 / 128))}px`,
                  animation:
                    cfg.mascotBreathing && !reducedMotion
                      ? "cm-world-breathe 6s ease-in-out infinite"
                      : undefined,
                  animationPlayState: loopsRunning ? "running" : "paused",
                } as React.CSSProperties
              }
              className="h-auto w-[var(--w-mascot-m)] lg:w-[var(--w-mascot-d)]"
            />
          </div>
        )}
      </div>

      <style>{`
        @keyframes cm-world-float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-9px) rotate(8deg); }
        }
        @keyframes cm-world-breathe {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-3px); }
        }
      `}</style>
    </section>
  );
}
