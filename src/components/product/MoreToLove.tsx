"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import {
  getAllProductDetails,
  type ProductDetail,
} from "@/lib/catalog/product-detail";
import type { CollectionBand } from "@/lib/catalog/collection-bands";

function LargeProductRail({ items }: { items: readonly ProductDetail[] }) {
  const trackRef = React.useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = React.useState(false);
  const [canNext, setCanNext] = React.useState(false);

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
  }, [items.length, updateButtons]);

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
    <div className="relative">
      {canPrev ? (
        <button
          type="button"
          aria-label="Scroll products left"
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
        {items.map((item) => (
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
          aria-label="Scroll products right"
          onClick={() => scrollByPage(1)}
          className="hidden lg:inline-flex items-center justify-center absolute right-2 top-[38%] -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-cream-50/90 border border-sand-300 text-cocoa-900 shadow-sm hover:bg-cream-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700"
        >
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

function RowHeader({
  title,
  viewAllHref,
}: {
  title: string;
  viewAllHref?: string;
}) {
  return (
    <div className="flex items-end lg:items-center justify-between gap-[12px] lg:gap-[20px] mb-[20px]">
      <h2 className="font-heading font-normal text-[26px] lg:text-[32px] leading-[1.15] text-cocoa-900 lg:whitespace-nowrap">
        {title}
      </h2>
      <span
        aria-hidden="true"
        className="hidden lg:block flex-1 h-px bg-sand-300"
      />
      {viewAllHref ? (
        <Link
          href={viewAllHref}
          className="shrink-0 font-body font-semibold text-[11px] tracking-[0.14em] uppercase text-cocoa-900 underline underline-offset-4 hover:text-blush-700"
        >
          VIEW ALL
        </Link>
      ) : null}
    </div>
  );
}

export function MoreToLove({
  product,
  band,
  mode = "all",
}: {
  product: ProductDetail;
  band: CollectionBand | null;
  mode?: "all" | "like" | "collection";
}) {
  const allProducts = React.useMemo(() => getAllProductDetails(), []);

  const youMayAlsoLike = React.useMemo(() => {
    const others = allProducts.filter((p) => p.slug !== product.slug);
    const matching = others.filter(
      (p) => p.ageGroup === product.ageGroup || p.category === product.category,
    );
    const rest = others.filter(
      (p) => p.ageGroup !== product.ageGroup && p.category !== product.category,
    );
    return [...matching, ...rest].slice(0, 12);
  }, [allProducts, product.slug, product.ageGroup, product.category]);

  const collectionItems = React.useMemo(() => {
    if (!product.collectionSlug) return [];
    const target = product.collectionSlug;
    return allProducts
      .filter(
        (p) =>
          p.slug !== product.slug &&
          (p.collections?.includes(target) || p.collectionSlug === target),
      )
      .slice(0, 10);
  }, [allProducts, product.slug, product.collectionSlug]);

  const showLike =
    (mode === "all" || mode === "like") && youMayAlsoLike.length > 0;
  const showCollection =
    (mode === "all" || mode === "collection") &&
    Boolean(product.collectionSlug) &&
    collectionItems.length >= 5;

  if (!showLike && !showCollection) return null;

  const collectionTitle = band
    ? `More from ${band.title.replace(/^The\s+/i, "the ")}`
    : "More from this edit";

  return (
    <section
      aria-label={showLike ? "You may also like" : collectionTitle}
      className="w-full bg-cream-50 pt-[28px] lg:pt-[40px] pb-[16px] lg:pb-[24px]"
    >
      <div className="w-full px-3 space-y-[40px]">
        {showLike ? (
          <div>
            <h2 className="font-body font-semibold text-[18px] leading-snug text-cocoa-900">
              You may also like
            </h2>
            <div className="mt-[14px]">
              <LargeProductRail items={youMayAlsoLike} />
            </div>
          </div>
        ) : null}

        {showCollection ? (
          <div>
            <RowHeader
              title={collectionTitle}
              viewAllHref={`/collections/${product.collectionSlug}`}
            />
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-x-[14px] lg:gap-x-[18px] gap-y-[24px] lg:gap-y-[28px]">
              {collectionItems.map((item) => (
                <ProductCard key={item.slug} product={item} />
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
