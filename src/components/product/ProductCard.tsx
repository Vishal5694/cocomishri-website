"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, Heart } from "lucide-react";
import { cropStyle } from "@/lib/catalog/image-crop";
import type { ProductDetail } from "@/lib/catalog/product-detail";
import { cartActions } from "@/lib/cart/cart-store";
import { formatINR, siteConfig } from "@/lib/site-config";
import { useFavourites } from "@/lib/storage/useFavourites";
import { cn } from "@/lib/utils";

export interface ProductCardProps {
  product: ProductDetail;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const [showSizes, setShowSizes] = React.useState(false);
  const { isFavourite, toggleFavourite } = useFavourites();
  const saved = isFavourite(product.slug);

  const primaryImage = product.images[0];
  const hoverImage = product.images[1] ?? primaryImage;
  const sizes =
    product.sizes && product.sizes.length > 0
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
        colour: product.colour.name,
        size: sizeLabel,
        unitPrice: product.price,
      },
      1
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
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-sand-100">
        <Link
          href={`/products/${product.slug}`}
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
              style={cropStyle(primaryImage.focus, primaryImage.zoom)}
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
              style={cropStyle(hoverImage.focus, hoverImage.zoom)}
            />
          ) : null}
        </Link>

        {product.badge ? (
          <span className="absolute top-2.5 left-2.5 z-10 pointer-events-none bg-cream-50 text-cocoa-900 text-[10.5px] font-medium px-[7px] py-[3px] leading-none">
            {product.badge}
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
          className="absolute top-2.5 right-2.5 z-10 w-[32px] h-[32px] rounded-full bg-cream-50/90 flex items-center justify-center text-cocoa-900 hover:bg-cream-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700"
        >
          <Heart
            size={15}
            className={cn(
              saved ? "fill-blush-700 text-blush-700" : "text-cocoa-900"
            )}
            aria-hidden="true"
          />
        </button>

        {/* Desktop hover Add to bag bar / inline size picker */}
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
                        : "bg-paper border-sand-300 text-cocoa-900 hover:bg-cocoa-900 hover:text-cream-50 cursor-pointer"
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
      </div>

      <Link
        href={`/products/${product.slug}`}
        className="block mt-2.5 hover:no-underline focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
      >
        <h3 className="font-body font-normal text-[13.5px] text-cocoa-900 truncate group-hover:underline">
          {product.name}
        </h3>
        <p className="mt-0.5 font-body font-normal text-[13px] text-cocoa-700 tabular-nums">
          {formatINR(product.price)}
        </p>
      </Link>
    </article>
  );
}
