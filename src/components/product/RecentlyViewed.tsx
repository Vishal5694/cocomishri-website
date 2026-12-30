"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import {
  getProductDetail,
  type ProductDetail,
} from "@/lib/catalog/product-detail";

const RECENT_KEY = "cm_recent";
const MAX_RECENT = 8;

interface RecentlyViewedProps {
  currentSlug: string;
}

export function RecentlyViewed({ currentSlug }: RecentlyViewedProps) {
  const [recentProducts, setRecentProducts] = React.useState<ProductDetail[]>(
    [],
  );
  const trackRef = React.useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = React.useState(false);
  const [canNext, setCanNext] = React.useState(false);

  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(RECENT_KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      const existing = Array.isArray(parsed)
        ? parsed.filter((s): s is string => typeof s === "string")
        : [];
      const others = existing
        .filter((slug) => slug !== currentSlug)
        .map((slug) => getProductDetail(slug))
        .filter((item): item is ProductDetail => item !== null);
      setRecentProducts(others);

      const next = [
        currentSlug,
        ...existing.filter((slug) => slug !== currentSlug),
      ].slice(0, MAX_RECENT);
      window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }, [currentSlug]);

  const updateButtons = React.useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  React.useEffect(() => {
    updateButtons();
    window.addEventListener("resize", updateButtons);
    return () => window.removeEventListener("resize", updateButtons);
  }, [recentProducts.length, updateButtons]);

  if (recentProducts.length === 0) return null;

  const scrollByPage = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const reduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    el.scrollBy({
      left: direction * el.clientWidth,
      behavior: reduced ? "auto" : "smooth",
    });
  };

  return (
    <section
      aria-label="Recently visited"
      className="w-full bg-cream-50 pt-[24px] lg:pt-[32px] pb-[16px] lg:pb-[24px]"
    >
      <div className="w-full px-3">
        <h2 className="font-body font-semibold text-[18px] leading-snug text-cocoa-900">
          Recently visited
        </h2>
        <div className="mt-[14px] relative">
          {canPrev ? (
            <button
              type="button"
              aria-label="Scroll recently visited left"
              onClick={() => scrollByPage(-1)}
              className="hidden lg:inline-flex items-center justify-center absolute left-2 top-[38%] -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-cream-50/90 border border-sand-300 text-cocoa-900 shadow-sm hover:bg-cream-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700"
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
          ) : null}

          <div
            ref={trackRef}
            onScroll={updateButtons}
            className="flex gap-[6px] overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden scroll-px-1 px-1 -mx-1 py-1 pb-2 -my-1"
          >
            {recentProducts.map((item) => (
              <div
                key={item.slug}
                className="shrink-0 w-[48%] sm:w-[32%] lg:w-[calc((100%-18px)/4)] snap-start"
              >
                <ProductCard product={item} variant="rail-large" />
              </div>
            ))}
          </div>

          {canNext ? (
            <button
              type="button"
              aria-label="Scroll recently visited right"
              onClick={() => scrollByPage(1)}
              className="hidden lg:inline-flex items-center justify-center absolute right-2 top-[38%] -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-cream-50/90 border border-sand-300 text-cocoa-900 shadow-sm hover:bg-cream-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700"
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
