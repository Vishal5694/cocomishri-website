"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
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
      .slice(0, 4);
  }, [products, activeItem]);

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
                <div className="flex gap-3 overflow-x-auto lg:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden snap-x snap-mandatory scroll-px-2 lg:scroll-px-0 -mx-2 px-2 py-1 pb-2 -my-1 lg:my-0 lg:py-0 lg:pb-0 lg:mx-0 lg:px-0 lg:grid lg:grid-cols-4 lg:gap-[14px]">
                  {matchingProducts.map((product) => (
                    <div
                      key={product.slug}
                      className="w-[46%] shrink-0 snap-start lg:w-auto"
                    >
                      <ProductCard product={product} />
                    </div>
                  ))}
                </div>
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
