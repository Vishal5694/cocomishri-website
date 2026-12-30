"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import {
  getAllProductDetails,
  getProductDetail,
  type ProductDetail,
} from "@/lib/catalog/product-detail";
import type { CollectionBand } from "@/lib/catalog/collection-bands";

const RECENT_STORAGE_KEY = "cm_recently_viewed";
const MAX_RECENT = 12;

function RowHeader({
  title,
  viewAllHref,
}: {
  title: string;
  viewAllHref?: string;
}) {
  return (
    <div className="flex items-end lg:items-center justify-between gap-[12px] lg:gap-[20px] mb-[28px]">
      <h2 className="font-heading font-normal text-[26px] lg:text-[32px] leading-[1.15] text-cocoa-900 lg:whitespace-nowrap">
        {title}
      </h2>
      <span aria-hidden="true" className="hidden lg:block flex-1 h-px bg-sand-300" />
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

function ProductSlider({ items }: { items: readonly ProductDetail[] }) {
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
      "(prefers-reduced-motion: reduce)"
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
          className="hidden lg:inline-flex items-center justify-center absolute -left-5 top-[38%] -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-paper border border-sand-300 text-cocoa-900 shadow-sm hover:bg-cream-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700"
        >
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
      ) : null}

      <div
        ref={trackRef}
        onScroll={updateButtons}
        className="flex gap-[14px] lg:gap-[18px] overflow-x-auto snap-x snap-mandatory scroll-px-1 px-1 -mx-1 py-1 pb-2 -my-1"
      >
        {items.map((item) => (
          <div
            key={item.slug}
            className="shrink-0 w-[43vw] sm:w-[30vw] lg:w-[calc((100%-72px)/5)] snap-start"
          >
            <ProductCard product={item} />
          </div>
        ))}
      </div>

      {canNext ? (
        <button
          type="button"
          aria-label="Scroll products right"
          onClick={() => scrollByPage(1)}
          className="hidden lg:inline-flex items-center justify-center absolute -right-5 top-[38%] -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-paper border border-sand-300 text-cocoa-900 shadow-sm hover:bg-cream-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700"
        >
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

export function MoreToLove({
  product,
  band,
}: {
  product: ProductDetail;
  band: CollectionBand | null;
}) {
  const allProducts = React.useMemo(() => getAllProductDetails(), []);
  const [recentProducts, setRecentProducts] = React.useState<ProductDetail[]>(
    []
  );

  // Record current slug in localStorage "cm_recently_viewed" and read others after mount
  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
      const parsed: string[] = raw ? JSON.parse(raw) : [];
      const existing = Array.isArray(parsed)
        ? parsed.filter((s): s is string => typeof s === "string")
        : [];
      const others = existing
        .filter((slug) => slug !== product.slug)
        .map((slug) => getProductDetail(slug))
        .filter((item): item is ProductDetail => item !== null);
      setRecentProducts(others);

      const next = [
        product.slug,
        ...existing.filter((slug) => slug !== product.slug),
      ].slice(0, MAX_RECENT);
      window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }, [product.slug]);

  const youMayAlsoLike = React.useMemo(() => {
    const others = allProducts.filter((p) => p.slug !== product.slug);
    const matching = others.filter(
      (p) => p.ageGroup === product.ageGroup || p.category === product.category
    );
    const rest = others.filter(
      (p) => p.ageGroup !== product.ageGroup && p.category !== product.category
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
          (p.collections?.includes(target) || p.collectionSlug === target)
      )
      .slice(0, 10);
  }, [allProducts, product.slug, product.collectionSlug]);

  const collectionTitle = band
    ? `More from ${band.title.replace(/^The\s+/i, "the ")}`
    : "More from this collection";

  return (
    <section
      aria-label="More to love"
      className="w-full bg-cream-50 pt-[56px] lg:pt-[96px] pb-[24px] lg:pb-[40px]"
    >
      <div className="max-w-[1400px] mx-auto px-6 lg:px-14 space-y-[72px]">
        {/* Row 1: You may also like */}
        {youMayAlsoLike.length > 0 ? (
          <div>
            <RowHeader
              title="You may also like"
              viewAllHref={`/shop?age=${product.ageGroup}`}
            />
            <ProductSlider items={youMayAlsoLike} />
          </div>
        ) : null}

        {/* Row 2: More from {band title} (2-row grid, hidden if < 5) */}
        {product.collectionSlug && collectionItems.length >= 5 ? (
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

        {/* Row 3: Recently viewed */}
        {recentProducts.length > 0 ? (
          <div>
            <RowHeader title="Recently viewed" />
            <ProductSlider items={recentProducts} />
          </div>
        ) : null}
      </div>
    </section>
  );
}
