"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Heart, Plus, Shirt, X } from "lucide-react";
import { collectionsPageContent } from "@/content/pages/collections";
import { cropStyle } from "@/lib/catalog/image-crop";
import type { ProductDetail } from "@/lib/catalog/product-detail";
import { cartActions } from "@/lib/cart/cart-store";
import type { SampleProduct } from "@/lib/mock/sample-products";
import { formatINR, siteConfig } from "@/lib/site-config";
import { useFavourites } from "@/lib/storage/useFavourites";
import { cn } from "@/lib/utils";

const SHOW_SAMPLE_PRICE = process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS === "true";

export interface ProductCardProps {
  product: ProductDetail | SampleProduct;
  className?: string;
}

function isSampleItem(p: ProductDetail | SampleProduct): p is SampleProduct {
  return "isSample" in p && p.isSample === true;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const [pickerOpen, setPickerOpen] = React.useState(false);
  const [justAdded, setJustAdded] = React.useState(false);
  const { isFavourite, toggleFavourite } = useFavourites();
  const saved = isFavourite(product.slug);

  const sample = isSampleItem(product);
  const href =
    sample && product.href ? product.href : `/products/${product.slug}`;

  const primaryImage = sample ? product.imageObj : product.images[0];
  const hoverImage = sample
    ? (product.hoverImage ?? product.imageObj)
    : (product.images[1] ?? product.images[0]);

  const isGiftPick = sample && product.guides.length > 0 && !product.isNew;
  const badgeText = sample
    ? product.isNew
      ? collectionsPageContent.newBadgeLabel
      : isGiftPick
        ? collectionsPageContent.giftPickBadgeLabel
        : undefined
    : product.badge;

  const badgeTone = isGiftPick ? "bg-caramel-700" : "bg-sage-700";

  const shortLine = sample ? product.shortLine : undefined;
  const defaultColour = sample ? (product.colours[0] ?? "Cream") : product.colour.name;
  const isGiftCard = sample && product.type === "Gift card";
  const displayPrice = sample ? product.priceSample : product.price;

  const sizes = sample
    ? product.sizes.map((label) => ({ label, soldOut: false }))
    : product.sizes && product.sizes.length > 0
      ? product.sizes
      : siteConfig.ageGroups.slice(0, 4).map((label) => ({
          label,
          soldOut: false,
        }));

  const handleAddSize = (sizeLabel: string) => {
    cartActions.addItem(
      {
        productId: product.slug,
        slug: product.slug,
        name: product.name,
        image: primaryImage?.src ?? "",
        colour: defaultColour,
        size: sizeLabel,
        unitPrice: displayPrice ?? 0,
      },
      1,
    );
    setPickerOpen(false);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  const handleQuickAddClick = () => {
    const available = sizes.filter((s) => !s.soldOut);
    if (available.length === 1) {
      handleAddSize(available[0].label);
      return;
    }
    setPickerOpen(true);
  };

  return (
    <article className={cn("group relative min-w-0", className)}>
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[14px] bg-sand-100">
        <Link
          href={href}
          className="block w-full h-full focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-[-2px]"
        >
          {primaryImage?.src ? (
            <Image
              src={primaryImage.src}
              alt={primaryImage.alt || product.name}
              fill
              loading="lazy"
              sizes="(min-width:1024px) 260px, 45vw"
              className="object-cover transition-opacity duration-300 group-hover:opacity-0 motion-reduce:transition-none motion-reduce:group-hover:opacity-100"
              style={cropStyle(
                primaryImage.focus,
                "zoom" in primaryImage
                  ? (primaryImage.zoom as number | undefined)
                  : undefined,
              )}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-sand-100">
              <Shirt
                className="w-10 h-10 text-cocoa-500/60"
                strokeWidth={1.25}
                aria-hidden="true"
              />
            </div>
          )}

          {hoverImage?.src ? (
            <Image
              src={hoverImage.src}
              alt={hoverImage.alt || product.name}
              fill
              loading="lazy"
              sizes="(min-width:1024px) 260px, 45vw"
              className="object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:hidden"
              style={cropStyle(
                hoverImage.focus,
                "zoom" in hoverImage
                  ? (hoverImage.zoom as number | undefined)
                  : undefined,
              )}
            />
          ) : null}
        </Link>

        {/* Heart top-LEFT */}
        <button
          type="button"
          aria-label={
            saved
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          aria-pressed={saved}
          onClick={() => toggleFavourite(product.slug)}
          className="absolute top-2.5 left-2.5 z-10 w-[28px] h-[28px] rounded-full bg-cream-50/80 flex items-center justify-center text-blush-700 hover:bg-cream-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700"
        >
          <Heart
            size={14}
            className={cn(
              saved ? "fill-blush-700 text-blush-700" : "text-blush-700",
            )}
            aria-hidden="true"
          />
        </button>

        {/* Badge top-RIGHT */}
        {badgeText ? (
          <span
            className={cn(
              "absolute top-2.5 right-2.5 z-10 pointer-events-none rounded-full text-cream-50 text-[9.5px] font-bold tracking-[0.08em] uppercase px-[8px] py-[4px] leading-none",
              badgeTone,
            )}
          >
            {badgeText}
          </span>
        ) : null}
      </div>

      {/* Info + Quick-add "+" */}
      <div className="mt-2.5 flex items-start justify-between gap-2">
        <Link
          href={href}
          className="min-w-0 flex-1 block hover:no-underline focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2 rounded-[4px]"
        >
          <h3 className="font-body font-bold text-[11px] tracking-[0.1em] uppercase text-cocoa-900 truncate group-hover:underline">
            {product.name}
          </h3>
          {shortLine ? (
            <p className="mt-0.5 font-body text-[12px] text-cocoa-500 truncate">
              {shortLine}
            </p>
          ) : null}
          <p className="mt-1 font-body font-bold text-[13.5px] text-cocoa-900 tabular-nums">
            {isGiftCard || displayPrice === undefined
              ? collectionsPageContent.chooseAmountLabel
              : !sample || SHOW_SAMPLE_PRICE
                ? formatINR(displayPrice)
                : null}
          </p>
        </Link>

        {!isGiftCard ? (
          <button
            type="button"
            onClick={handleQuickAddClick}
            aria-label={`${collectionsPageContent.quickAddLabel} ${product.name}`}
            className={cn(
              "shrink-0 w-[28px] h-[28px] rounded-full border flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700",
              justAdded
                ? "bg-sage-700 border-sage-700 text-cream-50"
                : "border-sand-300 bg-cream-50 text-cocoa-900 hover:bg-cocoa-900 hover:text-cream-50 hover:border-cocoa-900",
            )}
          >
            {justAdded ? (
              <Check size={14} aria-hidden="true" />
            ) : (
              <Plus size={14} aria-hidden="true" />
            )}
          </button>
        ) : null}
      </div>

      {/* Quick-add size picker sheet */}
      {pickerOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={collectionsPageContent.chooseSizeLabel}
          className="fixed inset-0 z-50 bg-cocoa-900/45 flex items-end sm:items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPickerOpen(false);
          }}
        >
          <div className="w-full max-w-[360px] rounded-[20px] bg-cream-50 p-5 shadow-xl">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-sand-300">
              <div className="min-w-0">
                <p className="font-body font-bold text-[11px] tracking-[0.1em] uppercase text-cocoa-500 truncate">
                  {product.name}
                </p>
                <p className="font-heading font-normal text-[20px] text-cocoa-900">
                  {collectionsPageContent.chooseSizeLabel}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setPickerOpen(false)}
                className="w-11 h-11 rounded-full inline-flex items-center justify-center text-cocoa-900 hover:bg-sand-100"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {sizes.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  disabled={Boolean(s.soldOut)}
                  onClick={() => handleAddSize(s.label)}
                  className={cn(
                    "min-h-[44px] px-3 rounded-full border-[1.5px] font-body font-semibold text-[13px] transition-colors",
                    s.soldOut
                      ? "line-through text-cocoa-500/50 border-sand-300/70 cursor-not-allowed"
                      : "border-sand-300 bg-cream-50 text-cocoa-900 hover:bg-cocoa-900 hover:text-cream-50 hover:border-cocoa-900 cursor-pointer",
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </article>
  );
}
