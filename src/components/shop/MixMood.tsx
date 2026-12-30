"use client";

import * as React from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { shopPageContent } from "@/content/pages/shop";
import { cartActions } from "@/lib/cart/cart-store";
import { MIX_MOOD, type MixMoodLook } from "@/lib/catalog/mix-mood";
import type { SampleProduct } from "@/lib/mock/sample-products";
import { formatINR } from "@/lib/site-config";
import { showToast } from "@/lib/ui/toast-store";
import { cn } from "@/lib/utils";

const SHOW_SAMPLE_PRODUCTS =
  process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS === "true";

type WipeKind = "top" | "bottom" | "full";

interface WipeOverlay {
  src: string;
  kind: WipeKind;
  active: boolean;
}

const WIPE_DURATION_MS: Record<WipeKind, number> = {
  top: 380,
  bottom: 380,
  full: 450,
};

function getWipeClipPath(kind: WipeKind, active: boolean): string {
  if (kind === "top") {
    return active ? "inset(0% 0% 40% 0%)" : "inset(0% 0% 100% 0%)";
  }
  if (kind === "bottom") {
    return active ? "inset(60% 0% 0% 0%)" : "inset(100% 0% 0% 0%)";
  }
  return active ? "inset(0% 0% 0% 0%)" : "inset(0% 100% 0% 0%)";
}

interface MixMoodProps {
  products: readonly SampleProduct[];
}

export function MixMood({ products }: MixMoodProps) {
  const { mixMood } = shopPageContent;

  const productBySlug = React.useMemo(() => {
    const map = new Map<string, SampleProduct>();
    for (const p of products) map.set(p.slug, p);
    return map;
  }, [products]);

  const [topId, setTopId] = React.useState<string>(MIX_MOOD.tops[0].id);
  const [bottomId, setBottomId] = React.useState<string>(
    MIX_MOOD.bottoms[0].id,
  );
  const [selectedSize, setSelectedSize] = React.useState<string | null>(null);
  const [changedPart, setChangedPart] = React.useState<"top" | "bottom" | null>(
    null,
  );
  const [isPlaying, setIsPlaying] = React.useState(false);

  const initialLook = MIX_MOOD.looks[0];
  const [baseSrc, setBaseSrc] = React.useState<string>(initialLook.src);
  const [overlay, setOverlay] = React.useState<WipeOverlay | null>(null);
  const [preloaded, setPreloaded] = React.useState(false);

  const sectionRef = React.useRef<HTMLElement>(null);
  const wipeTimerRef = React.useRef<number | null>(null);
  const rafRef = React.useRef<number | null>(null);
  const playTimerRef = React.useRef<number | null>(null);
  const touchStartRef = React.useRef<{ x: number; y: number } | null>(null);
  const lastTouchRef = React.useRef<{ x: number; y: number } | null>(null);
  const preventZoneClickRef = React.useRef(false);

  const topPiece =
    MIX_MOOD.tops.find((t) => t.id === topId) ?? MIX_MOOD.tops[0];
  const bottomPiece =
    MIX_MOOD.bottoms.find((b) => b.id === bottomId) ?? MIX_MOOD.bottoms[0];

  const currentLook: MixMoodLook =
    MIX_MOOD.looks.find((l) => l.top === topPiece.id && l.bottom === bottomPiece.id) ??
    MIX_MOOD.looks[0];

  const topProduct = productBySlug.get(topPiece.productSlug);
  const bottomProduct = productBySlug.get(bottomPiece.productSlug);

  const topPrice = topProduct?.priceSample ?? topProduct?.price ?? 0;
  const bottomPrice = bottomProduct?.priceSample ?? bottomProduct?.price ?? 0;
  const totalPrice = topPrice + bottomPrice;

  const sharedSizes = React.useMemo(() => {
    const a = topProduct?.sizes ?? [];
    const b = bottomProduct?.sizes ?? [];
    return a.filter((s) => b.includes(s));
  }, [topProduct, bottomProduct]);

  const activeSize =
    selectedSize && sharedSizes.includes(selectedSize) ? selectedSize : null;

  const prefersReducedMotion = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const clearWipeTimers = React.useCallback(() => {
    if (wipeTimerRef.current !== null) {
      window.clearTimeout(wipeTimerRef.current);
      wipeTimerRef.current = null;
    }
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const triggerLookTransition = React.useCallback(
    (nextSrc: string, kind: WipeKind) => {
      clearWipeTimers();
      if (prefersReducedMotion()) {
        setOverlay(null);
        setBaseSrc(nextSrc);
        return 0;
      }
      setOverlay((prev) => {
        if (prev) setBaseSrc(prev.src);
        return { src: nextSrc, kind, active: false };
      });
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = window.requestAnimationFrame(() => {
          setOverlay((cur) => (cur ? { ...cur, active: true } : null));
        });
      });
      const duration = WIPE_DURATION_MS[kind];
      wipeTimerRef.current = window.setTimeout(() => {
        wipeTimerRef.current = null;
        setBaseSrc(nextSrc);
        setOverlay(null);
      }, duration);
      return duration;
    },
    [clearWipeTimers],
  );

  const selectLook = React.useCallback(
    (
      nextTopId: string,
      nextBottomId: string,
      kind: WipeKind,
      highlight: "top" | "bottom" | null,
    ) => {
      const target =
        MIX_MOOD.looks.find(
          (l) => l.top === nextTopId && l.bottom === nextBottomId,
        ) ?? MIX_MOOD.looks[0];
      setTopId(nextTopId);
      setBottomId(nextBottomId);
      setChangedPart(highlight);
      return triggerLookTransition(target.src, kind);
    },
    [triggerLookTransition],
  );

  const stopPlaying = React.useCallback(() => {
    setIsPlaying(false);
    if (playTimerRef.current !== null) {
      window.clearTimeout(playTimerRef.current);
      playTimerRef.current = null;
    }
  }, []);

  const handleNextTop = () => {
    stopPlaying();
    const idx = MIX_MOOD.tops.findIndex((t) => t.id === topPiece.id);
    const next = MIX_MOOD.tops[(idx + 1) % MIX_MOOD.tops.length];
    selectLook(next.id, bottomPiece.id, "top", "top");
  };

  const handleNextBottom = () => {
    stopPlaying();
    const idx = MIX_MOOD.bottoms.findIndex((b) => b.id === bottomPiece.id);
    const next = MIX_MOOD.bottoms[(idx + 1) % MIX_MOOD.bottoms.length];
    selectLook(topPiece.id, next.id, "bottom", "bottom");
  };

  const handleJumpStep = (stepNumber: number) => {
    stopPlaying();
    const target = MIX_MOOD.looks.find((l) => l.step === stepNumber);
    if (!target) return;
    if (target.top === topPiece.id && target.bottom === bottomPiece.id) return;
    selectLook(target.top, target.bottom, "full", null);
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopPlaying();
      return;
    }
    if (currentLook.step >= MIX_MOOD.looks.length) {
      const first = MIX_MOOD.looks[0];
      selectLook(first.top, first.bottom, "full", null);
    }
    setIsPlaying(true);
  };

  // Auto-advance during Play: 2.2s after each wipe completes, stop at look 6
  React.useEffect(() => {
    if (!isPlaying) return;
    const currentIndex = MIX_MOOD.looks.findIndex(
      (l) => l.step === currentLook.step,
    );
    if (currentIndex < 0 || currentIndex >= MIX_MOOD.looks.length - 1) {
      setIsPlaying(false);
      return;
    }
    const wipeDelay = prefersReducedMotion() ? 0 : WIPE_DURATION_MS.full;
    playTimerRef.current = window.setTimeout(() => {
      const next = MIX_MOOD.looks[currentIndex + 1];
      selectLook(next.top, next.bottom, "full", null);
      if (next.step >= MIX_MOOD.looks.length) {
        window.setTimeout(
          () => setIsPlaying(false),
          prefersReducedMotion() ? 0 : WIPE_DURATION_MS.full,
        );
      }
    }, wipeDelay + 2200);

    return () => {
      if (playTimerRef.current !== null) {
        window.clearTimeout(playTimerRef.current);
        playTimerRef.current = null;
      }
    };
  }, [isPlaying, currentLook.step, selectLook]);

  // Preload all 6 photos near viewport & pause Play when scrolled out of view
  React.useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          setPreloaded(true);
        } else {
          stopPlaying();
        }
      },
      { rootMargin: "250px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [stopPlaying]);

  React.useEffect(() => {
    if (!preloaded || typeof window === "undefined") return;
    for (const look of MIX_MOOD.looks) {
      const img = new window.Image();
      img.src = look.src;
    }
  }, [preloaded]);

  React.useEffect(() => {
    return () => {
      clearWipeTimers();
      if (playTimerRef.current !== null) {
        window.clearTimeout(playTimerRef.current);
      }
    };
  }, [clearWipeTimers]);

  const handleAddLook = () => {
    if (!activeSize || !topProduct || !bottomProduct) return;
    cartActions.addItem(
      {
        productId: topProduct.slug,
        slug: topProduct.slug,
        name: topPiece.name,
        image: topProduct.image,
        colour: topPiece.colour,
        size: activeSize,
        unitPrice: topPrice,
      },
      1,
    );
    cartActions.addItem(
      {
        productId: bottomProduct.slug,
        slug: bottomProduct.slug,
        name: bottomPiece.name,
        image: bottomProduct.image,
        colour: bottomPiece.colour,
        size: activeSize,
        unitPrice: bottomPrice,
      },
      1,
    );
    showToast({
      message: shopPageContent.mixMatch.addedToastLabel,
      actionLabel: shopPageContent.mixMatch.viewBagLabel,
      href: "/bag",
    });
  };

  if (!SHOW_SAMPLE_PRODUCTS || products.length === 0) return null;

  const nextLook =
    MIX_MOOD.looks[currentLook.step % MIX_MOOD.looks.length] ?? MIX_MOOD.looks[0];

  return (
    <section
      id="mix-match"
      ref={sectionRef}
      aria-labelledby="shop-mood-heading"
      className="bg-sand-100 py-12 lg:py-16"
    >
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.15fr] lg:gap-x-12 lg:items-center">
          {/* Header block (Top on both mobile and desktop left column) */}
          <div className="lg:col-start-1">
            <div className="flex items-center justify-between gap-4 font-body text-[10px] font-bold uppercase tracking-[0.14em] text-blush-700">
              <span>{mixMood.brandLabel}</span>
              <span>{mixMood.volumeLabel}</span>
            </div>

            <h2
              id="shop-mood-heading"
              className="mt-3 font-heading font-medium text-[42px] lg:text-[64px] leading-[0.95] text-cocoa-900"
              style={{ fontVariationSettings: '"SOFT" 75' }}
            >
              {mixMood.headingPrefix}
              <em className="italic text-blush-700">{mixMood.headingItalic}</em>
            </h2>

            <p className="mt-3 font-body text-[13px] font-bold uppercase tracking-[0.06em] text-cocoa-700">
              {mixMood.sub}
            </p>
          </div>

          {/* Photo card (Middle on mobile, Right column spanning rows on desktop) */}
          <div className="my-6 lg:my-0 lg:col-start-2 lg:row-start-1 lg:row-span-2">
            <div
              className="relative mx-auto w-full max-w-[496px] aspect-[4/5] max-h-[620px] rounded-[24px] overflow-hidden bg-sand-100 select-none touch-pan-y [-webkit-touch-callout:none]"
              onTouchStart={(e) => {
                const t = e.touches[0];
                if (!t) return;
                const pt = { x: t.clientX, y: t.clientY };
                touchStartRef.current = pt;
                lastTouchRef.current = pt;
                preventZoneClickRef.current = false;
              }}
              onTouchMove={(e) => {
                const start = touchStartRef.current;
                const t = e.touches[0];
                if (!start || !t) return;
                lastTouchRef.current = { x: t.clientX, y: t.clientY };
                const dx = t.clientX - start.x;
                const dy = t.clientY - start.y;
                if (Math.hypot(dx, dy) > 10) {
                  preventZoneClickRef.current = true;
                }
              }}
              onTouchEnd={(e) => {
                const start = touchStartRef.current;
                const last = lastTouchRef.current;
                touchStartRef.current = null;
                lastTouchRef.current = null;
                if (!start) return;
                const t = e.changedTouches[0];
                const endX = t ? t.clientX : last?.x;
                const endY = t ? t.clientY : last?.y;
                if (endX === undefined || endY === undefined) return;
                const dx = endX - start.x;
                const dy = endY - start.y;
                if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
                  preventZoneClickRef.current = true;
                  stopPlaying();
                  const delta = dx < 0 ? 1 : -1;
                  const nextStep =
                    ((currentLook.step - 1 + delta + MIX_MOOD.looks.length) %
                      MIX_MOOD.looks.length) +
                    1;
                  const target = MIX_MOOD.looks.find(
                    (l) => l.step === nextStep,
                  );
                  if (target) {
                    selectLook(target.top, target.bottom, "full", null);
                  }
                  window.setTimeout(() => {
                    preventZoneClickRef.current = false;
                  }, 300);
                }
              }}
            >
              {/* Base photo */}
              <Image
                src={baseSrc}
                alt={`${topPiece.name} with ${bottomPiece.name}`}
                fill
                priority={false}
                sizes="(min-width: 1024px) 46vw, 94vw"
                className="object-cover"
              />

              {/* Next look hidden preload */}
              <Image
                src={nextLook.src}
                alt=""
                fill
                aria-hidden="true"
                sizes="(min-width: 1024px) 46vw, 94vw"
                className="object-cover opacity-0 pointer-events-none"
              />

              {/* Clip-path wipe overlay */}
              {overlay ? (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    clipPath: getWipeClipPath(overlay.kind, overlay.active),
                    transition: `clip-path ${WIPE_DURATION_MS[overlay.kind]}ms cubic-bezier(0.22, 1, 0.36, 1)`,
                  }}
                >
                  <Image
                    src={overlay.src}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 46vw, 94vw"
                    className="object-cover"
                  />
                </div>
              ) : null}

              {/* Top tap zone (0 to 60%) */}
              <button
                type="button"
                aria-label={`${mixMood.nextTop}, now ${topPiece.name}`}
                onClick={() => {
                  if (preventZoneClickRef.current) {
                    preventZoneClickRef.current = false;
                    return;
                  }
                  handleNextTop();
                }}
                className="group/zone absolute top-0 left-0 right-0 h-[60%] z-10 cursor-pointer focus-visible:outline-none"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2 rounded-t-[18px] rounded-b-[10px] border-[1.5px] border-dashed border-[rgba(69,33,4,0.2)] opacity-0 group-hover/zone:opacity-100 group-active/zone:opacity-100 group-focus-visible/zone:opacity-100 transition-opacity motion-reduce:transition-none"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 rounded-full bg-cocoa-900 text-cream-50 font-body text-[10.5px] font-bold px-3 py-1.5 shadow-sm opacity-85 lg:opacity-0 lg:group-hover/zone:opacity-100 lg:group-focus-visible/zone:opacity-100 transition-opacity motion-reduce:transition-none"
                >
                  {mixMood.nextTop} ↻
                </span>
              </button>

              {/* Bottom tap zone (60% to 100%) */}
              <button
                type="button"
                aria-label={`${mixMood.nextBottom}, now ${bottomPiece.name}`}
                onClick={() => {
                  if (preventZoneClickRef.current) {
                    preventZoneClickRef.current = false;
                    return;
                  }
                  handleNextBottom();
                }}
                className="group/zone absolute bottom-0 left-0 right-0 h-[40%] z-10 cursor-pointer focus-visible:outline-none"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2 rounded-b-[18px] rounded-t-[10px] border-[1.5px] border-dashed border-[rgba(69,33,4,0.2)] opacity-0 group-hover/zone:opacity-100 group-active/zone:opacity-100 group-focus-visible/zone:opacity-100 transition-opacity motion-reduce:transition-none"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 rounded-full bg-cocoa-900 text-cream-50 font-body text-[10.5px] font-bold px-3 py-1.5 shadow-sm opacity-85 lg:opacity-0 lg:group-hover/zone:opacity-100 lg:group-focus-visible/zone:opacity-100 transition-opacity motion-reduce:transition-none"
                >
                  {mixMood.nextBottom} ↻
                </span>
              </button>

              {/* Sample photo tag bottom-left */}
              {MIX_MOOD.isSample ? (
                <span className="pointer-events-none absolute bottom-3.5 left-3.5 z-20 rounded-full bg-cream-50/85 px-2.5 py-1 font-body text-[10px] font-bold uppercase tracking-[0.06em] text-cocoa-900">
                  {mixMood.sampleTag}
                </span>
              ) : null}

              {/* Play button bottom-right */}
              <button
                type="button"
                aria-label={isPlaying ? mixMood.pauseLabel : mixMood.playLabel}
                aria-pressed={isPlaying}
                onClick={(e) => {
                  e.stopPropagation();
                  handleTogglePlay();
                }}
                className="absolute bottom-3.5 right-3.5 z-20 w-[46px] h-[46px] rounded-full bg-blush-700 text-cream-50 flex items-center justify-center shadow-md cursor-pointer hover:bg-blush-800 transition-colors focus-visible:outline-2 focus-visible:outline-cream-50 focus-visible:outline-offset-2"
              >
                {isPlaying ? (
                  <Pause size={18} fill="currentColor" aria-hidden="true" />
                ) : (
                  <Play
                    size={18}
                    fill="currentColor"
                    className="translate-x-[1px]"
                    aria-hidden="true"
                  />
                )}
              </button>
            </div>
          </div>

          {/* Details & controls block (Bottom on mobile, Left column below header on desktop) */}
          <div className="lg:col-start-1 flex flex-col">
            {/* Pieces list: order-2 on mobile, order-1 on desktop */}
            <div className="order-2 lg:order-1 mt-6 lg:mt-8 grid grid-cols-2 gap-4 lg:grid-cols-1 lg:gap-[22px]">
              <div>
                <p className="font-body text-[10px] font-bold uppercase tracking-[0.14em] text-blush-700">
                  {mixMood.topLabel}
                </p>
                <p
                  key={topPiece.id}
                  className={cn(
                    "mt-1 font-body text-[12.5px] font-bold uppercase tracking-[0.04em] text-cocoa-900",
                    changedPart === "top" &&
                      "animate-[fadeIn_250ms_ease-out] motion-reduce:animate-none",
                  )}
                >
                  {topPiece.name}
                </p>
                <p className="mt-0.5 font-body text-[12px] text-cocoa-700">
                  {topPiece.colour} · {formatINR(topPrice)}
                </p>
              </div>

              <div>
                <p className="font-body text-[10px] font-bold uppercase tracking-[0.14em] text-blush-700">
                  {mixMood.bottomLabel}
                </p>
                <p
                  key={bottomPiece.id}
                  className={cn(
                    "mt-1 font-body text-[12.5px] font-bold uppercase tracking-[0.04em] text-cocoa-900",
                    changedPart === "bottom" &&
                      "animate-[fadeIn_250ms_ease-out] motion-reduce:animate-none",
                  )}
                >
                  {bottomPiece.name}
                </p>
                <p className="mt-0.5 font-body text-[12px] text-cocoa-700">
                  {bottomPiece.colour} · {formatINR(bottomPrice)}
                </p>
              </div>
            </div>

            {/* Step line + step counter: order-1 on mobile, order-2 on desktop */}
            <div className="order-1 lg:order-2 lg:mt-7 flex flex-col">
              <p
                key={currentLook.step}
                className="order-2 lg:order-1 mt-3 lg:mt-0 font-heading text-[20px] text-cocoa-900"
              >
                {currentLook.line}
              </p>

              <div
                role="radiogroup"
                aria-label="Outfit looks"
                className="order-1 lg:order-2 lg:mt-3 flex flex-wrap items-center gap-2"
              >
                {MIX_MOOD.looks.map((look, idx) => {
                  const isActive = look.step === currentLook.step;
                  const label = String(look.step).padStart(2, "0");
                  return (
                    <button
                      key={look.step}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      aria-label={`Look ${look.step}: ${look.line}`}
                      onClick={() => handleJumpStep(look.step)}
                      onKeyDown={(e) => {
                        if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                          e.preventDefault();
                          const next =
                            MIX_MOOD.looks[(idx + 1) % MIX_MOOD.looks.length];
                          handleJumpStep(next.step);
                        } else if (
                          e.key === "ArrowLeft" ||
                          e.key === "ArrowUp"
                        ) {
                          e.preventDefault();
                          const prev =
                            MIX_MOOD.looks[
                              (idx - 1 + MIX_MOOD.looks.length) %
                                MIX_MOOD.looks.length
                            ];
                          handleJumpStep(prev.step);
                        }
                      }}
                      className={cn(
                        "font-body text-[11px] font-bold px-1.5 py-0.5 rounded-[4px] tabular-nums transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700",
                        isActive
                          ? "bg-cocoa-900 text-cream-50"
                          : "text-cocoa-500 hover:text-cocoa-900",
                      )}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size chips + Add button: order-3 on both */}
            <div className="order-3 mt-6">
              <p className="font-body text-[10px] font-bold uppercase tracking-[0.14em] text-blush-700">
                {mixMood.sizeLabel}
              </p>
              <div
                role="radiogroup"
                aria-label={mixMood.sizeLabel}
                className="mt-2 flex flex-wrap gap-2"
              >
                {sharedSizes.map((sz) => {
                  const selected = activeSize === sz;
                  return (
                    <button
                      key={sz}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setSelectedSize(sz)}
                      className={cn(
                        "min-h-[36px] px-3.5 rounded-full border font-body text-[12px] font-bold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700",
                        selected
                          ? "bg-cocoa-900 border-cocoa-900 text-cream-50"
                          : "bg-cream-50 border-sand-300 text-cocoa-900 hover:border-cocoa-900",
                      )}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={!activeSize}
                onClick={handleAddLook}
                className={cn(
                  "mt-4 w-full lg:w-auto min-h-[48px] px-7 rounded-full font-body text-[13px] font-bold tracking-[0.04em] transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2",
                  activeSize
                    ? "bg-cocoa-900 text-cream-50 hover:bg-cocoa-800 cursor-pointer"
                    : "bg-sand-300/70 text-cocoa-500 cursor-not-allowed",
                )}
              >
                {activeSize
                  ? `${mixMood.addLabel} · ${formatINR(totalPrice)}`
                  : mixMood.addDisabledLabel}
              </button>
            </div>

            <p className="sr-only" aria-live="polite">
              {`Look ${currentLook.step}: ${topPiece.name} with ${bottomPiece.name}`}
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
