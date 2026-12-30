"use client";

import * as React from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { shopPageContent } from "@/content/pages/shop";
import { asset } from "@/lib/asset";
import { cartActions } from "@/lib/cart/cart-store";
import { MIX_MOOD, type MixMoodLook } from "@/lib/catalog/mix-mood";
import type { SampleProduct } from "@/lib/mock/sample-products";
import { formatINR } from "@/lib/site-config";
import { showToast } from "@/lib/ui/toast-store";
import { cn } from "@/lib/utils";

const SHOW_SAMPLE_PRODUCTS =
  process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS === "true";

type ZoneKey = "head" | "top" | "bottom";
type WipeKind = ZoneKey | "full";

interface WipeOverlay {
  src: string;
  kind: WipeKind;
  active: boolean;
}

const WIPE_DURATION_MS: Record<WipeKind, number> = {
  head: 380,
  top: 380,
  bottom: 380,
  full: 450,
};

function getWipeClipPath(kind: WipeKind, active: boolean): string {
  const [headStart, headEnd] = MIX_MOOD.zones.head;
  const [topStart, topEnd] = MIX_MOOD.zones.top;
  const [botStart] = MIX_MOOD.zones.bottom;

  if (kind === "head") {
    const startPct = Math.round(headStart * 100);
    const endBottomPct = Math.round((1 - headEnd) * 100);
    const initBottomPct = Math.round((1 - headStart) * 100);
    return active
      ? `inset(${startPct}% 0% ${endBottomPct}% 0%)`
      : `inset(${startPct}% 0% ${initBottomPct}% 0%)`;
  }
  if (kind === "top") {
    const startPct = Math.round(topStart * 100);
    const endBottomPct = Math.round((1 - topEnd) * 100);
    const initBottomPct = Math.round((1 - topStart) * 100);
    return active
      ? `inset(${startPct}% 0% ${endBottomPct}% 0%)`
      : `inset(${startPct}% 0% ${initBottomPct}% 0%)`;
  }
  if (kind === "bottom") {
    const endTopPct = Math.round(botStart * 100);
    return active
      ? `inset(${endTopPct}% 0% 0% 0%)`
      : "inset(100% 0% 0% 0%)";
  }
  return active ? "inset(0% 0% 0% 0%)" : "inset(0% 100% 0% 0%)";
}

function zoneSignature(look: MixMoodLook, zone: ZoneKey): string {
  if (zone === "head") return look.head?.slug ?? "none";
  if (zone === "top") return `${look.top.slug}|${look.layer?.slug ?? "none"}`;
  return `${look.bottom.slug}|${look.socks?.slug ?? "none"}|${look.shoes.styledWith}`;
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

  const [step, setStep] = React.useState<number>(1);
  const [prevStep, setPrevStep] = React.useState<number | null>(null);
  const [selectedSize, setSelectedSize] = React.useState<string | null>(null);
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

  const currentLook =
    MIX_MOOD.looks.find((l) => l.step === step) ?? MIX_MOOD.looks[0];
  const prevLook =
    prevStep !== null
      ? (MIX_MOOD.looks.find((l) => l.step === prevStep) ?? null)
      : null;

  const headProd = currentLook.head
    ? productBySlug.get(currentLook.head.slug)
    : undefined;
  const topProd = productBySlug.get(currentLook.top.slug);
  const layerProd = currentLook.layer
    ? productBySlug.get(currentLook.layer.slug)
    : undefined;
  const bottomProd = productBySlug.get(currentLook.bottom.slug);
  const socksProd = currentLook.socks
    ? productBySlug.get(currentLook.socks.slug)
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

  // Sizes shared by sized clothing pieces (Free size items keep Free size when added)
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

  const triggerWipe = React.useCallback(
    (nextSrc: string, kind: WipeKind) => {
      clearWipeTimers();
      if (prefersReducedMotion()) {
        setOverlay(null);
        setBaseSrc(nextSrc);
        return;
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
    },
    [clearWipeTimers],
  );

  const goToStep = React.useCallback(
    (nextStep: number, kind: WipeKind) => {
      const target = MIX_MOOD.looks.find((l) => l.step === nextStep);
      if (!target) return;
      setPrevStep(step);
      setStep(target.step);
      triggerWipe(target.src, kind);
    },
    [step, triggerWipe],
  );

  const stopPlaying = React.useCallback(() => {
    setIsPlaying(false);
    if (playTimerRef.current !== null) {
      window.clearTimeout(playTimerRef.current);
      playTimerRef.current = null;
    }
  }, []);

  const handleZoneTap = (zone: ZoneKey) => {
    stopPlaying();
    const curSig = zoneSignature(currentLook, zone);
    const curIdx = MIX_MOOD.looks.findIndex((l) => l.step === currentLook.step);
    for (let offset = 1; offset <= MIX_MOOD.looks.length; offset++) {
      const candidate =
        MIX_MOOD.looks[(curIdx + offset) % MIX_MOOD.looks.length];
      if (zoneSignature(candidate, zone) !== curSig) {
        goToStep(candidate.step, zone);
        return;
      }
    }
  };

  const handleJumpStep = (targetStep: number) => {
    stopPlaying();
    if (targetStep === step) return;
    goToStep(targetStep, "full");
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopPlaying();
      return;
    }
    if (step !== 1) {
      goToStep(1, "full");
    }
    setIsPlaying(true);
  };

  // Play: always runs 1 -> 6 every 2.4s after each wipe, then stops on 6
  React.useEffect(() => {
    if (!isPlaying) return;
    const curIdx = MIX_MOOD.looks.findIndex((l) => l.step === step);
    if (curIdx < 0 || curIdx >= MIX_MOOD.looks.length - 1) {
      setIsPlaying(false);
      return;
    }
    const wipeDelay = prefersReducedMotion() ? 0 : WIPE_DURATION_MS.full;
    playTimerRef.current = window.setTimeout(() => {
      const next = MIX_MOOD.looks[curIdx + 1];
      goToStep(next.step, "full");
      if (next.step >= MIX_MOOD.looks.length) {
        window.setTimeout(
          () => setIsPlaying(false),
          prefersReducedMotion() ? 0 : WIPE_DURATION_MS.full,
        );
      }
    }, wipeDelay + 2400);

    return () => {
      if (playTimerRef.current !== null) {
        window.clearTimeout(playTimerRef.current);
        playTimerRef.current = null;
      }
    };
  }, [isPlaying, step, goToStep]);

  // Preload all 6 cut-outs near viewport & pause Play when scrolled out of view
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
    step !== 1 && prevLook !== null && sameAsPrev;

  const headSame =
    prevLook !== null &&
    (currentLook.head?.slug ?? null) === (prevLook.head?.slug ?? null);
  const topSame =
    prevLook !== null && currentLook.top.slug === prevLook.top.slug;
  const layerSame =
    prevLook !== null &&
    (currentLook.layer?.slug ?? null) === (prevLook.layer?.slug ?? null);
  const bottomSame =
    prevLook !== null && currentLook.bottom.slug === prevLook.bottom.slug;
  const socksSame =
    prevLook !== null &&
    (currentLook.socks?.slug ?? null) === (prevLook.socks?.slug ?? null);
  const shoesSame =
    prevLook !== null &&
    currentLook.shoes.styledWith === prevLook.shoes.styledWith;

  const nextLook =
    MIX_MOOD.looks[step % MIX_MOOD.looks.length] ?? MIX_MOOD.looks[0];

  const liveSummary = [
    headProd?.name,
    topProd?.name,
    layerProd ? `with ${layerProd.name}` : null,
    bottomProd?.name,
    socksProd?.name,
  ]
    .filter(Boolean)
    .join(", ");

  const formatPriceSpaced = (amount: number) =>
    formatINR(amount).replace("₹", "₹ ");

  return (
    <section
      id="mix-match"
      ref={sectionRef}
      aria-labelledby="shop-mood-heading"
      className="bg-gradient-to-b from-cream-50 to-sand-100 py-10 lg:py-14"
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
          {/* Child cut-out (First in visual order on phone below sub, right col on desktop) */}
          <div className="lg:col-start-2 lg:row-start-1 flex items-center justify-center">
            <div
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
                  const delta = dx < 0 ? 1 : -1;
                  const nextStep =
                    ((step - 1 + delta + MIX_MOOD.looks.length) %
                      MIX_MOOD.looks.length) +
                    1;
                  goToStep(nextStep, "full");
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

              {/* Base cut-out (bottom-aligned) */}
              <Image
                src={baseSrc}
                alt={liveSummary || "Toddler outfit preview"}
                fill
                priority={false}
                sizes="(min-width: 1024px) 480px, 92vw"
                className="object-contain object-bottom"
              />

              {/* Hidden next look preload */}
              <Image
                src={nextLook.src}
                alt=""
                fill
                aria-hidden="true"
                sizes="(min-width: 1024px) 480px, 92vw"
                className="object-contain object-bottom opacity-0 pointer-events-none"
              />

              {/* Zone-only clip-path wipe overlay */}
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
                    sizes="(min-width: 1024px) 480px, 92vw"
                    className="object-contain object-bottom"
                  />
                </div>
              ) : null}

              {/* HEAD zone: 0 to 20% */}
              <button
                type="button"
                aria-label={`${mixMood.nextHead}, now ${headProd?.name ?? mixMood.noHeadwear}`}
                onClick={() => {
                  if (preventZoneClickRef.current) {
                    preventZoneClickRef.current = false;
                    return;
                  }
                  handleZoneTap("head");
                }}
                className="group/zone absolute top-0 left-0 right-0 h-[20%] z-10 cursor-pointer focus-visible:outline-none"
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

              {/* TOP zone: 20% to 58% */}
              <button
                type="button"
                aria-label={`${mixMood.nextTop}, now ${topProd?.name ?? ""}`}
                onClick={() => {
                  if (preventZoneClickRef.current) {
                    preventZoneClickRef.current = false;
                    return;
                  }
                  handleZoneTap("top");
                }}
                className="group/zone absolute top-[20%] left-0 right-0 h-[38%] z-10 cursor-pointer focus-visible:outline-none"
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

              {/* BOTTOM zone: 58% to 100% */}
              <button
                type="button"
                aria-label={`${mixMood.nextBottom}, now ${bottomProd?.name ?? ""}`}
                onClick={() => {
                  if (preventZoneClickRef.current) {
                    preventZoneClickRef.current = false;
                    return;
                  }
                  handleZoneTap("bottom");
                }}
                className="group/zone absolute top-[58%] left-0 right-0 bottom-0 z-10 cursor-pointer focus-visible:outline-none"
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
                <span className="pointer-events-none absolute bottom-3 left-2 z-20 rounded-full bg-cream-50/85 px-2.5 py-1 font-body text-[10px] font-bold uppercase tracking-[0.06em] text-cocoa-900">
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
                className="absolute bottom-3 right-2 z-20 w-[46px] h-[46px] rounded-full bg-blush-700 text-cream-50 flex items-center justify-center shadow-md cursor-pointer hover:bg-blush-800 transition-colors focus-visible:outline-2 focus-visible:outline-cocoa-900 focus-visible:outline-offset-2"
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
            {/* 3 parts list: 3-col compact grid on phone (below steps), vertical stack on desktop */}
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
                    {mixMood.styledWithPrefix} {currentLook.shoes.styledWith}
                  </p>
                </div>
              </div>
            </div>

            {/* Step line + 01–06 (above 3-col list on phone, bottom-left on desktop) */}
            <div className="order-1 lg:order-2 mt-4 lg:mt-8 flex flex-col">
              <p className="order-2 lg:order-1 mt-2.5 lg:mt-0 font-heading font-semibold text-[18px] lg:text-[20px] uppercase text-cocoa-900">
                {currentLook.line}
              </p>

              <div
                role="radiogroup"
                aria-label="Outfit looks"
                className="order-1 lg:order-2 lg:mt-3 flex flex-wrap items-center gap-[14px]"
              >
                {MIX_MOOD.looks.map((look, idx) => {
                  const isActive = look.step === step;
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

        {/* Bottom bar under poster: thin sand-300 line + size chips + Add this look */}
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
          {`Look ${currentLook.step}: ${liveSummary}.`}
        </p>
      </Container>
    </section>
  );
}
