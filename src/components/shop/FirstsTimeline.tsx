"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { ProductCard } from "@/components/product/ProductCard";
import { OccasionIcon } from "@/components/shop/OccasionIcon";
import { shopPageContent } from "@/content/pages/shop";
import type { SampleProduct } from "@/lib/mock/sample-products";
import { cn } from "@/lib/utils";

const SHOW_SAMPLE_PRODUCTS =
  process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS === "true";

const CIRCLE_TONES = [
  "bg-blush-100",
  "bg-sage-100",
  "bg-sand-100",
] as const;

interface FirstsTimelineProps {
  products: readonly SampleProduct[];
}

export function FirstsTimeline({ products }: FirstsTimelineProps) {
  const { firsts, occasionPhotos, allOccasionsCard } = shopPageContent;
  const allHref = allOccasionsCard.href || firsts.allHref;

  const [selectedId, setSelectedId] = React.useState<string>(firsts.defaultId);
  const rowRef = React.useRef<HTMLDivElement>(null);
  const tabRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const carouselRef = React.useRef<HTMLDivElement>(null);

  const [canPrev, setCanPrev] = React.useState(false);
  const [canNext, setCanNext] = React.useState(false);
  const [isScrollable, setIsScrollable] = React.useState(false);
  const [activeDot, setActiveDot] = React.useState(0);

  const dragRef = React.useRef<{
    active: boolean;
    startX: number;
    startScrollLeft: number;
    moved: boolean;
  }>({ active: false, startX: 0, startScrollLeft: 0, moved: false });
  const preventDragClickRef = React.useRef(false);

  const activeItem =
    firsts.items.find((item) => item.id === selectedId) ?? firsts.items[0];

  const centerTabInRow = React.useCallback((tabEl: HTMLButtonElement | null) => {
    const row = rowRef.current;
    if (!row || !tabEl) return;
    if (row.scrollWidth <= row.clientWidth) return;
    const left = tabEl.offsetLeft - (row.clientWidth - tabEl.offsetWidth) / 2;
    row.scrollTo({ left: Math.max(0, left), behavior: "instant" });
  }, []);

  React.useEffect(() => {
    const idx = firsts.items.findIndex((item) => item.id === firsts.defaultId);
    if (idx >= 0) {
      centerTabInRow(tabRefs.current[idx]);
    }
  }, [firsts.defaultId, firsts.items, centerTabInRow]);

  const matchingProducts = React.useMemo(() => {
    const match = activeItem.match as {
      occasion?: string;
      types?: readonly string[];
    };
    return products
      .filter((p) => {
        if (!p.inStock) return false;
        if (p.isSample && !SHOW_SAMPLE_PRODUCTS) return false;
        if (match.occasion && p.occasions.includes(match.occasion)) return true;
        if (match.types && match.types.includes(p.type)) return true;
        return false;
      })
      .slice(0, 12);
  }, [products, activeItem]);

  const totalCards = matchingProducts.length + (matchingProducts.length > 0 ? 1 : 0);
  const phoneDotCount = Math.ceil(totalCards / 2);

  const getCardStepPx = React.useCallback(() => {
    const track = carouselRef.current;
    if (!track) return 260;
    const firstCard = track.firstElementChild as HTMLElement | null;
    if (!firstCard) return 260;
    const gap = parseFloat(getComputedStyle(track).columnGap || "14") || 14;
    return firstCard.getBoundingClientRect().width + gap;
  }, []);

  const updateCarouselMetrics = React.useCallback(() => {
    const track = carouselRef.current;
    if (!track) {
      setCanPrev(false);
      setCanNext(false);
      setIsScrollable(false);
      setActiveDot(0);
      return;
    }
    const maxScroll = track.scrollWidth - track.clientWidth;
    const scrollable = maxScroll > 4;
    setIsScrollable(scrollable);
    setCanPrev(track.scrollLeft > 4);
    setCanNext(scrollable && track.scrollLeft < maxScroll - 4);

    const step = getCardStepPx();
    if (step > 0 && phoneDotCount > 1) {
      const page = Math.round(track.scrollLeft / (step * 2));
      setActiveDot(Math.max(0, Math.min(phoneDotCount - 1, page)));
    } else {
      setActiveDot(0);
    }
  }, [getCardStepPx, phoneDotCount]);

  // Reset carousel to start (no animation) when selected first changes
  React.useEffect(() => {
    const track = carouselRef.current;
    if (track) {
      track.scrollTo({ left: 0, behavior: "auto" });
    }
    const raf = window.requestAnimationFrame(updateCarouselMetrics);
    return () => window.cancelAnimationFrame(raf);
  }, [activeItem.id, totalCards, updateCarouselMetrics]);

  React.useEffect(() => {
    const onResize = () => updateCarouselMetrics();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [updateCarouselMetrics]);

  const scrollBehavior = (): ScrollBehavior =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth";

  const scrollByCards = (deltaCards: number) => {
    const track = carouselRef.current;
    if (!track) return;
    const step = getCardStepPx();
    track.scrollBy({ left: deltaCards * step, behavior: scrollBehavior() });
  };

  const scrollToDot = (dotIdx: number) => {
    const track = carouselRef.current;
    if (!track) return;
    const step = getCardStepPx();
    track.scrollTo({ left: dotIdx * step * 2, behavior: scrollBehavior() });
  };

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number,
  ) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      const next = (idx + 1) % firsts.items.length;
      const nextTab = tabRefs.current[next];
      nextTab?.focus();
      centerTabInRow(nextTab);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      const prev = (idx - 1 + firsts.items.length) % firsts.items.length;
      const prevTab = tabRefs.current[prev];
      prevTab?.focus();
      centerTabInRow(prevTab);
    }
  };

  return (
    <section
      aria-labelledby="shop-firsts-heading"
      className="bg-cream-50 py-12 lg:py-16"
    >
      <Container>
        {/* Header row */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div className="max-w-[540px]">
            <p className="font-body font-bold text-[11px] tracking-[0.18em] uppercase text-blush-700">
              {firsts.eyebrow}
            </p>
            <h2
              id="shop-firsts-heading"
              className="mt-2 font-heading font-normal text-[30px] lg:text-[48px] leading-[1.08] text-cocoa-900"
            >
              {firsts.headingPrefix}
              <em className="italic text-blush-700">{firsts.headingItalic}</em>
            </h2>
            <p className="mt-2.5 font-body text-[15px] leading-[1.6] text-cocoa-700">
              {firsts.body}
            </p>
          </div>

          <div className="shrink-0">
            <Link
              href={allHref}
              className="min-h-[44px] px-5 rounded-full border-[1.5px] border-cocoa-900 text-cocoa-900 font-body font-bold text-[11px] tracking-[0.12em] uppercase inline-flex items-center gap-1.5 hover:bg-cocoa-900 hover:text-cream-50 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700"
            >
              <span>{firsts.allLabel}</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        {/* Timeline row */}
        <div className="relative mt-8">
          <div
            ref={rowRef}
            className="-mx-4 px-4 lg:mx-0 lg:px-0 overflow-x-auto lg:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden snap-x snap-mandatory"
          >
            <div
              role="tablist"
              aria-label="Their firsts"
              className="relative inline-flex lg:grid lg:grid-cols-6 lg:w-full gap-3 lg:gap-4 px-4 lg:px-1.5 py-2"
            >
              {/* Dashed line running behind circles through their centres */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-10 right-10 top-[56px] lg:top-[68px] border-t-2 border-dashed border-[#D4917F]"
              />

              {firsts.items.map((item, idx) => {
                const isSelected = item.id === activeItem.id;
                const photo = occasionPhotos[item.icon];
                const toneClass = CIRCLE_TONES[idx % CIRCLE_TONES.length];

                return (
                  <button
                    key={item.id}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`first-tab-${item.id}`}
                    aria-selected={isSelected}
                    aria-controls={`first-panel-${item.id}`}
                    onClick={() => setSelectedId(item.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className="relative z-10 w-[120px] shrink-0 snap-start lg:w-auto flex flex-col items-center text-center group cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-4 rounded-2xl min-h-[44px]"
                  >
                    <div
                      className={cn(
                        "w-[96px] h-[96px] lg:w-[120px] lg:h-[120px] rounded-full overflow-hidden border-4 border-cream-50 relative flex items-center justify-center transition-transform duration-200 motion-reduce:transition-none",
                        !photo && toneClass,
                        isSelected
                          ? "shadow-[0_0_0_3px_#452104] scale-[1.06] motion-reduce:scale-100"
                          : "shadow-[0_0_0_2px_#E3CFB6] lg:group-hover:shadow-[0_0_0_2px_#D4917F]",
                      )}
                    >
                      {photo ? (
                        <Image
                          src={photo.src}
                          alt={photo.alt}
                          fill
                          sizes="120px"
                          className="object-cover"
                        />
                      ) : (
                        <OccasionIcon
                          slug={item.icon}
                          className="w-[34px] h-[34px] lg:w-[40px] lg:h-[40px] text-blush-700"
                        />
                      )}
                    </div>

                    <span className="mt-2.5 font-body font-bold text-[11.5px] text-blush-700">
                      {item.when}
                    </span>
                    <span className="mt-0.5 font-heading font-medium text-[16px] lg:text-[18px] leading-snug text-cocoa-900">
                      {item.title}
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "mt-1.5 w-1.5 h-1.5 rounded-full transition-opacity duration-200 motion-reduce:transition-none",
                        isSelected ? "bg-cocoa-900 opacity-100" : "opacity-0",
                      )}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile right-edge swipe fade */}
          <div
            aria-hidden="true"
            className="lg:hidden pointer-events-none absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-cream-50 to-transparent"
          />
        </div>

        {/* Selected first panel */}
        <div
          role="tabpanel"
          id={`first-panel-${activeItem.id}`}
          aria-labelledby={`first-tab-${activeItem.id}`}
          className="mt-6 rounded-[24px] bg-sand-100 p-5 lg:p-7 min-h-[340px]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6 lg:gap-[28px] items-start">
            <div>
              <h3 className="font-heading font-normal text-[26px] leading-tight text-cocoa-900">
                {activeItem.title}
              </h3>
              <p className="mt-1.5 font-body text-[14px] leading-relaxed text-cocoa-700">
                {activeItem.line}
              </p>
              <Link
                href={activeItem.href}
                className="mt-5 min-h-[44px] px-6 rounded-full bg-cocoa-900 text-cream-50 font-body font-bold text-[11px] tracking-[0.12em] uppercase inline-flex items-center justify-center hover:bg-cocoa-700 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700"
              >
                {firsts.shopPrefix} {activeItem.title}
              </Link>
            </div>

            <div
              key={activeItem.id}
              className="min-w-0 animate-[fadeIn_200ms_ease-out] motion-reduce:animate-none"
            >
              {matchingProducts.length > 0 ? (
                <>
                  {/* Desktop arrows (hidden on phone and when nothing to scroll) */}
                  {isScrollable ? (
                    <div className="hidden lg:flex items-center justify-end gap-2 mb-3">
                      <button
                        type="button"
                        aria-label={firsts.prevAria}
                        disabled={!canPrev}
                        onClick={() => scrollByCards(-1)}
                        className={cn(
                          "w-[40px] h-[40px] rounded-full bg-cream-50 border-[1.5px] border-sand-300 text-cocoa-900 flex items-center justify-center transition-opacity focus-visible:outline-2 focus-visible:outline-blush-700",
                          canPrev
                            ? "cursor-pointer hover:border-cocoa-900"
                            : "opacity-40 cursor-not-allowed",
                        )}
                      >
                        <ChevronLeft size={18} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={firsts.nextAria}
                        disabled={!canNext}
                        onClick={() => scrollByCards(1)}
                        className={cn(
                          "w-[40px] h-[40px] rounded-full bg-cream-50 border-[1.5px] border-sand-300 text-cocoa-900 flex items-center justify-center transition-opacity focus-visible:outline-2 focus-visible:outline-blush-700",
                          canNext
                            ? "cursor-pointer hover:border-cocoa-900"
                            : "opacity-40 cursor-not-allowed",
                        )}
                      >
                        <ChevronRight size={18} aria-hidden="true" />
                      </button>
                    </div>
                  ) : null}

                  <div className="-my-1">
                    <div
                      ref={carouselRef}
                      role="region"
                      aria-label={`Products for ${activeItem.title}`}
                      onScroll={updateCarouselMetrics}
                      onPointerDown={(e) => {
                        if (e.pointerType !== "mouse" || e.button !== 0) return;
                        const track = carouselRef.current;
                        if (!track) return;
                        dragRef.current = {
                          active: true,
                          startX: e.clientX,
                          startScrollLeft: track.scrollLeft,
                          moved: false,
                        };
                        preventDragClickRef.current = false;
                      }}
                      onPointerMove={(e) => {
                        const drag = dragRef.current;
                        const track = carouselRef.current;
                        if (!drag.active || !track) return;
                        const dx = e.clientX - drag.startX;
                        if (Math.abs(dx) > 6) {
                          drag.moved = true;
                          preventDragClickRef.current = true;
                        }
                        if (drag.moved) {
                          track.scrollLeft = drag.startScrollLeft - dx;
                        }
                      }}
                      onPointerUp={() => {
                        const drag = dragRef.current;
                        const track = carouselRef.current;
                        if (!drag.active) return;
                        drag.active = false;
                        if (drag.moved && track) {
                          const step = getCardStepPx();
                          if (step > 0) {
                            const snapped = Math.round(track.scrollLeft / step) * step;
                            track.scrollTo({
                              left: snapped,
                              behavior: scrollBehavior(),
                            });
                          }
                          window.setTimeout(() => {
                            preventDragClickRef.current = false;
                          }, 50);
                        }
                      }}
                      onPointerLeave={() => {
                        const drag = dragRef.current;
                        const track = carouselRef.current;
                        if (!drag.active) return;
                        drag.active = false;
                        if (drag.moved && track) {
                          const step = getCardStepPx();
                          if (step > 0) {
                            const snapped = Math.round(track.scrollLeft / step) * step;
                            track.scrollTo({
                              left: snapped,
                              behavior: scrollBehavior(),
                            });
                          }
                          window.setTimeout(() => {
                            preventDragClickRef.current = false;
                          }, 50);
                        }
                      }}
                      onClickCapture={(e) => {
                        if (preventDragClickRef.current) {
                          e.preventDefault();
                          e.stopPropagation();
                          preventDragClickRef.current = false;
                        }
                      }}
                      className="flex items-stretch gap-[12px] lg:gap-[14px] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden snap-x snap-mandatory scroll-smooth scroll-px-2 lg:scroll-px-1 -mx-2 px-2 lg:-mx-1 lg:px-1 py-1 pb-2"
                    >
                      {matchingProducts.map((product) => (
                        <div
                          key={product.slug}
                          className="w-[46%] sm:w-[calc((100%-24px)/3)] lg:w-[calc((100%-42px)/4)] shrink-0 snap-start"
                        >
                          <ProductCard product={product} />
                        </div>
                      ))}

                      {/* "Shop all" card after the last product */}
                      <Link
                        href={activeItem.href}
                        className="w-[46%] sm:w-[calc((100%-24px)/3)] lg:w-[calc((100%-42px)/4)] shrink-0 snap-start rounded-2xl bg-cream-50 border-[1.5px] border-sand-300 flex flex-col items-center justify-center text-center p-5 min-h-[260px] hover:border-cocoa-900 hover:no-underline transition-colors focus-visible:outline-2 focus-visible:outline-blush-700"
                      >
                        <span className="font-heading font-normal text-[20px] text-cocoa-900">
                          {firsts.shopAllLabel}
                        </span>
                        <span className="mt-1 font-body text-[13px] text-cocoa-700">
                          {activeItem.title}
                        </span>
                        <span
                          aria-hidden="true"
                          className="mt-4 w-[40px] h-[40px] rounded-full bg-cocoa-900 text-cream-50 inline-flex items-center justify-center"
                        >
                          <ArrowRight size={18} />
                        </span>
                      </Link>
                    </div>
                  </div>

                  {/* Phone page dots (one dot per page of 2 cards) */}
                  {phoneDotCount > 1 ? (
                    <div className="lg:hidden mt-3 flex items-center justify-center gap-[6px]">
                      {Array.from({ length: phoneDotCount }).map((_, idx) => {
                        const isDotActive = idx === activeDot;
                        return (
                          <button
                            key={idx}
                            type="button"
                            aria-label={`Page ${idx + 1} of ${phoneDotCount}`}
                            aria-pressed={isDotActive}
                            onClick={() => scrollToDot(idx)}
                            className={cn(
                              "w-[6px] h-[6px] rounded-full transition-colors cursor-pointer",
                              isDotActive ? "bg-cocoa-900" : "bg-sand-300",
                            )}
                          />
                        );
                      })}
                    </div>
                  ) : null}
                </>
              ) : (
                <p className="font-body text-[14px] text-cocoa-700 py-4">
                  {firsts.emptyLine}
                </p>
              )}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
