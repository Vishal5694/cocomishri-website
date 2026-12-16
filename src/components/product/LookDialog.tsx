"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { cropStyle } from "@/lib/catalog/image-crop";
import {
  getProductDetail,
  type ProductDetail,
  type ProductLook,
} from "@/lib/catalog/product-detail";
import { cartActions } from "@/lib/cart/cart-store";
import { formatINR, siteConfig } from "@/lib/site-config";

interface LookDialogProps {
  open: boolean;
  looks: readonly ProductLook[];
  initialIndex: number;
  currentProductSlug: string;
  onClose: () => void;
  returnTarget?: HTMLElement | null;
}

export function LookDialog({
  open,
  looks,
  initialIndex,
  currentProductSlug,
  onClose,
  returnTarget,
}: LookDialogProps) {
  const [lookIndex, setLookIndex] = React.useState(initialIndex);
  const [sizePickerSlug, setSizePickerSlug] = React.useState<string | null>(
    null
  );

  const dialogRef = React.useRef<HTMLDivElement>(null);
  const closeBtnRef = React.useRef<HTMLButtonElement>(null);
  const touchStartX = React.useRef<number | null>(null);
  const titleId = React.useId();

  React.useEffect(() => {
    if (open) {
      setLookIndex(initialIndex);
      setSizePickerSlug(null);
    }
  }, [open, initialIndex]);

  React.useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const prevFocus = document.activeElement as HTMLElement | null;

    const raf = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === "ArrowLeft" && looks.length > 1) {
        setLookIndex((prev) => (prev - 1 + looks.length) % looks.length);
        setSizePickerSlug(null);
        return;
      }

      if (e.key === "ArrowRight" && looks.length > 1) {
        setLookIndex((prev) => (prev + 1) % looks.length);
        setSizePickerSlug(null);
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      window.cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
      (returnTarget ?? prevFocus)?.focus?.({ preventScroll: true });
    };
  }, [open, looks.length, onClose, returnTarget]);

  if (!open || looks.length === 0) return null;

  const safeIdx = lookIndex < looks.length ? lookIndex : 0;
  const activeLook = looks[safeIdx];
  const lookProducts: ProductDetail[] = activeLook.productSlugs
    .map((slug) => getProductDetail(slug))
    .filter((item): item is ProductDetail => item !== null);

  const goPrev = () => {
    setLookIndex((prev) => (prev - 1 + looks.length) % looks.length);
    setSizePickerSlug(null);
  };

  const goNext = () => {
    setLookIndex((prev) => (prev + 1) % looks.length);
    setSizePickerSlug(null);
  };

  const handleAddOther = (item: ProductDetail, size: string) => {
    cartActions.addItem(
      {
        productId: item.slug,
        slug: item.slug,
        name: item.name,
        image: item.images[0]?.src ?? "",
        colour: item.colour.name,
        size,
        unitPrice: item.price,
      },
      1
    );
    setSizePickerSlug(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-cocoa-900/60 flex items-center justify-center p-0 lg:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative w-full h-full lg:h-auto lg:max-h-[90vh] lg:max-w-[860px] bg-cream-50 overflow-y-auto px-[20px] pt-[16px] pb-[20px]"
      >
        {/* Header */}
        <div className="relative min-h-[44px] flex items-center justify-center">
          <h2
            id={titleId}
            className="font-body font-semibold text-[13px] uppercase tracking-[0.1em] text-cocoa-900"
          >
            SHOP THE LOOK
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            aria-label="Close Shop the Look"
            onClick={onClose}
            className="absolute right-0 top-0 w-[44px] h-[44px] inline-flex items-center justify-center text-cocoa-900 hover:text-blush-700 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="mt-3 grid grid-cols-1 lg:grid-cols-2 gap-[20px] items-start">
          {/* Left: Look photo */}
          <div
            className="relative aspect-[4/5] overflow-hidden bg-sand-100"
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null || looks.length <= 1) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
              const diff = endX - touchStartX.current;
              touchStartX.current = null;
              if (Math.abs(diff) > 40) {
                if (diff < 0) goNext();
                else goPrev();
              }
            }}
          >
            <Image
              src={activeLook.image.src}
              alt={activeLook.image.alt}
              fill
              sizes="(min-width:1024px) 400px, 95vw"
              className="object-cover"
              style={cropStyle(
                activeLook.image.focus,
                activeLook.image.zoom
              )}
            />

            {looks.length > 1 ? (
              <>
                <span className="absolute top-3 left-3 bg-cream-50/90 text-cocoa-900 text-[11px] font-medium px-2.5 py-1 rounded-pill pointer-events-none">
                  Use arrows for more looks
                </span>

                <button
                  type="button"
                  aria-label="Previous look"
                  onClick={goPrev}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-paper text-cocoa-900 shadow flex items-center justify-center hover:bg-cream-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700"
                >
                  <ChevronLeft size={18} aria-hidden="true" />
                </button>

                <button
                  type="button"
                  aria-label="Next look"
                  onClick={goNext}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-paper text-cocoa-900 shadow flex items-center justify-center hover:bg-cream-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700"
                >
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              </>
            ) : null}
          </div>

          {/* Right: Products in this look */}
          <div>
            <p className="text-[13px] text-center text-cocoa-700 mb-4">
              {lookProducts.length}{" "}
              {lookProducts.length === 1 ? "product" : "products"} in this look
            </p>

            <div className="grid grid-cols-2 gap-[16px]">
              {lookProducts.map((item) => {
                const isCurrent = item.slug === currentProductSlug;
                const isPickerOpen = sizePickerSlug === item.slug;
                const itemSizes =
                  item.sizes && item.sizes.length > 0
                    ? item.sizes
                    : siteConfig.ageGroups
                        .slice(0, 4)
                        .map((label) => ({ label, soldOut: false }));

                return (
                  <div key={item.slug} className="min-w-0">
                    <div className="relative aspect-[4/5] overflow-hidden bg-sand-100">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={onClose}
                        className="block w-full h-full"
                      >
                        <Image
                          src={item.images[0]?.src ?? ""}
                          alt={item.name}
                          fill
                          sizes="200px"
                          className="object-cover"
                          style={cropStyle(
                            item.images[0]?.focus,
                            item.images[0]?.zoom
                          )}
                        />
                      </Link>

                      {isCurrent ? (
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-pill bg-cream-50 text-cocoa-900 text-[10.5px] font-semibold pointer-events-none">
                          This product
                        </span>
                      ) : isPickerOpen ? (
                        <div className="absolute inset-x-0 bottom-0 bg-cream-50/95 border-t border-sand-300 p-2">
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-cocoa-900">
                              Select size
                            </span>
                            <button
                              type="button"
                              aria-label="Close size picker"
                              onClick={() => setSizePickerSlug(null)}
                              className="text-cocoa-700 hover:text-cocoa-900 cursor-pointer"
                            >
                              <X size={14} aria-hidden="true" />
                            </button>
                          </div>
                          <div className="grid grid-cols-2 gap-1">
                            {itemSizes.map((s) => (
                              <button
                                key={s.label}
                                type="button"
                                disabled={Boolean(s.soldOut)}
                                onClick={() => handleAddOther(item, s.label)}
                                className={
                                  s.soldOut
                                    ? "py-1 px-1 text-[10px] border border-sand-300/70 text-cocoa-500/50 line-through cursor-not-allowed"
                                    : "py-1 px-1 text-[10px] border border-sand-300 bg-paper text-cocoa-900 hover:bg-cocoa-900 hover:text-cream-50 cursor-pointer"
                                }
                              >
                                {s.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setSizePickerSlug(item.slug)}
                          className="absolute inset-x-0 bottom-0 bg-cocoa-900/90 text-cream-50 text-[10.5px] font-semibold uppercase tracking-[0.14em] py-2 text-center hover:bg-cocoa-900 cursor-pointer"
                        >
                          ADD TO BAG
                        </button>
                      )}
                    </div>

                    <Link
                      href={`/products/${item.slug}`}
                      onClick={onClose}
                      className="block mt-2 text-[12px] font-medium text-cocoa-900 truncate hover:underline"
                    >
                      {item.name}
                    </Link>
                    <p className="text-[12px] text-cocoa-700 tabular-nums">
                      {formatINR(item.price)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
