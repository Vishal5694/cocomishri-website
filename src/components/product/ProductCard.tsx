"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, Heart } from "lucide-react";
import { collectionsPageContent } from "@/content/pages/collections";
import { cropStyle } from "@/lib/catalog/image-crop";
import type { ProductDetail } from "@/lib/catalog/product-detail";
import { COLOUR_SWATCHES } from "@/lib/catalog/taxonomy";
import { cartActions } from "@/lib/cart/cart-store";
import type { SampleProduct } from "@/lib/mock/sample-products";
import { formatINR, siteConfig } from "@/lib/site-config";
import { useFavourites } from "@/lib/storage/useFavourites";
import { cn } from "@/lib/utils";

const COLOUR_HEX: Record<string, string> = {
  ...Object.fromEntries(COLOUR_SWATCHES.map((c) => [c.name.toLowerCase(), c.hex])),
  blush: "#F8E6DF",
};

const SHOW_SAMPLE_PRICE = process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS === "true";

export interface ProductCardProps {
  product: ProductDetail | SampleProduct;
  className?: string;
}

function isSampleItem(p: ProductDetail | SampleProduct): p is SampleProduct {
  return "isSample" in p && p.isSample === true;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const [showSizes, setShowSizes] = React.useState(false);
  const { isFavourite, toggleFavourite } = useFavourites();
  const saved = isFavourite(product.slug);

  const sample = isSampleItem(product);
  const href =
    sample && product.href ? product.href : `/products/${product.slug}`;

  const primaryImage = sample ? product.imageObj : product.images[0];
  const hoverImage = sample
    ? (product.hoverImage ?? product.imageObj)
    : (product.images[1] ?? product.images[0]);

  const badgeText = sample
    ? product.isNew
      ? collectionsPageContent.newBadgeLabel
      : undefined
    : product.badge;

  const colourDots: readonly { name: string; hex: string }[] = sample
    ? product.colours.slice(0, 3).map((name) => ({
        name,
        hex: COLOUR_HEX[name.toLowerCase()] ?? "#E3CFB6",
      }))
    : [product.colour];

  const isGiftCard = sample && product.type === "Gift card";
  const displayPrice = sample ? product.priceSample : product.price;

  const sizes = sample
    ? product.sizes.slice(0, 4).map((label) => ({ label, soldOut: false }))
    : product.sizes && product.sizes.length > 0
      ? product.sizes
      : siteConfig.ageGroups.slice(0, 4).map((label) => ({
          label,
          soldOut: false,
        }));

  const handleChooseSize = (sizeLabel: string) => {
    cartActions.addItem(
      {
        productId: product.slug,
        slug: product.slug,
        name: product.name,
        image: primaryImage?.src ?? "",
        colour: colourDots[0]?.name ?? "Cream",
        size: sizeLabel,
        unitPrice: displayPrice ?? 0,
      },
      1,
    );
    setShowSizes(false);
  };

  return (
    <article
      className={cn("group relative min-w-0", className)}
      onMouseLeave={() => setShowSizes(false)}
      onKeyDown={(e) => {
        if (e.key === "Escape" && showSizes) {
          e.stopPropagation();
          setShowSizes(false);
        }
      }}
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[18px] bg-sand-100">
        <Link
          href={href}
          className="block w-full h-full focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-[-2px]"
        >
          {primaryImage ? (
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
          ) : null}

          {hoverImage ? (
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

        {badgeText ? (
          <span className="absolute top-2.5 left-2.5 z-10 pointer-events-none rounded-full bg-cream-50 text-blush-700 text-[10.5px] font-bold tracking-[0.08em] uppercase px-[8px] py-[4px] leading-none">
            {badgeText}
          </span>
        ) : null}

        <button
          type="button"
          aria-label={
            saved
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          aria-pressed={saved}
          onClick={() => toggleFavourite(product.slug)}
          className="absolute top-2.5 right-2.5 z-10 w-[32px] h-[32px] rounded-full bg-cream-50/80 flex items-center justify-center text-cocoa-900 hover:bg-cream-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700"
        >
          <Heart
            size={15}
            className={cn(
              saved ? "fill-blush-700 text-blush-700" : "text-cocoa-900",
            )}
            aria-hidden="true"
          />
        </button>

        {/* Desktop hover Add to bag bar / inline size picker (skip for gift card) */}
        {!isGiftCard ? (
          <div className="hidden lg:block absolute inset-x-0 bottom-0 z-10">
            {showSizes ? (
              <div className="bg-cream-50/95 border-t border-sand-300 p-2">
                <div className="grid grid-cols-2 gap-1">
                  {sizes.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      disabled={Boolean(s.soldOut)}
                      aria-disabled={s.soldOut ? "true" : undefined}
                      onClick={() => handleChooseSize(s.label)}
                      className={cn(
                        "py-1 px-1 text-[11px] font-medium border text-center transition-colors",
                        s.soldOut
                          ? "line-through text-cocoa-500/50 border-sand-300/70 bg-paper cursor-not-allowed"
                          : "bg-paper border-sand-300 text-cocoa-900 hover:bg-cocoa-900 hover:text-cream-50 cursor-pointer",
                      )}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowSizes(true)}
                className="w-full py-2.5 px-3 bg-cocoa-900/88 text-cream-50 text-[12.5px] font-medium inline-flex items-center justify-center gap-1.5 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-200 motion-reduce:transition-none cursor-pointer"
              >
                <span>Add to bag</span>
                <ChevronDown size={14} aria-hidden="true" />
              </button>
            )}
          </div>
        ) : null}
      </div>

      <Link
        href={href}
        className="block mt-2.5 hover:no-underline focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2 rounded-[4px]"
      >
        <h3 className="font-body font-normal text-[14px] text-cocoa-900 truncate group-hover:underline">
          {product.name}
        </h3>
        <p className="mt-0.5 font-body font-bold text-[14px] text-cocoa-900 tabular-nums">
          {isGiftCard || displayPrice === undefined
            ? collectionsPageContent.chooseAmountLabel
            : !sample || SHOW_SAMPLE_PRICE
              ? formatINR(displayPrice)
              : null}
        </p>
        {colourDots.length > 0 ? (
          <div className="mt-1.5 flex items-center gap-1.5" aria-hidden="true">
            {colourDots.map((c) => (
              <span
                key={c.name}
                title={c.name}
                className="inline-block w-[11px] h-[11px] rounded-full border border-cocoa-900/20"
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        ) : null}
      </Link>
    </article>
  );
}
