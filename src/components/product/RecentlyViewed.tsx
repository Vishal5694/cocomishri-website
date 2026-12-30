"use client";

import * as React from "react";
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

  if (recentProducts.length === 0) return null;

  return (
    <section
      aria-label="Recently visited"
      className="w-full bg-cream-50 pt-[24px] lg:pt-[32px] pb-[16px] lg:pb-[24px]"
    >
      <div className="w-full px-3">
        <h2 className="font-body font-semibold text-[18px] leading-snug text-cocoa-900">
          Recently visited
        </h2>
        <div className="mt-[12px]">
          <div className="flex gap-[6px] overflow-x-auto overflow-y-hidden touch-pan-x touch-pan-y overscroll-x-contain snap-x snap-proximity lg:snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden scroll-px-1 px-1 -mx-1 py-1 pb-3 -my-1">
            {recentProducts.map((item) => (
              <div
                key={item.slug}
                className="shrink-0 w-[calc((100%-6px)/2)] lg:w-[calc((100%-18px)/4)] snap-start"
              >
                <ProductCard product={item} variant="rail-large" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
