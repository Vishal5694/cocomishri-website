"use client";

import * as React from "react";
import { Pause, Play } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { shopPageContent } from "@/content/pages/shop";
import { asset } from "@/lib/asset";
import { cartActions } from "@/lib/cart/cart-store";
import { MIX_MOOD } from "@/lib/catalog/mix-mood";
import type { SampleProduct } from "@/lib/mock/sample-products";
import { formatINR } from "@/lib/site-config";
import { showToast } from "@/lib/ui/toast-store";
import { cn } from "@/lib/utils";

const SHOW_SAMPLE_PRODUCTS =
  process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS === "true";

type PartKey = "head" | "top" | "bottom";

interface PartWipeState {
  baseSrc: string;
  overlaySrc: string | null;
  active: boolean;
}

interface SelectionSnapshot {
  headSlug: string | null;
  topSlug: string;
  layerSlug: string | null;
  bottomSlug: string;
  socksSlug: string | null;
  shoesName: string;
}

const WIPE_MS = 380;

function getZoneClipPath(part: PartKey, active: boolean): string {
  const [headStart, headEnd] = MIX_MOOD.zones.head;
  const [topStart, topEnd] = MIX_MOOD.zones.top;
  const [botStart] = MIX_MOOD.zones.bottom;

  if (part === "head") {
    const startPct = Math.round(headStart * 100);
    const endBottomPct = Math.round((1 - headEnd) * 100);
    const initBottomPct = Math.round((1 - headStart) * 100);
    return active
      ? `inset(${startPct}% 0% ${endBottomPct}% 0%)`
      : `inset(${startPct}% 0% ${initBottomPct}% 0%)`;
  }
  if (part === "top") {
    const startPct = Math.round(topStart * 100);
    const endBottomPct = Math.round((1 - topEnd) * 100);
    const initBottomPct = Math.round((1 - topStart) * 100);
    return active
      ? `inset(${startPct}% 0% ${endBottomPct}% 0%)`
      : `inset(${startPct}% 0% ${initBottomPct}% 0%)`;
  }
  const endTopPct = Math.round(botStart * 100);
  return active
    ? `inset(${endTopPct}% 0% 0% 0%)`
    : "inset(100% 0% 0% 0%)";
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

  const initialPreset = MIX_MOOD.presets[0];
  const [headId, setHeadId] = React.useState<string>(initialPreset.head);
  const [topId, setTopId] = React.useState<string>(initialPreset.top);
  const [bottomId, setBottomId] = React.useState<string>(initialPreset.bottom);
  const [prevSnapshot, setPrevSnapshot] =
    React.useState<SelectionSnapshot | null>(null);

  const [selectedSize, setSelectedSize] = React.useState<string | null>(null);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [preloaded, setPreloaded] = React.useState(false);

  const initHead =
    MIX_MOOD.head.find((h) => h.id === initialPreset.head) ?? MIX_MOOD.head[0];
  const initTop =
    MIX_MOOD.top.find((t) => t.id === initialPreset.top) ?? MIX_MOOD.top[0];
  const initBottom =
    MIX_MOOD.bottom.find((b) => b.id === initialPreset.bottom) ??
    MIX_MOOD.bottom[0];

  const [wipes, setWipes] = React.useState<Record<PartKey, PartWipeState>>({
    head: { baseSrc: initHead.layer, overlaySrc: null, active: false },
    top: { baseSrc: initTop.layer, overlaySrc: null, active: false },
    bottom: { baseSrc: initBottom.layer, overlaySrc: null, active: false },
  });

  const sectionRef = React.useRef<HTMLElement>(null);
  const wipeTimersRef = React.useRef<Record<PartKey, number | null>>({
    head: null,
    top: null,
    bottom: null,
  });
  const rafRef = React.useRef<number | null>(null);
  const playTimerRef = React.useRef<number | null>(null);
  const touchStartRef = React.useRef<{ x: number; y: number } | null>(null);
  const lastTouchRef = React.useRef<{ x: number; y: number } | null>(null);
  const preventZoneClickRef = React.useRef(false);

  const headOpt = MIX_MOOD.head.find((h) => h.id === headId) ?? MIX_MOOD.head[0];
  const topOpt = MIX_MOOD.top.find((t) => t.id === topId) ?? MIX_MOOD.top[0];
  const bottomOpt =
    MIX_MOOD.bottom.find((b) => b.id === bottomId) ?? MIX_MOOD.bottom[0];

  const matchedPreset =
    MIX_MOOD.presets.find(
      (p) =>
        p.head === headOpt.id &&
        p.top === topOpt.id &&
        p.bottom === bottomOpt.id,
    ) ?? null;

  const currentSnapshot: SelectionSnapshot = React.useMemo(
    () => ({
      headSlug: headOpt.item?.slug ?? null,
      topSlug: topOpt.top.slug,
      layerSlug: topOpt.layer2?.slug ?? null,
      bottomSlug: bottomOpt.bottom.slug,
      socksSlug: bottomOpt.socks?.slug ?? null,
      shoesName: bottomOpt.shoes.styledWith,
    }),
    [headOpt, topOpt, bottomOpt],
  );

  const headProd = headOpt.item
    ? productBySlug.get(headOpt.item.slug)
    : undefined;
  const topProd = productBySlug.get(topOpt.top.slug);
  const layerProd = topOpt.layer2
    ? productBySlug.get(topOpt.layer2.slug)
    : undefined;
  const bottomProd = productBySlug.get(bottomOpt.bottom.slug);
  const socksProd = bottomOpt.socks
    ? productBySlug.get(bottomOpt.socks.slug)
    : undefined;

  const pricedProducts = React.useMemo(() => {
    const list: SampleProduct[] = [];
    if (headProd) list.push(headProd);
    if (topProd) list.push(topProd);
    if (layerProd) list.push(layerProd);
    if (bottomProd) list.push(bottomProd);
    if (socksProd) list.push(socksProd);
    return list;
  }, [headProd, topProd, layerProd, bottomProd, socksProd]);

  const totalPrice = pricedProducts.reduce(
    (sum, p) => sum + (p.priceSample ?? p.price ?? 0),
    0,
  );

  const sharedSizes = React.useMemo(() => {
    const sized = pricedProducts.filter(
      (p) => !(p.sizes.length === 1 && p.sizes[0] === "Free size"),
    );
    if (sized.length === 0) return ["Free size"];
    return sized[0].sizes.filter((sz) =>
      sized.every((p) => p.sizes.includes(sz)),
    );
  }, [pricedProducts]);

  const activeSize =
    selectedSize && sharedSizes.includes(selectedSize) ? selectedSize : null;

  const prefersReducedMotion = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const triggerPartWipes = React.useCallback(
    (changes: Partial<Record<PartKey, string>>) => {
      const entries = Object.entries(changes) as [PartKey, string][];
      if (entries.length === 0) return;

      if (prefersReducedMotion()) {
        setWipes((prev) => {
          const next = { ...prev };
          for (const [part, src] of entries) {
            next[part] = { baseSrc: src, overlaySrc: null, active: false };
          }
          return next;
        });
        return;
      }

      for (const [part] of entries) {
        const t = wipeTimersRef.current[part];
        if (t !== null) {
          window.clearTimeout(t);
          wipeTimersRef.current[part] = null;
        }
      }
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }

      setWipes((prev) => {
        const next = { ...prev };
        for (const [part, src] of entries) {
          const cur = prev[part];
          next[part] = {
            baseSrc: cur.overlaySrc ?? cur.baseSrc,
            overlaySrc: src,
            active: false,
          };
        }
        return next;
      });

      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = window.requestAnimationFrame(() => {
          setWipes((prev) => {
            const next = { ...prev };
            for (const [part] of entries) {
              if (prev[part].overlaySrc) {
                next[part] = { ...prev[part], active: true };
              }
            }
            return next;
          });
        });
      });

      for (const [part, src] of entries) {
        wipeTimersRef.current[part] = window.setTimeout(() => {
          wipeTimersRef.current[part] = null;
          setWipes((prev) => ({
            ...prev,
            [part]: { baseSrc: src, overlaySrc: null, active: false },
          }));
        }, WIPE_MS);
      }
    },
    [],
  );

  const applySelection = React.useCallback(
    (nextHeadId: string, nextTopId: string, nextBottomId: string) => {
      const changes: Partial<Record<PartKey, string>> = {};
      if (nextHeadId !== headOpt.id) {
        const nextH =
          MIX_MOOD.head.find((h) => h.id === nextHeadId) ?? MIX_MOOD.head[0];
        changes.head = nextH.layer;
      }
      if (nextTopId !== topOpt.id) {
        const nextT =
          MIX_MOOD.top.find((t) => t.id === nextTopId) ?? MIX_MOOD.top[0];
        changes.top = nextT.layer;
      }
      if (nextBottomId !== bottomOpt.id) {
        const nextB =
          MIX_MOOD.bottom.find((b) => b.id === nextBottomId) ??
          MIX_MOOD.bottom[0];
        changes.bottom = nextB.layer;
      }
      if (Object.keys(changes).length === 0) return;

      setPrevSnapshot(currentSnapshot);
      setHeadId(nextHeadId);
      setTopId(nextTopId);
      setBottomId(nextBottomId);
      triggerPartWipes(changes);
    },
    [headOpt.id, topOpt.id, bottomOpt.id, currentSnapshot, triggerPartWipes],
  );

  const stopPlaying = React.useCallback(() => {
    setIsPlaying(false);
    if (playTimerRef.current !== null) {
      window.clearTimeout(playTimerRef.current);
      playTimerRef.current = null;
    }
  }, []);

  const handleCyclePart = (part: PartKey) => {
    stopPlaying();
    if (part === "head") {
      const idx = MIX_MOOD.head.findIndex((h) => h.id === headOpt.id);
      const next = MIX_MOOD.head[(idx + 1) % MIX_MOOD.head.length];
      applySelection(next.id, topOpt.id, bottomOpt.id);
      return;
    }
    if (part === "top") {
      const idx = MIX_MOOD.top.findIndex((t) => t.id === topOpt.id);
      const next = MIX_MOOD.top[(idx + 1) % MIX_MOOD.top.length];
      applySelection(headOpt.id, next.id, bottomOpt.id);
      return;
    }
    const idx = MIX_MOOD.bottom.findIndex((b) => b.id === bottomOpt.id);
    const next = MIX_MOOD.bottom[(idx + 1) % MIX_MOOD.bottom.length];
    applySelection(headOpt.id, topOpt.id, next.id);
  };

  const handleJumpPreset = (stepNumber: number) => {
    stopPlaying();
    const preset = MIX_MOOD.presets.find((p) => p.step === stepNumber);
    if (!preset) return;
    applySelection(preset.head, preset.top, preset.bottom);
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopPlaying();
      return;
    }
    const first = MIX_MOOD.presets[0];
    if (
      headOpt.id !== first.head ||
      topOpt.id !== first.top ||
      bottomOpt.id !== first.bottom
    ) {
      applySelection(first.head, first.top, first.bottom);
    }
    setIsPlaying(true);
  };

  // Play: runs presets 1 -> 6 every 2.4s after each wipe, then stops on 6
  React.useEffect(() => {
    if (!isPlaying) return;
    const curStep = matchedPreset?.step ?? 1;
    const curIdx = MIX_MOOD.presets.findIndex((p) => p.step === curStep);
    if (curIdx < 0 || curIdx >= MIX_MOOD.presets.length - 1) {
      setIsPlaying(false);
      return;
    }
    const wipeDelay = prefersReducedMotion() ? 0 : WIPE_MS;
    playTimerRef.current = window.setTimeout(() => {
      const next = MIX_MOOD.presets[curIdx + 1];
      applySelection(next.head, next.top, next.bottom);
      if (next.step >= MIX_MOOD.presets.length) {
        window.setTimeout(
          () => setIsPlaying(false),
          prefersReducedMotion() ? 0 : WIPE_MS,
        );
      }
    }, wipeDelay + 2400);

    return () => {
      if (playTimerRef.current !== null) {
        window.clearTimeout(playTimerRef.current);
        playTimerRef.current = null;
      }
    };
  }, [isPlaying, matchedPreset?.step, applySelection]);

  // Preload all 10 layers near viewport & pause Play when scrolled out of view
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
    const srcs = [
      ...MIX_MOOD.head.map((h) => h.layer),
      ...MIX_MOOD.top.map((t) => t.layer),
      ...MIX_MOOD.bottom.map((b) => b.layer),
    ];
    for (const src of srcs) {
      const img = new window.Image();
      img.src = src;
    }
  }, [preloaded]);

  React.useEffect(() => {
    const timers = wipeTimersRef.current;
    return () => {
      for (const k of ["head", "top", "bottom"] as const) {
        if (timers[k] !== null) window.clearTimeout(timers[k]!);
      }
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      if (playTimerRef.current !== null)
        window.clearTimeout(playTimerRef.current);
    };
  }, []);

  const handleAddLook = () => {
    if (!activeSize || pricedProducts.length === 0) return;
    for (const p of pricedProducts) {
      const isFreeSize = p.sizes.length === 1 && p.sizes[0] === "Free size";
      cartActions.addItem(
        {
          productId: p.slug,
          slug: p.slug,
          name: p.name,
          image: p.image,
          colour: p.colours[0] ?? "Cream",
          size: isFreeSize ? "Free size" : activeSize,
          unitPrice: p.priceSample ?? p.price ?? 0,
        },
        1,
      );
    }
    showToast({
      message: shopPageContent.mixMatch.addedToastLabel,
      actionLabel: shopPageContent.mixMatch.viewBagLabel,
      href: "/bag",
    });
  };

  if (!SHOW_SAMPLE_PRODUCTS || products.length === 0) return null;

  const isFaded = (sameAsPrev: boolean) =>
    prevSnapshot !== null && sameAsPrev;

  const headSame =
    prevSnapshot !== null && currentSnapshot.headSlug === prevSnapshot.headSlug;
  const topSame =
    prevSnapshot !== null && currentSnapshot.topSlug === prevSnapshot.topSlug;
  const layerSame =
    prevSnapshot !== null &&
    currentSnapshot.layerSlug === prevSnapshot.layerSlug;
  const bottomSame =
    prevSnapshot !== null &&
    currentSnapshot.bottomSlug === prevSnapshot.bottomSlug;
  const socksSame =
    prevSnapshot !== null &&
    currentSnapshot.socksSlug === prevSnapshot.socksSlug;
  const shoesSame =
    prevSnapshot !== null &&
    currentSnapshot.shoesName === prevSnapshot.shoesName;

  const liveSummary = [
    headProd?.name,
    topProd?.name,
    layerProd ? `with ${layerProd.name}` : null,
    bottomProd?.name,
    socksProd?.name,
    `with ${bottomOpt.shoes.styledWith.toLowerCase()}`,
  ]
    .filter(Boolean)
    .join(", ");

  const formatPriceSpaced = (amount: number) =>
    formatINR(amount).replace("₹", "₹ ");

  const renderLayerSlot = (part: PartKey, zClass: string) => {
    const slot = wipes[part];
    return (
      <div
        className={cn(
          "pointer-events-none absolute inset-0",
          zClass,
        )}
      >
        <img
          src={slot.baseSrc}
          alt=""
          aria-hidden="true"
          className="w-full h-full object-contain object-bottom"
        />
        {slot.overlaySrc ? (
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              clipPath: getZoneClipPath(part, slot.active),
              transition: `clip-path ${WIPE_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`,
            }}
          >
            <img
              src={slot.overlaySrc}
              alt=""
              className="w-full h-full object-contain object-bottom"
            />
          </div>
        ) : null}
      </div>
    );
  };

  return (
    <section
      id="mix-match"
      ref={sectionRef}
      aria-labelledby="shop-mood-heading"
      className="bg-sand-100 py-10 lg:py-14"
    >
      <Container className="max-w-[1200px]">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4 font-body font-extrabold text-[11px] tracking-[0.14em] uppercase text-cocoa-700">
          <span>{mixMood.brandLabel}</span>
          <span>{mixMood.seriesLabel}</span>
        </div>

        {/* Title + Round Sticker */}
        <div className="mt-3 flex flex-wrap items-center gap-3 lg:gap-4">
          <h2
            id="shop-mood-heading"
            className="font-heading font-semibold text-[40px] lg:text-[72px] leading-[0.95] uppercase text-cocoa-900"
            style={{
              fontVariationSettings: '"SOFT" 75, "opsz" 72',
              fontOpticalSizing: "none",
            }}
          >
            {mixMood.headingPrefix}
            <span className="text-blush-700">{mixMood.headingItalic}</span>
          </h2>

          <div
            aria-hidden="true"
            className="relative w-[38px] h-[38px] lg:w-[48px] lg:h-[48px] rounded-full bg-blush-700 shrink-0 inline-flex items-center justify-center"
          >
            <svg
              viewBox="0 0 100 100"
              className="w-full h-full animate-[spin_20s_linear_infinite] motion-reduce:animate-none"
            >
              <defs>
                <path
                  id="mixmood-sticker-ring"
                  d="M 50,50 m -37,0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0"
                />
              </defs>
              <text
                fill="#FCF8F2"
                fontSize="13.5"
                fontWeight="700"
                letterSpacing="1.1"
              >
                <textPath href="#mixmood-sticker-ring">
                  {mixMood.stickerText}
                </textPath>
              </text>
            </svg>
            <img
              src={asset("/brand/mascot.svg")}
              alt=""
              className="pointer-events-none absolute w-[15px] h-[15px] lg:w-[20px] lg:h-[20px] object-contain brightness-0 invert"
            />
          </div>
        </div>

        {/* Sub line */}
        <p className="mt-2.5 font-body font-bold text-[13px] uppercase tracking-[0.06em] text-cocoa-700">
          {mixMood.sub}
        </p>

        {/* Poster area */}
        <div className="mt-6 lg:mt-10 grid grid-cols-1 lg:grid-cols-[300px_1fr] lg:gap-x-10 lg:min-h-[600px] items-stretch">
          {/* Child layered figure (3 stacked layers: bottom z-0, top z-10, head z-20) */}
          <div className="lg:col-start-2 lg:row-start-1 flex items-center justify-center">
            <div
              role="img"
              aria-label={liveSummary}
              className="relative mx-auto w-full max-w-[380px] lg:max-w-[480px] h-[460px] lg:h-[600px] select-none touch-pan-y [-webkit-touch-callout:none]"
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
                  const curStep = matchedPreset?.step ?? 1;
                  const delta = dx < 0 ? 1 : -1;
                  const nextStep =
                    ((curStep - 1 + delta + MIX_MOOD.presets.length) %
                      MIX_MOOD.presets.length) +
                    1;
                  const nextPreset = MIX_MOOD.presets.find(
                    (p) => p.step === nextStep,
                  );
                  if (nextPreset) {
                    applySelection(
                      nextPreset.head,
                      nextPreset.top,
                      nextPreset.bottom,
                    );
                  }
                  window.setTimeout(() => {
                    preventZoneClickRef.current = false;
                  }, 300);
                }
              }}
            >
              {/* Soft oval floor shadow under feet */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-[14px] lg:bottom-[18px] left-1/2 -translate-x-1/2 w-[50%] h-[18px] rounded-full"
                style={{
                  background:
                    "radial-gradient(closest-side, rgba(46,22,3,0.12), transparent)",
                }}
              />

              {/* Stacked layers: bottom z-0, top z-10, head z-20 */}
              {renderLayerSlot("bottom", "z-0")}
              {renderLayerSlot("top", "z-10")}
              {renderLayerSlot("head", "z-20")}

              {/* HEAD tap zone: 0 to 29% */}
              <button
                type="button"
                aria-label={`${mixMood.nextHead}, now ${headProd?.name ?? mixMood.noHeadwear}`}
                onClick={() => {
                  if (preventZoneClickRef.current) {
                    preventZoneClickRef.current = false;
                    return;
                  }
                  handleCyclePart("head");
                }}
                className="group/zone absolute top-0 left-0 right-0 h-[29%] z-30 cursor-pointer focus-visible:outline-none"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1.5 rounded-[14px] border-[1.5px] border-dashed border-[rgba(69,33,4,0.2)] opacity-0 group-hover/zone:opacity-100 group-active/zone:opacity-100 group-focus-visible/zone:opacity-100 transition-opacity motion-reduce:transition-none"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-cocoa-900 text-cream-50 font-body text-[10.5px] font-bold px-3 py-1 shadow-sm opacity-85 lg:opacity-0 lg:group-hover/zone:opacity-100 lg:group-focus-visible/zone:opacity-100 transition-opacity motion-reduce:transition-none"
                >
                  {mixMood.nextHead} ↻
                </span>
              </button>

              {/* TOP tap zone: 29% to 62% */}
              <button
                type="button"
                aria-label={`${mixMood.nextTop}, now ${topProd?.name ?? ""}`}
                onClick={() => {
                  if (preventZoneClickRef.current) {
                    preventZoneClickRef.current = false;
                    return;
                  }
                  handleCyclePart("top");
                }}
                className="group/zone absolute top-[29%] left-0 right-0 h-[33%] z-30 cursor-pointer focus-visible:outline-none"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1.5 rounded-[14px] border-[1.5px] border-dashed border-[rgba(69,33,4,0.2)] opacity-0 group-hover/zone:opacity-100 group-active/zone:opacity-100 group-focus-visible/zone:opacity-100 transition-opacity motion-reduce:transition-none"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-cocoa-900 text-cream-50 font-body text-[10.5px] font-bold px-3 py-1 shadow-sm opacity-85 lg:opacity-0 lg:group-hover/zone:opacity-100 lg:group-focus-visible/zone:opacity-100 transition-opacity motion-reduce:transition-none"
                >
                  {mixMood.nextTop} ↻
                </span>
              </button>

              {/* BOTTOM tap zone: 62% to 100% */}
              <button
                type="button"
                aria-label={`${mixMood.nextBottom}, now ${bottomProd?.name ?? ""}`}
                onClick={() => {
                  if (preventZoneClickRef.current) {
                    preventZoneClickRef.current = false;
                    return;
                  }
                  handleCyclePart("bottom");
                }}
                className="group/zone absolute top-[62%] left-0 right-0 bottom-0 z-30 cursor-pointer focus-visible:outline-none"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1.5 rounded-[14px] border-[1.5px] border-dashed border-[rgba(69,33,4,0.2)] opacity-0 group-hover/zone:opacity-100 group-active/zone:opacity-100 group-focus-visible/zone:opacity-100 transition-opacity motion-reduce:transition-none"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-cocoa-900 text-cream-50 font-body text-[10.5px] font-bold px-3 py-1 shadow-sm opacity-85 lg:opacity-0 lg:group-hover/zone:opacity-100 lg:group-focus-visible/zone:opacity-100 transition-opacity motion-reduce:transition-none"
                >
                  {mixMood.nextBottom} ↻
                </span>
              </button>

              {/* Sample photo tag bottom-left */}
              {MIX_MOOD.isSample ? (
                <span className="pointer-events-none absolute bottom-3 left-2 z-40 rounded-full bg-cream-50/85 px-2.5 py-1 font-body text-[10px] font-bold uppercase tracking-[0.06em] text-cocoa-900">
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
                className="absolute bottom-3 right-2 z-40 w-[46px] h-[46px] rounded-full bg-blush-700 text-cream-50 flex items-center justify-center shadow-md cursor-pointer hover:bg-blush-800 transition-colors focus-visible:outline-2 focus-visible:outline-cocoa-900 focus-visible:outline-offset-2"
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

          {/* Left column on desktop: 3 parts list + step line + 01–06 */}
          <div className="lg:col-start-1 lg:row-start-1 flex flex-col justify-between">
            {/* 3 parts list */}
            <div className="order-2 lg:order-1 mt-5 lg:mt-0 grid grid-cols-3 gap-2.5 lg:grid-cols-1 lg:gap-[26px]">
              {/* 01 / HEAD */}
              <div>
                <p className="font-body font-extrabold text-[10px] uppercase tracking-[0.14em] text-cocoa-500">
                  {mixMood.headLabel}
                </p>
                <div
                  className={cn(
                    "mt-1.5 transition-opacity duration-300 motion-reduce:transition-none",
                    isFaded(headSame) ? "opacity-30" : "opacity-100",
                  )}
                >
                  {headProd ? (
                    <>
                      <p className="font-body font-extrabold text-[10.5px] lg:text-[12.5px] uppercase leading-[1.25] text-cocoa-900">
                        {mixMood.brandLine} {headProd.name}
                      </p>
                      <p className="mt-0.5 font-body font-bold text-[10.5px] lg:text-[12.5px] text-cocoa-900 tabular-nums">
                        {formatPriceSpaced(
                          headProd.priceSample ?? headProd.price,
                        )}
                      </p>
                    </>
                  ) : (
                    <p className="font-body font-extrabold text-[10.5px] lg:text-[12.5px] uppercase leading-[1.25] text-cocoa-900">
                      {mixMood.noHeadwear}
                    </p>
                  )}
                </div>
              </div>

              {/* 02 / TOP + LAYER */}
              <div>
                <p className="font-body font-extrabold text-[10px] uppercase tracking-[0.14em] text-cocoa-500">
                  {mixMood.topLabel}
                </p>
                {topProd ? (
                  <div
                    className={cn(
                      "mt-1.5 transition-opacity duration-300 motion-reduce:transition-none",
                      isFaded(topSame) ? "opacity-30" : "opacity-100",
                    )}
                  >
                    <p className="font-body font-extrabold text-[10.5px] lg:text-[12.5px] uppercase leading-[1.25] text-cocoa-900">
                      {mixMood.brandLine} {topProd.name}
                    </p>
                    <p className="mt-0.5 font-body font-bold text-[10.5px] lg:text-[12.5px] text-cocoa-900 tabular-nums">
                      {formatPriceSpaced(topProd.priceSample ?? topProd.price)}
                    </p>
                  </div>
                ) : null}

                {layerProd ? (
                  <div
                    className={cn(
                      "mt-2 transition-opacity duration-300 motion-reduce:transition-none",
                      isFaded(layerSame) ? "opacity-30" : "opacity-100",
                    )}
                  >
                    <p className="font-body font-extrabold text-[9.5px] uppercase tracking-[0.12em] text-cocoa-500">
                      {mixMood.layerLabel}
                    </p>
                    <p className="mt-0.5 font-body font-extrabold text-[10.5px] lg:text-[12.5px] uppercase leading-[1.25] text-cocoa-900">
                      {mixMood.brandLine} {layerProd.name}
                    </p>
                    <p className="mt-0.5 font-body font-bold text-[10.5px] lg:text-[12.5px] text-cocoa-900 tabular-nums">
                      {formatPriceSpaced(
                        layerProd.priceSample ?? layerProd.price,
                      )}
                    </p>
                  </div>
                ) : null}
              </div>

              {/* 03 / BOTTOM + SOCKS + SHOES */}
              <div>
                <p className="font-body font-extrabold text-[10px] uppercase tracking-[0.14em] text-cocoa-500">
                  {mixMood.bottomLabel}
                </p>
                {bottomProd ? (
                  <div
                    className={cn(
                      "mt-1.5 transition-opacity duration-300 motion-reduce:transition-none",
                      isFaded(bottomSame) ? "opacity-30" : "opacity-100",
                    )}
                  >
                    <p className="font-body font-extrabold text-[10.5px] lg:text-[12.5px] uppercase leading-[1.25] text-cocoa-900">
                      {mixMood.brandLine} {bottomProd.name}
                    </p>
                    <p className="mt-0.5 font-body font-bold text-[10.5px] lg:text-[12.5px] text-cocoa-900 tabular-nums">
                      {formatPriceSpaced(
                        bottomProd.priceSample ?? bottomProd.price,
                      )}
                    </p>
                  </div>
                ) : null}

                {socksProd ? (
                  <div
                    className={cn(
                      "mt-2 transition-opacity duration-300 motion-reduce:transition-none",
                      isFaded(socksSame) ? "opacity-30" : "opacity-100",
                    )}
                  >
                    <p className="font-body font-extrabold text-[9.5px] uppercase tracking-[0.12em] text-cocoa-500">
                      {mixMood.socksLabel}
                    </p>
                    <p className="mt-0.5 font-body font-extrabold text-[10.5px] lg:text-[12.5px] uppercase leading-[1.25] text-cocoa-900">
                      {mixMood.brandLine} {socksProd.name}
                    </p>
                    <p className="mt-0.5 font-body font-bold text-[10.5px] lg:text-[12.5px] text-cocoa-900 tabular-nums">
                      {formatPriceSpaced(
                        socksProd.priceSample ?? socksProd.price,
                      )}
                    </p>
                  </div>
                ) : null}

                <div
                  className={cn(
                    "mt-2 transition-opacity duration-300 motion-reduce:transition-none",
                    isFaded(shoesSame) ? "opacity-30" : "opacity-100",
                  )}
                >
                  <p className="font-body font-extrabold text-[9.5px] uppercase tracking-[0.12em] text-cocoa-500">
                    {mixMood.shoesLabel}
                  </p>
                  <p className="mt-0.5 font-body font-extrabold text-[10.5px] lg:text-[12.5px] uppercase leading-[1.25] text-cocoa-900">
                    {mixMood.styledWithPrefix} {bottomOpt.shoes.styledWith}
                  </p>
                </div>
              </div>
            </div>

            {/* Step line + 01–06 */}
            <div className="order-1 lg:order-2 mt-4 lg:mt-8 flex flex-col">
              <p className="order-2 lg:order-1 mt-2.5 lg:mt-0 font-heading font-semibold text-[18px] lg:text-[20px] uppercase text-cocoa-900">
                {matchedPreset ? matchedPreset.line : mixMood.ownMixLine}
              </p>

              <div
                role="radiogroup"
                aria-label="Outfit looks"
                className="order-1 lg:order-2 lg:mt-3 flex flex-wrap items-center gap-[14px]"
              >
                {MIX_MOOD.presets.map((preset, idx) => {
                  const isActive = matchedPreset?.step === preset.step;
                  const label = String(preset.step).padStart(2, "0");
                  return (
                    <button
                      key={preset.step}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      aria-label={`Look ${preset.step}: ${preset.line}`}
                      onClick={() => handleJumpPreset(preset.step)}
                      onKeyDown={(e) => {
                        if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                          e.preventDefault();
                          const next =
                            MIX_MOOD.presets[
                              (idx + 1) % MIX_MOOD.presets.length
                            ];
                          handleJumpPreset(next.step);
                        } else if (
                          e.key === "ArrowLeft" ||
                          e.key === "ArrowUp"
                        ) {
                          e.preventDefault();
                          const prev =
                            MIX_MOOD.presets[
                              (idx - 1 + MIX_MOOD.presets.length) %
                                MIX_MOOD.presets.length
                            ];
                          handleJumpPreset(prev.step);
                        }
                      }}
                      className={cn(
                        "font-body font-extrabold text-[11px] px-1.5 py-0.5 rounded-[4px] tabular-nums transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700",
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
          </div>
        </div>

        {/* Bottom bar under poster */}
        <div className="mt-8 pt-6 border-t border-sand-300 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-body font-extrabold text-[10px] uppercase tracking-[0.14em] text-cocoa-500">
              {mixMood.sizeLabel}
            </span>
            <div
              role="radiogroup"
              aria-label={mixMood.sizeLabel}
              className="flex flex-wrap gap-2"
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
          </div>

          <button
            type="button"
            disabled={!activeSize}
            onClick={handleAddLook}
            className={cn(
              "w-full lg:w-auto min-h-[48px] px-7 rounded-full font-body text-[13px] font-bold tracking-[0.04em] transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2",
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
          {`${liveSummary}.`}
        </p>
      </Container>
    </section>
  );
}
