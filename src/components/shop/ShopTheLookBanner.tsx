"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { X } from "lucide-react";
import { collectionsPageContent } from "@/content/pages/collections";
import { cartActions } from "@/lib/cart/cart-store";
import { AGE_GROUP_BY_ID } from "@/lib/catalog/taxonomy";
import type { SampleProduct } from "@/lib/mock/sample-products";
import { formatINR } from "@/lib/site-config";
import { showToast } from "@/lib/ui/toast-store";
import { cn } from "@/lib/utils";

const SHOW_SAMPLE_PRICE = process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS === "true";

export interface ShopLookHotspot {
  x: number;
  y: number;
  productId: string;
}

export interface ShopLookData {
  id: string;
  eyebrow: string;
  titlePrefix: string;
  titleItalic: string;
  photo: { src: string; alt: string };
  hotspots: readonly ShopLookHotspot[];
}

interface ShopTheLookBannerProps {
  look: ShopLookData;
  productsById: Record<string, SampleProduct>;
}

export function ShopTheLookBanner({
  look,
  productsById,
}: ShopTheLookBannerProps) {
  const [activeIdx, setActiveIdx] = React.useState<number | null>(null);
  const [openCardIdx, setOpenCardIdx] = React.useState<number | null>(null);
  const [sheetOpen, setSheetOpen] = React.useState(false);

  const sectionRef = React.useRef<HTMLElement>(null);
  const cardRef = React.useRef<HTMLDivElement>(null);
  const viewLinkRef = React.useRef<HTMLAnchorElement>(null);
  const dotRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const lastDotIdxRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    if (openCardIdx === null) return;
    const raf = window.requestAnimationFrame(() => {
      viewLinkRef.current?.focus();
    });
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenCardIdx(null);
        if (lastDotIdxRef.current !== null) {
          dotRefs.current[lastDotIdxRef.current]?.focus();
        }
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (cardRef.current?.contains(target)) return;
      if (dotRefs.current.some((d) => d?.contains(target))) return;
      setOpenCardIdx(null);
    };
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0] && !entries[0].isIntersecting) {
          setOpenCardIdx(null);
        }
      },
      { threshold: 0.05 },
    );
    if (sectionRef.current) io.observe(sectionRef.current);

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [openCardIdx]);

  const items = React.useMemo(
    () =>
      look.hotspots
        .map((spot, idx) => ({
          idx,
          spot,
          product: productsById[spot.productId],
        }))
        .filter(
          (entry): entry is { idx: number; spot: ShopLookHotspot; product: SampleProduct } =>
            Boolean(entry.product),
        ),
    [look.hotspots, productsById],
  );

  const [includedIds, setIncludedIds] = React.useState<string[]>(() =>
    items.map((i) => i.product.id),
  );
  const [selectedSizes, setSelectedSizes] = React.useState<Record<string, string>>(
    () => {
      const initial: Record<string, string> = {};
      for (const { product } of items) {
        if (product.sizes.length === 1) {
          initial[product.id] = product.sizes[0];
        }
      }
      return initial;
    },
  );

  const openSheet = () => {
    setIncludedIds(items.map((i) => i.product.id));
    const initial: Record<string, string> = {};
    for (const { product } of items) {
      if (product.sizes.length === 1) {
        initial[product.id] = product.sizes[0];
      }
    }
    setSelectedSizes(initial);
    setSheetOpen(true);
  };

  if (items.length === 0) return null;

  const fullTotal = items.reduce(
    (sum, { product }) => sum + (product.priceSample ?? 0),
    0,
  );

  const activeItems = items.filter(({ product }) =>
    includedIds.includes(product.id),
  );
  const sheetTotal = activeItems.reduce(
    (sum, { product }) => sum + (product.priceSample ?? 0),
    0,
  );
  const allSizesPicked =
    activeItems.length > 0 &&
    activeItems.every(({ product }) => Boolean(selectedSizes[product.id]));

  const handleAddLook = () => {
    if (!allSizesPicked) return;
    for (const { product } of activeItems) {
      cartActions.addItem(
        {
          productId: product.slug,
          slug: product.slug,
          name: product.name,
          image: product.imageObj?.src ?? "",
          colour: product.colours[0] ?? "Cream",
          size: selectedSizes[product.id],
          unitPrice: product.priceSample ?? 0,
        },
        1,
      );
    }
    setSheetOpen(false);
    showToast({
      message: collectionsPageContent.lookAddedToBagLabel,
      actionLabel: collectionsPageContent.viewBagLabel,
      href: "/bag",
    });
  };

  return (
    <>
      <section
        ref={sectionRef}
        aria-label={`${look.eyebrow}: ${look.titlePrefix}${look.titleItalic}`}
        className="col-span-full rounded-[24px] bg-sand-100 overflow-hidden grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] lg:min-h-[420px]"
      >
        {/* Photo with numbered hotspots */}
        <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[420px] bg-sand-200">
          <Image
            src={look.photo.src}
            alt={look.photo.alt}
            fill
            loading="lazy"
            sizes="(min-width: 1024px) 58vw, 100vw"
            className="object-cover"
          />
          {items.map(({ idx, spot, product }) => {
            const isHighlighted = activeIdx === idx;
            return (
              <button
                key={product.id}
                ref={(el) => {
                  dotRefs.current[idx] = el;
                }}
                type="button"
                aria-label={`${idx + 1}. ${product.name}`}
                onMouseEnter={() => setActiveIdx(idx)}
                onMouseLeave={() => setActiveIdx(null)}
                onFocus={() => setActiveIdx(idx)}
                onBlur={() => setActiveIdx(null)}
                onClick={() => {
                  setActiveIdx(idx);
                  const isPhoneOrCoarse =
                    typeof window !== "undefined" &&
                    (window.innerWidth < 1024 ||
                      window.matchMedia("(pointer: coarse)").matches);
                  if (isPhoneOrCoarse) {
                    lastDotIdxRef.current = idx;
                    setOpenCardIdx(idx);
                  }
                }}
                className={cn(
                  "absolute -translate-x-1/2 -translate-y-1/2 w-[28px] h-[28px] rounded-full bg-cream-50 text-cocoa-900 font-body font-bold text-[12px] flex items-center justify-center shadow-md cursor-pointer transition-transform focus-visible:outline-2 focus-visible:outline-blush-700",
                  "ring-4 ring-cream-50/40 animate-pulse motion-reduce:animate-none",
                  isHighlighted && "scale-115 bg-cocoa-900 text-cream-50 ring-blush-500/60",
                )}
                style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
              >
                {idx + 1}
              </button>
            );
          })}

          {/* Touch / <lg mini floating card next to tapped dot */}
          {openCardIdx !== null && items[openCardIdx] ? (() => {
            const { spot, product } = items[openCardIdx];
            const inLowerHalf = spot.y > 50;
            return (
              <div
                ref={cardRef}
                role="dialog"
                aria-label={product.name}
                className="lg:hidden absolute z-30 w-[200px] rounded-[14px] bg-cream-50 p-[10px] shadow-md"
                style={{
                  left: `clamp(8px, calc(${spot.x}% - 100px), calc(100% - 208px))`,
                  ...(inLowerHalf
                    ? { bottom: `calc(${100 - spot.y}% + 18px)` }
                    : { top: `calc(${spot.y}% + 18px)` }),
                }}
              >
                <div className="flex items-start gap-2.5">
                  <div className="relative w-[44px] h-[52px] shrink-0 rounded-[8px] overflow-hidden bg-sand-100">
                    {product.imageObj?.src ? (
                      <Image
                        src={product.imageObj.src}
                        alt={product.imageObj.alt || product.name}
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1 pr-4">
                    <p className="font-body font-bold text-[13px] leading-snug text-cocoa-900 line-clamp-2">
                      {product.name}
                    </p>
                    {SHOW_SAMPLE_PRICE && product.priceSample !== undefined ? (
                      <p className="mt-0.5 font-body text-[12px] text-cocoa-700 tabular-nums">
                        {formatINR(product.priceSample)}
                      </p>
                    ) : null}
                    <Link
                      ref={viewLinkRef}
                      href={product.href ?? `/products/${product.slug}`}
                      className="mt-1 inline-flex items-center font-body font-bold text-[11px] uppercase tracking-[0.08em] text-cocoa-900 hover:underline focus-visible:outline-2 focus-visible:outline-blush-700"
                    >
                      View →
                    </Link>
                  </div>
                  <button
                    type="button"
                    aria-label="Close"
                    onClick={() => {
                      setOpenCardIdx(null);
                      if (lastDotIdxRef.current !== null) {
                        dotRefs.current[lastDotIdxRef.current]?.focus();
                      }
                    }}
                    className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full inline-flex items-center justify-center text-cocoa-700 hover:bg-sand-100 cursor-pointer"
                  >
                    <X size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })() : null}
        </div>

        {/* Text + product rows + CTA */}
        <div className="p-6 lg:p-8 flex flex-col justify-between gap-5">
          <div>
            <p className="font-body font-bold text-[11px] tracking-[0.18em] uppercase text-blush-700">
              {look.eyebrow}
            </p>
            <h3
              className="mt-1.5 font-heading font-medium text-[28px] lg:text-[38px] leading-[1.08] text-cocoa-900"
              style={{ fontVariationSettings: '"SOFT" 75' }}
            >
              {look.titlePrefix}
              <em className="italic text-blush-700">{look.titleItalic}</em>
            </h3>

            <ul className="mt-5 space-y-2.5">
              {items.map(({ idx, product }) => {
                const isHighlighted = activeIdx === idx;
                const ageText = product.ageGroups
                  .map((a) => AGE_GROUP_BY_ID[a]?.chipLabel ?? a)
                  .join(" · ");
                return (
                  <li key={product.id}>
                    <Link
                      href={product.href ?? `/products/${product.slug}`}
                      onMouseEnter={() => setActiveIdx(idx)}
                      onMouseLeave={() => setActiveIdx(null)}
                      onFocus={() => setActiveIdx(idx)}
                      onBlur={() => setActiveIdx(null)}
                      className={cn(
                        "flex items-center gap-3 p-2 rounded-[14px] transition-colors hover:no-underline",
                        isHighlighted
                          ? "bg-cream-50 shadow-xs"
                          : "hover:bg-cream-50/70",
                      )}
                    >
                      <div className="relative w-[54px] h-[64px] shrink-0 rounded-[10px] overflow-hidden bg-cream-50">
                        {product.imageObj?.src ? (
                          <Image
                            src={product.imageObj.src}
                            alt={product.imageObj.alt || product.name}
                            fill
                            loading="lazy"
                            sizes="54px"
                            className="object-cover"
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-body font-bold text-[11px] tracking-[0.08em] uppercase text-cocoa-900 truncate">
                          {idx + 1}. {product.name}
                        </p>
                        <p className="mt-0.5 font-body text-[12px] text-cocoa-500 truncate">
                          {ageText}
                        </p>
                      </div>
                      {SHOW_SAMPLE_PRICE && product.priceSample !== undefined ? (
                        <span className="shrink-0 font-body font-bold text-[13px] text-cocoa-900 tabular-nums">
                          {formatINR(product.priceSample)}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <button
            type="button"
            onClick={openSheet}
            className="w-full min-h-[46px] px-6 rounded-full bg-cocoa-900 text-cream-50 font-body font-bold text-[13px] tracking-[0.06em] uppercase hover:bg-cocoa-700 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700"
          >
            {collectionsPageContent.addTheLookPrefix}{" "}
            {SHOW_SAMPLE_PRICE ? formatINR(fullTotal) : ""}
          </button>
        </div>
      </section>

      {/* Shop the look size-selection sheet */}
      {sheetOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${look.eyebrow}: ${look.titlePrefix}${look.titleItalic}`}
          className="fixed inset-0 z-50 bg-cocoa-900/45 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSheetOpen(false);
          }}
        >
          <div className="w-full sm:max-w-[460px] max-h-[85svh] overflow-y-auto rounded-t-[24px] sm:rounded-[24px] bg-cream-50 p-5 sm:p-6 shadow-xl">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-sand-300">
              <div>
                <p className="font-body font-bold text-[11px] tracking-[0.16em] uppercase text-blush-700">
                  {look.eyebrow}
                </p>
                <p className="font-heading font-normal text-[22px] text-cocoa-900">
                  {look.titlePrefix}
                  <em className="italic text-blush-700">{look.titleItalic}</em>
                </p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setSheetOpen(false)}
                className="w-11 h-11 rounded-full inline-flex items-center justify-center text-cocoa-900 hover:bg-sand-100 cursor-pointer"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {activeItems.map(({ product }) => {
                const soldOut = new Set(product.soldOutSizes ?? []);
                return (
                  <div
                    key={product.id}
                    className="rounded-[16px] border border-sand-300 p-3.5 bg-cream-50"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative w-12 h-14 shrink-0 rounded-[8px] overflow-hidden bg-sand-100">
                          {product.imageObj?.src ? (
                            <Image
                              src={product.imageObj.src}
                              alt={product.imageObj.alt || product.name}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          ) : null}
                        </div>
                        <div className="min-w-0">
                          <p className="font-body font-bold text-[12px] uppercase tracking-[0.06em] text-cocoa-900 truncate">
                            {product.name}
                          </p>
                          {SHOW_SAMPLE_PRICE && product.priceSample !== undefined ? (
                            <p className="font-body font-bold text-[13px] text-cocoa-700 tabular-nums">
                              {formatINR(product.priceSample)}
                            </p>
                          ) : null}
                        </div>
                      </div>
                      {activeItems.length > 1 ? (
                        <button
                          type="button"
                          onClick={() =>
                            setIncludedIds((prev) =>
                              prev.filter((id) => id !== product.id),
                            )
                          }
                          aria-label={`${collectionsPageContent.removePieceLabel} ${product.name}`}
                          className="w-8 h-8 rounded-full inline-flex items-center justify-center text-cocoa-500 hover:bg-sand-100 hover:text-cocoa-900 cursor-pointer"
                        >
                          <X size={15} aria-hidden="true" />
                        </button>
                      ) : null}
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {product.sizes.map((size) => {
                        const isSoldOut = soldOut.has(size);
                        const isPicked = selectedSizes[product.id] === size;
                        return (
                          <button
                            key={size}
                            type="button"
                            disabled={isSoldOut}
                            onClick={() =>
                              setSelectedSizes((prev) => ({
                                ...prev,
                                [product.id]: size,
                              }))
                            }
                            className={cn(
                              "min-h-[34px] px-3 rounded-full border font-body font-semibold text-[12px] transition-colors",
                              isSoldOut
                                ? "line-through text-cocoa-500/50 border-sand-300/70 cursor-not-allowed"
                                : isPicked
                                  ? "bg-cocoa-900 text-cream-50 border-cocoa-900 cursor-pointer"
                                  : "bg-cream-50 text-cocoa-900 border-sand-300 hover:border-cocoa-900 cursor-pointer",
                            )}
                          >
                            {size}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 pt-4 border-t border-sand-300">
              <button
                type="button"
                disabled={!allSizesPicked}
                onClick={handleAddLook}
                className={cn(
                  "w-full min-h-[46px] px-6 rounded-full font-body font-bold text-[13px] tracking-[0.06em] uppercase transition-colors",
                  allSizesPicked
                    ? "bg-cocoa-900 text-cream-50 hover:bg-cocoa-700 cursor-pointer"
                    : "bg-sand-300 text-cocoa-500 cursor-not-allowed",
                )}
              >
                {collectionsPageContent.addLookPiecesPrefix}{" "}
                {activeItems.length}{" "}
                {collectionsPageContent.addLookPiecesSuffix}
                {SHOW_SAMPLE_PRICE ? ` · ${formatINR(sheetTotal)}` : ""}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
