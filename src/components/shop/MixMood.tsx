"use client";

import * as React from "react";
import { Pause, Play } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { shopPageContent } from "@/content/pages/shop";
import { asset } from "@/lib/asset";
import { cartActions } from "@/lib/cart/cart-store";
import { MIX_MOOD, type MixMoodPart } from "@/lib/catalog/mix-mood";
import type { SampleProduct } from "@/lib/mock/sample-products";
import { formatINR } from "@/lib/site-config";
import { showToast } from "@/lib/ui/toast-store";
import { cn } from "@/lib/utils";

const SHOW_SAMPLE_PRODUCTS =
  process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS === "true";

interface SlotSlideState {
  currentSrc: string;
  incomingSrc: string | null;
  sliding: boolean;
}

const SLIDE_MS = 480;
const CLEANUP_MS = 500;
const TEXT_FADE_MS = 200;
const AUTO_GAP_MS = 2100;

function getLayerSrc(part: MixMoodPart, id: string): string {
  if (part === "head") {
    return (MIX_MOOD.head.find((h) => h.id === id) ?? MIX_MOOD.head[0]).layer;
  }
  if (part === "top") {
    return (MIX_MOOD.top.find((t) => t.id === id) ?? MIX_MOOD.top[0]).layer;
  }
  return (MIX_MOOD.bottom.find((b) => b.id === id) ?? MIX_MOOD.bottom[0]).layer;
}

function getStateAtStoryIndex(index: number): Record<MixMoodPart, string> {
  const state: Record<MixMoodPart, string> = {
    head: MIX_MOOD.start.head,
    top: MIX_MOOD.start.top,
    bottom: MIX_MOOD.start.bottom,
  };
  for (let i = 0; i <= index && i < MIX_MOOD.story.length; i++) {
    const e = MIX_MOOD.story[i];
    if (e.part === "start") {
      state.head = MIX_MOOD.start.head;
      state.top = MIX_MOOD.start.top;
      state.bottom = MIX_MOOD.start.bottom;
    } else {
      state[e.part] = e.to;
    }
  }
  return state;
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

  const [listIds, setListIds] = React.useState<Record<MixMoodPart, string>>({
    head: MIX_MOOD.start.head,
    top: MIX_MOOD.start.top,
    bottom: MIX_MOOD.start.bottom,
  });
  const [textFading, setTextFading] = React.useState<
    Record<MixMoodPart, boolean>
  >({ head: false, top: false, bottom: false });

  const [displayLine, setDisplayLine] = React.useState<string>(
    MIX_MOOD.start.line,
  );
  const [activeStep, setActiveStep] = React.useState<number | null>(
    MIX_MOOD.start.step,
  );
  const [lineFading, setLineFading] = React.useState(false);

  const [slots, setSlots] = React.useState<Record<MixMoodPart, SlotSlideState>>({
    head: {
      currentSrc: getLayerSrc("head", MIX_MOOD.start.head),
      incomingSrc: null,
      sliding: false,
    },
    top: {
      currentSrc: getLayerSrc("top", MIX_MOOD.start.top),
      incomingSrc: null,
      sliding: false,
    },
    bottom: {
      currentSrc: getLayerSrc("bottom", MIX_MOOD.start.bottom),
      incomingSrc: null,
      sliding: false,
    },
  });

  const [selectedSize, setSelectedSize] = React.useState<string | null>(null);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [preloaded, setPreloaded] = React.useState(false);
  const [liveAnnouncement, setLiveAnnouncement] = React.useState("");

  const sectionRef = React.useRef<HTMLElement>(null);
  const currentIdsRef = React.useRef<Record<MixMoodPart, string>>({
    head: MIX_MOOD.start.head,
    top: MIX_MOOD.start.top,
    bottom: MIX_MOOD.start.bottom,
  });
  const slotFlippingRef = React.useRef<Record<MixMoodPart, boolean>>({
    head: false,
    top: false,
    bottom: false,
  });
  const playingRef = React.useRef(false);
  const manualPauseRef = React.useRef(false);
  const storyIndexRef = React.useRef(0);
  const autoTimerRef = React.useRef<number | null>(null);
  const lineTimerRef = React.useRef<number | null>(null);
  const mountedRef = React.useRef(true);
  const touchStartRef = React.useRef<{ x: number; y: number } | null>(null);
  const lastTouchRef = React.useRef<{ x: number; y: number } | null>(null);
  const preventZoneClickRef = React.useRef(false);

  React.useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const headOpt =
    MIX_MOOD.head.find((h) => h.id === listIds.head) ?? MIX_MOOD.head[0];
  const topOpt =
    MIX_MOOD.top.find((t) => t.id === listIds.top) ?? MIX_MOOD.top[0];
  const bottomOpt =
    MIX_MOOD.bottom.find((b) => b.id === listIds.bottom) ?? MIX_MOOD.bottom[0];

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

  const buildSummaryFor = React.useCallback(
    (ids: Record<MixMoodPart, string>) => {
      const h = MIX_MOOD.head.find((o) => o.id === ids.head);
      const t = MIX_MOOD.top.find((o) => o.id === ids.top);
      const b = MIX_MOOD.bottom.find((o) => o.id === ids.bottom);
      const hp = h?.item ? productBySlug.get(h.item.slug) : undefined;
      const tp = t ? productBySlug.get(t.top.slug) : undefined;
      const lp = t?.layer2 ? productBySlug.get(t.layer2.slug) : undefined;
      const bp = b ? productBySlug.get(b.bottom.slug) : undefined;
      const sp = b?.socks ? productBySlug.get(b.socks.slug) : undefined;
      return (
        [
          hp?.name,
          tp?.name,
          lp ? `with ${lp.name}` : null,
          bp?.name,
          sp?.name,
          b ? `with ${b.shoes.styledWith.toLowerCase()}` : null,
        ]
          .filter(Boolean)
          .join(", ") + "."
      );
    },
    [productBySlug],
  );

  const setLineWithFade = React.useCallback(
    (nextLine: string, nextStep: number | null) => {
      if (lineTimerRef.current !== null) {
        window.clearTimeout(lineTimerRef.current);
        lineTimerRef.current = null;
      }
      if (prefersReducedMotion()) {
        setDisplayLine(nextLine);
        setActiveStep(nextStep);
        setLineFading(false);
        return;
      }
      setLineFading(true);
      lineTimerRef.current = window.setTimeout(() => {
        lineTimerRef.current = null;
        if (!mountedRef.current) return;
        setDisplayLine(nextLine);
        setActiveStep(nextStep);
        setLineFading(false);
      }, TEXT_FADE_MS);
    },
    [],
  );

  const flip = React.useCallback(
    (part: MixMoodPart, toId: string): Promise<void> => {
      if (
        currentIdsRef.current[part] === toId ||
        slotFlippingRef.current[part]
      ) {
        return Promise.resolve();
      }
      currentIdsRef.current = { ...currentIdsRef.current, [part]: toId };
      const nextSrc = getLayerSrc(part, toId);

      if (prefersReducedMotion()) {
        setSlots((prev) => ({
          ...prev,
          [part]: { currentSrc: nextSrc, incomingSrc: null, sliding: false },
        }));
        setListIds((prev) => ({ ...prev, [part]: toId }));
        return Promise.resolve();
      }

      slotFlippingRef.current[part] = true;
      setSlots((prev) => ({
        ...prev,
        [part]: {
          currentSrc: prev[part].currentSrc,
          incomingSrc: nextSrc,
          sliding: false,
        },
      }));
      setTextFading((prev) => ({ ...prev, [part]: true }));

      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          if (!mountedRef.current) return;
          setSlots((prev) => ({
            ...prev,
            [part]: prev[part].incomingSrc
              ? { ...prev[part], sliding: true }
              : prev[part],
          }));
        });
      });

      window.setTimeout(() => {
        if (!mountedRef.current) return;
        setListIds((prev) => ({ ...prev, [part]: toId }));
        setTextFading((prev) => ({ ...prev, [part]: false }));
      }, TEXT_FADE_MS);

      return new Promise<void>((resolve) => {
        window.setTimeout(() => {
          slotFlippingRef.current[part] = false;
          if (!mountedRef.current) {
            resolve();
            return;
          }
          setSlots((prev) => ({
            ...prev,
            [part]: { currentSrc: nextSrc, incomingSrc: null, sliding: false },
          }));
          resolve();
        }, CLEANUP_MS);
      });
    },
    [],
  );

  const pauseAutoplay = React.useCallback((byUser: boolean) => {
    if (byUser) manualPauseRef.current = true;
    playingRef.current = false;
    setIsPlaying(false);
    if (autoTimerRef.current !== null) {
      window.clearTimeout(autoTimerRef.current);
      autoTimerRef.current = null;
    }
  }, []);

  const runStoryStep = React.useCallback(async () => {
    if (!mountedRef.current || !playingRef.current) return;
    const idx = storyIndexRef.current;
    const entry = MIX_MOOD.story[idx];
    if (!entry) return;

    if (entry.part === "start") {
      await flip("bottom", MIX_MOOD.start.bottom);
      if (!mountedRef.current || !playingRef.current) return;
      await flip("top", MIX_MOOD.start.top);
      if (!mountedRef.current || !playingRef.current) return;
      await flip("head", MIX_MOOD.start.head);
    } else {
      await flip(entry.part, entry.to);
    }
    if (!mountedRef.current || !playingRef.current) return;

    setLineWithFade(entry.line, entry.step);
    storyIndexRef.current = (idx + 1) % MIX_MOOD.story.length;

    autoTimerRef.current = window.setTimeout(() => {
      autoTimerRef.current = null;
      void runStoryStep();
    }, AUTO_GAP_MS);
  }, [flip, setLineWithFade]);

  const startAutoplay = React.useCallback(() => {
    if (playingRef.current) return;
    playingRef.current = true;
    setIsPlaying(true);
    if (autoTimerRef.current !== null) {
      window.clearTimeout(autoTimerRef.current);
    }
    autoTimerRef.current = window.setTimeout(() => {
      autoTimerRef.current = null;
      void runStoryStep();
    }, AUTO_GAP_MS);
  }, [runStoryStep]);

  // Autoplay when >= 50% visible (unless prefers-reduced-motion), pause when leaving
  React.useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const preloadIo = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) setPreloaded(true);
      },
      { rootMargin: "250px 0px" },
    );
    preloadIo.observe(el);

    const playIo = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const visible = entry.isIntersecting && entry.intersectionRatio >= 0.5;
        if (visible) {
          if (!prefersReducedMotion() && !manualPauseRef.current) {
            startAutoplay();
          }
        } else {
          manualPauseRef.current = false;
          pauseAutoplay(false);
        }
      },
      { threshold: [0, 0.5] },
    );
    playIo.observe(el);

    return () => {
      preloadIo.disconnect();
      playIo.disconnect();
      pauseAutoplay(false);
    };
  }, [startAutoplay, pauseAutoplay]);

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

  const handleCyclePart = async (part: MixMoodPart) => {
    pauseAutoplay(true);
    const cur = currentIdsRef.current[part];
    let nextId = cur;
    if (part === "head") {
      const idx = MIX_MOOD.head.findIndex((h) => h.id === cur);
      nextId = MIX_MOOD.head[(idx + 1) % MIX_MOOD.head.length].id;
    } else if (part === "top") {
      const idx = MIX_MOOD.top.findIndex((t) => t.id === cur);
      nextId = MIX_MOOD.top[(idx + 1) % MIX_MOOD.top.length].id;
    } else {
      const idx = MIX_MOOD.bottom.findIndex((b) => b.id === cur);
      nextId = MIX_MOOD.bottom[(idx + 1) % MIX_MOOD.bottom.length].id;
    }
    setLineWithFade(mixMood.ownMixLine, null);
    await flip(part, nextId);
    if (mountedRef.current) {
      setLiveAnnouncement(buildSummaryFor(currentIdsRef.current));
    }
  };

  const handleJumpStep = async (stepNumber: number) => {
    pauseAutoplay(true);
    const firstIdx = MIX_MOOD.story.findIndex((e) => e.step === stepNumber);
    if (firstIdx < 0) return;
    const target = getStateAtStoryIndex(firstIdx);
    const entry = MIX_MOOD.story[firstIdx];
    storyIndexRef.current = (firstIdx + 1) % MIX_MOOD.story.length;

    setLineWithFade(entry.line, entry.step);
    await flip("head", target.head);
    await flip("top", target.top);
    await flip("bottom", target.bottom);
    if (mountedRef.current) {
      setLiveAnnouncement(buildSummaryFor(currentIdsRef.current));
    }
  };

  const handleSwipeStory = async (delta: 1 | -1) => {
    pauseAutoplay(true);
    const cur =
      (storyIndexRef.current - 1 + MIX_MOOD.story.length) %
      MIX_MOOD.story.length;
    const targetIdx =
      (cur + delta + MIX_MOOD.story.length) % MIX_MOOD.story.length;
    const target = getStateAtStoryIndex(targetIdx);
    const entry = MIX_MOOD.story[targetIdx];
    storyIndexRef.current = (targetIdx + 1) % MIX_MOOD.story.length;

    setLineWithFade(entry.line, entry.step);
    await flip("head", target.head);
    await flip("top", target.top);
    await flip("bottom", target.bottom);
    if (mountedRef.current) {
      setLiveAnnouncement(buildSummaryFor(currentIdsRef.current));
    }
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      pauseAutoplay(true);
    } else {
      manualPauseRef.current = false;
      startAutoplay();
    }
  };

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

  const formatPriceSpaced = (amount: number) =>
    formatINR(amount).replace("₹", "₹ ");

  const renderSlideSlot = (part: MixMoodPart, zClass: string) => {
    const slot = slots[part];
    return (
      <div className={cn("pointer-events-none absolute inset-0", zClass)}>
        <img
          src={slot.currentSrc}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-contain object-bottom"
          style={{
            transform: slot.sliding ? "translateX(-100%)" : "translateX(0%)",
            transition: slot.incomingSrc
              ? `transform ${SLIDE_MS}ms cubic-bezier(0.65, 0, 0.35, 1)`
              : "none",
          }}
        />
        {slot.incomingSrc ? (
          <img
            src={slot.incomingSrc}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-contain object-bottom"
            style={{
              transform: slot.sliding ? "translateX(0%)" : "translateX(100%)",
              transition: `transform ${SLIDE_MS}ms cubic-bezier(0.65, 0, 0.35, 1)`,
            }}
          />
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
          {/* Child figure box (overflow-hidden so slides clip cleanly) */}
          <div className="lg:col-start-2 lg:row-start-1 flex items-center justify-center">
            <div
              role="img"
              aria-label={buildSummaryFor(listIds)}
              className="relative mx-auto w-full max-w-[380px] lg:max-w-[480px] h-[460px] lg:h-[600px] overflow-hidden select-none touch-pan-y [-webkit-touch-callout:none]"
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
                  void handleSwipeStory(dx < 0 ? 1 : -1);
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

              {/* Stacked slots: bottom z-0, top z-10, head z-20 */}
              {renderSlideSlot("bottom", "z-0")}
              {renderSlideSlot("top", "z-10")}
              {renderSlideSlot("head", "z-20")}

              {/* HEAD tap zone: 0 to 29% */}
              <button
                type="button"
                aria-label={`${mixMood.nextHead}, now ${headProd?.name ?? mixMood.noHeadwear}`}
                onClick={() => {
                  if (preventZoneClickRef.current) {
                    preventZoneClickRef.current = false;
                    return;
                  }
                  void handleCyclePart("head");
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
                  void handleCyclePart("top");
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
                  void handleCyclePart("bottom");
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

              {/* Play/Pause button bottom-right */}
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
            {/* 3 parts list (all 100%, only changing part fades out/in 200ms) */}
            <div className="order-2 lg:order-1 mt-5 lg:mt-0 grid grid-cols-3 gap-2.5 lg:grid-cols-1 lg:gap-[26px]">
              {/* 01 / HEAD */}
              <div>
                <p className="font-body font-extrabold text-[10px] uppercase tracking-[0.14em] text-cocoa-500">
                  {mixMood.headLabel}
                </p>
                <div
                  className={cn(
                    "mt-1.5 transition-opacity duration-200 motion-reduce:transition-none",
                    textFading.head ? "opacity-0" : "opacity-100",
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
                <div
                  className={cn(
                    "mt-1.5 transition-opacity duration-200 motion-reduce:transition-none",
                    textFading.top ? "opacity-0" : "opacity-100",
                  )}
                >
                  {topProd ? (
                    <div>
                      <p className="font-body font-extrabold text-[10.5px] lg:text-[12.5px] uppercase leading-[1.25] text-cocoa-900">
                        {mixMood.brandLine} {topProd.name}
                      </p>
                      <p className="mt-0.5 font-body font-bold text-[10.5px] lg:text-[12.5px] text-cocoa-900 tabular-nums">
                        {formatPriceSpaced(
                          topProd.priceSample ?? topProd.price,
                        )}
                      </p>
                    </div>
                  ) : null}

                  {layerProd ? (
                    <div className="mt-2">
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
              </div>

              {/* 03 / BOTTOM + SOCKS + SHOES */}
              <div>
                <p className="font-body font-extrabold text-[10px] uppercase tracking-[0.14em] text-cocoa-500">
                  {mixMood.bottomLabel}
                </p>
                <div
                  className={cn(
                    "mt-1.5 transition-opacity duration-200 motion-reduce:transition-none",
                    textFading.bottom ? "opacity-0" : "opacity-100",
                  )}
                >
                  {bottomProd ? (
                    <div>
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
                    <div className="mt-2">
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

                  <div className="mt-2">
                    <p className="font-body font-extrabold text-[9.5px] uppercase tracking-[0.12em] text-cocoa-500">
                      {mixMood.shoesLabel}
                    </p>
                    <p className="mt-0.5 font-body font-extrabold text-[10.5px] lg:text-[12.5px] uppercase leading-[1.25] text-cocoa-900">
                      {mixMood.styledWithPrefix} {bottomOpt.shoes.styledWith}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Step line + 01–06 */}
            <div className="order-1 lg:order-2 mt-4 lg:mt-8 flex flex-col">
              <p
                className={cn(
                  "order-2 lg:order-1 mt-2.5 lg:mt-0 font-heading font-semibold text-[18px] lg:text-[20px] uppercase text-cocoa-900 transition-opacity duration-200 motion-reduce:transition-none",
                  lineFading ? "opacity-0" : "opacity-100",
                )}
              >
                {displayLine}
              </p>

              <div
                role="radiogroup"
                aria-label="Outfit looks"
                className="order-1 lg:order-2 lg:mt-3 flex flex-wrap items-center gap-[14px]"
              >
                {MIX_MOOD.steps.map((stepNum, idx) => {
                  const isActive = activeStep === stepNum;
                  const label = String(stepNum).padStart(2, "0");
                  return (
                    <button
                      key={stepNum}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      aria-label={`Step ${stepNum}`}
                      onClick={() => void handleJumpStep(stepNum)}
                      onKeyDown={(e) => {
                        if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                          e.preventDefault();
                          const next =
                            MIX_MOOD.steps[(idx + 1) % MIX_MOOD.steps.length];
                          void handleJumpStep(next);
                        } else if (
                          e.key === "ArrowLeft" ||
                          e.key === "ArrowUp"
                        ) {
                          e.preventDefault();
                          const prev =
                            MIX_MOOD.steps[
                              (idx - 1 + MIX_MOOD.steps.length) %
                                MIX_MOOD.steps.length
                            ];
                          void handleJumpStep(prev);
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
          {liveAnnouncement}
        </p>
      </Container>
    </section>
  );
}
