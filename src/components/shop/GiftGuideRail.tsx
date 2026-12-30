"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import { shopPageContent } from "@/content/pages/shop";
import type { SampleProduct } from "@/lib/mock/sample-products";
import { cn } from "@/lib/utils";

interface GiftGuideRailProps {
  products: readonly SampleProduct[];
  wide?: boolean;
}

export function GiftGuideRail({ products, wide = false }: GiftGuideRailProps) {
  const railRef = React.useRef<HTMLDivElement>(null);

  const scrollByPage = (dir: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({
      left: dir * Math.max(240, el.clientWidth * 0.85),
      behavior: "smooth",
    });
  };

  if (products.length === 0) return null;

  return (
    <div className="relative mt-4">
      <div
        ref={railRef}
        className="flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-px-1 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-1 -mx-1 py-1 pb-2 -my-1"
      >
        {products.map((product) => (
          <div
            key={product.slug}
            className={cn(
              "snap-start shrink-0",
              wide
                ? "w-[43%] sm:w-[30%] lg:w-[calc((100%-60px)/6)]"
                : "w-[43%] sm:w-[31%] lg:w-[calc((100%-24px)/3)]",
            )}
          >
            <ProductCard product={product} />
          </div>
        ))}
      </div>

      {products.length > (wide ? 6 : 3) ? (
        <div className="hidden lg:flex items-center justify-end gap-2 mt-3">
          <button
            type="button"
            onClick={() => scrollByPage(-1)}
            aria-label={shopPageContent.prevRailAria}
            className="w-11 h-11 rounded-full border border-sand-300 bg-cream-50 inline-flex items-center justify-center text-cocoa-900 hover:bg-sand-100 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700"
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollByPage(1)}
            aria-label={shopPageContent.nextRailAria}
            className="w-11 h-11 rounded-full border border-sand-300 bg-cream-50 inline-flex items-center justify-center text-cocoa-900 hover:bg-sand-100 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700"
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
