"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { ProductCard } from "@/components/product/ProductCard";
import { shopPageContent } from "@/content/pages/shop";
import { GIFT_GUIDE_BY_SLUG } from "@/lib/catalog/taxonomy";
import type { SampleProduct } from "@/lib/mock/sample-products";
import { cn } from "@/lib/utils";

interface GiftGuidesTabsProps {
  products: readonly SampleProduct[];
  initialGuideSlug?: string;
}

export function GiftGuidesTabs({
  products,
  initialGuideSlug,
}: GiftGuidesTabsProps) {
  const defaultSlug =
    initialGuideSlug && initialGuideSlug in GIFT_GUIDE_BY_SLUG
      ? initialGuideSlug
      : shopPageContent.giftTabs[0].slug;

  const [activeSlug, setActiveSlug] = React.useState<string>(defaultSlug);
  const railRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (initialGuideSlug && initialGuideSlug in GIFT_GUIDE_BY_SLUG) {
      setActiveSlug(initialGuideSlug);
    }
  }, [initialGuideSlug]);

  if (products.length === 0) return null;

  const activeProducts = products.filter((p) => p.guides.includes(activeSlug));
  const isUnsureSize = activeSlug === "gifts-unsure-size";

  const scrollRail = (dir: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({
      left: dir * Math.max(240, el.clientWidth * 0.85),
      behavior: "smooth",
    });
  };

  return (
    <section
      id="gift-guides"
      aria-labelledby="gift-guides-heading"
      className="py-12 lg:py-16"
    >
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-body font-bold text-[11px] tracking-[0.18em] uppercase text-blush-700">
              {shopPageContent.giftsEyebrow}
            </p>
            <h2
              id="gift-guides-heading"
              className="mt-2 font-heading font-normal text-[30px] lg:text-[48px] leading-[1.08] text-cocoa-900"
            >
              {shopPageContent.giftsHeadingPrefix}
              <em className="italic text-blush-700">
                {shopPageContent.giftsHeadingItalic}
              </em>
            </h2>
          </div>

          <Link
            href={`/collections/${activeSlug}`}
            className="min-h-[44px] inline-flex items-center gap-1.5 font-body font-bold text-[11px] tracking-[0.12em] uppercase text-cocoa-900 hover:text-blush-700 transition-colors"
          >
            <span>{shopPageContent.viewAllLabel}</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        {/* Tab row */}
        <div
          role="tablist"
          aria-label={shopPageContent.giftsEyebrow}
          className="mt-6 flex items-center gap-5 lg:gap-7 border-b border-sand-300 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {shopPageContent.giftTabs.map((tab) => {
            const active = tab.slug === activeSlug;
            return (
              <button
                key={tab.slug}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveSlug(tab.slug)}
                className={cn(
                  "shrink-0 min-h-[44px] pb-2.5 font-body font-bold text-[11px] tracking-[0.12em] uppercase whitespace-nowrap border-b-2 transition-colors cursor-pointer",
                  active
                    ? "border-cocoa-900 text-cocoa-900"
                    : "border-transparent text-cocoa-500 hover:text-cocoa-900",
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Helper cards for "Don't know the size?" */}
        {isUnsureSize ? (
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {shopPageContent.unsureSizeHelpers.map((helper) => (
              <Link
                key={helper.title}
                href={helper.href}
                className="rounded-[14px] bg-sand-100 border border-sand-300/70 px-4 py-3.5 hover:border-blush-500 transition-colors"
              >
                <p className="font-heading font-normal text-[17px] text-cocoa-900">
                  {helper.title}
                </p>
                <p className="mt-0.5 font-body text-[12.5px] text-cocoa-700">
                  {helper.line}
                </p>
              </Link>
            ))}
          </div>
        ) : null}

        {/* Swipeable rail (phone ~2.2 cards, desktop 5) */}
        <div className="relative mt-6">
          <div
            ref={railRef}
            className="flex gap-3 lg:gap-4 overflow-x-auto snap-x snap-mandatory scroll-px-1 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-1 -mx-1 py-1 pb-2 -my-1"
          >
            {activeProducts.map((product) => (
              <div
                key={product.slug}
                className="snap-start shrink-0 w-[43%] sm:w-[30%] lg:w-[calc((100%-64px)/5)]"
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>

          {activeProducts.length > 5 ? (
            <div className="hidden lg:flex items-center justify-end gap-2 mt-4">
              <button
                type="button"
                onClick={() => scrollRail(-1)}
                aria-label={shopPageContent.prevRailAria}
                className="w-11 h-11 rounded-full border border-sand-300 bg-cream-50 inline-flex items-center justify-center text-cocoa-900 hover:bg-sand-100 transition-colors cursor-pointer"
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollRail(1)}
                aria-label={shopPageContent.nextRailAria}
                className="w-11 h-11 rounded-full border border-sand-300 bg-cream-50 inline-flex items-center justify-center text-cocoa-900 hover:bg-sand-100 transition-colors cursor-pointer"
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
