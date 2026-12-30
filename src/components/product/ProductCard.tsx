"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, ChevronLeft, ChevronRight, Heart, Plus, Shirt, X } from "lucide-react";
import { collectionsPageContent } from "@/content/pages/collections";
import { cropStyle } from "@/lib/catalog/image-crop";
import type { ProductDetail } from "@/lib/catalog/product-detail";
import { COLOUR_SWATCHES } from "@/lib/catalog/taxonomy";
import { cartActions } from "@/lib/cart/cart-store";
import type { SampleProduct } from "@/lib/mock/sample-products";
import { formatINR, siteConfig } from "@/lib/site-config";
import { useFavourites } from "@/lib/storage/useFavourites";
import { showToast } from "@/lib/ui/toast-store";
import { cn } from "@/lib/utils";

const SHOW_SAMPLE_PRICE = process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS === "true";
const SWATCH_HEX_BY_NAME: Record<string, string> = Object.fromEntries(
  COLOUR_SWATCHES.map((s) => [s.name.toLowerCase(), s.hex]),
);

export interface ProductCardProps {
  product: ProductDetail | SampleProduct;
  className?: string;
  variant?: "default" | "rail-large";
}

function isSampleItem(p: ProductDetail | SampleProduct): p is SampleProduct {
  return "isSample" in p && p.isSample === true;
}

export function ProductCard({
  product,
  className,
  variant = "default",
}: ProductCardProps) {
  const isRailLarge = variant === "rail-large";
  const [pickerOpen, setPickerOpen] = React.useState(false);
  const [quickOpen, setQuickOpen] = React.useState(false);
  const [justAdded, setJustAdded] = React.useState(false);
  const [swipedPhoto, setSwipedPhoto] = React.useState<0 | 1>(0);
  const [railPhotoIdx, setRailPhotoIdx] = React.useState(0);
  const railScrollerRef = React.useRef<HTMLDivElement>(null);
  const articleRef = React.useRef<HTMLElement>(null);
  const plusBtnRef = React.useRef<HTMLButtonElement>(null);
  const firstChipRef = React.useRef<HTMLButtonElement>(null);
  const openedByBtnRef = React.useRef(false);
  const touchStartRef = React.useRef<{ x: number; y: number } | null>(null);
  const lastTouchRef = React.useRef<{ x: number; y: number } | null>(null);
  const longPressTimerRef = React.useRef<number | null>(null);
  const preventNextClickRef = React.useRef(false);
  const { isFavourite, toggleFavourite } = useFavourites();
  const saved = isFavourite(product.slug);
  const panelId = `quickadd-${product.slug}`;
  const touchHintId = `quickadd-hint-${product.slug}`;

  const isTouchOrPhone = () =>
    typeof window !== "undefined" &&
    (window.innerWidth < 1024 ||
      window.matchMedia("(pointer: coarse)").matches);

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
  const productColours = sample ? product.colours : [product.colour.name];
  const defaultColour = productColours[0] ?? "Cream";
  const [selectedColour, setSelectedColour] = React.useState(defaultColour);
  const isGiftCard = sample && product.type === "Gift card";
  const displayPrice = sample ? product.priceSample : product.price;

  const activePrimaryImage =
    (sample && product.colourImages?.[selectedColour]) || primaryImage;
  const hasSecondPhoto = Boolean(
    hoverImage?.src && hoverImage.src !== activePrimaryImage?.src,
  );
  const railPhotos = React.useMemo(() => {
    if (sample) {
      const list = [activePrimaryImage, hoverImage].filter(
        (x): x is NonNullable<typeof activePrimaryImage> => Boolean(x?.src),
      );
      return list.filter((img, idx) =>
        list.findIndex((o) => o.src === img.src) === idx,
      );
    }
    const imgs =
      product.gallery && product.gallery.length > 0
        ? product.gallery
        : product.images;
    return imgs.slice(0, 6);
  }, [sample, activePrimaryImage, hoverImage, product]);

  const scrollRailPhoto = (targetIdx: number) => {
    const el = railScrollerRef.current;
    if (!el || railPhotos.length === 0) return;
    const clamped = Math.max(0, Math.min(railPhotos.length - 1, targetIdx));
    const reduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    el.scrollTo({
      left: clamped * el.clientWidth,
      behavior: reduced ? "auto" : "smooth",
    });
    setRailPhotoIdx(clamped);
  };

  const soldOutSet = new Set(
    sample && product.soldOutSizes ? product.soldOutSizes : [],
  );

  const sizes = sample
    ? product.sizes.map((label) => ({ label, soldOut: soldOutSet.has(label) }))
    : product.sizes && product.sizes.length > 0
      ? product.sizes
      : siteConfig.ageGroups.slice(0, 4).map((label) => ({
          label,
          soldOut: false,
        }));

  const openQuickPanel = React.useCallback(
    (byButton: boolean) => {
      openedByBtnRef.current = byButton;
      setQuickOpen(true);
      window.dispatchEvent(
        new CustomEvent("cm-quickadd-open", { detail: product.slug }),
      );
    },
    [product.slug],
  );

  React.useEffect(() => {
    const onOtherOpen = (e: Event) => {
      const slug = (e as CustomEvent<string>).detail;
      if (slug !== product.slug) {
        setQuickOpen(false);
      }
    };
    window.addEventListener("cm-quickadd-open", onOtherOpen);
    return () => window.removeEventListener("cm-quickadd-open", onOtherOpen);
  }, [product.slug]);

  React.useEffect(() => {
    if (!quickOpen) return;
    if (openedByBtnRef.current) {
      openedByBtnRef.current = false;
      window.requestAnimationFrame(() => {
        firstChipRef.current?.focus();
      });
    }

    const onPointerDown = (e: PointerEvent) => {
      if (!articleRef.current?.contains(e.target as Node)) {
        setQuickOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setQuickOpen(false);
        plusBtnRef.current?.focus();
      }
    };
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0] && !entries[0].isIntersecting) {
          setQuickOpen(false);
        }
      },
      { threshold: 0.05 },
    );
    if (articleRef.current) io.observe(articleRef.current);

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      io.disconnect();
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [quickOpen]);

  const clearLongPressTimer = () => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const handleAddSize = (sizeLabel: string) => {
    cartActions.addItem(
      {
        productId: product.slug,
        slug: product.slug,
        name: product.name,
        image: activePrimaryImage?.src ?? "",
        colour: selectedColour,
        size: sizeLabel,
        unitPrice: displayPrice ?? 0,
      },
      1,
    );
    setPickerOpen(false);
    setQuickOpen(false);
    setJustAdded(true);
    showToast({
      message: collectionsPageContent.addedToBagLabel,
      actionLabel: collectionsPageContent.viewBagLabel,
      href: "/bag",
    });
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  const handleQuickAddClick = () => {
    if (isTouchOrPhone()) {
      if (quickOpen) {
        setQuickOpen(false);
        plusBtnRef.current?.focus();
      } else {
        openQuickPanel(true);
      }
      return;
    }
    const available = sizes.filter((s) => !s.soldOut);
    if (available.length === 1) {
      handleAddSize(available[0].label);
      return;
    }
    setPickerOpen(true);
  };

  return (
    <article ref={articleRef} className={cn("group relative min-w-0", className)}>
      <div
        className={cn(
          "relative w-full overflow-hidden rounded-[14px] bg-sand-100 select-none [-webkit-touch-callout:none]",
          isRailLarge ? "aspect-[3/4]" : "aspect-[4/5] touch-pan-y",
        )}
        onTouchStart={
          isRailLarge
            ? undefined
            : (e) => {
                const t = e.touches[0];
                if (!t) return;
                const pt = { x: t.clientX, y: t.clientY };
                touchStartRef.current = pt;
                lastTouchRef.current = pt;
                preventNextClickRef.current = false;
                clearLongPressTimer();
                if (!isGiftCard && sizes.length > 0) {
                  longPressTimerRef.current = window.setTimeout(() => {
                    longPressTimerRef.current = null;
                    preventNextClickRef.current = true;
                    openQuickPanel(false);
                    try {
                      navigator.vibrate?.(8);
                    } catch {
                      // Ignore if vibrate is unavailable
                    }
                  }, 450);
                }
              }
        }
        onTouchMove={
          isRailLarge
            ? undefined
            : (e) => {
                const start = touchStartRef.current;
                const t = e.touches[0];
                if (!start || !t) return;
                lastTouchRef.current = { x: t.clientX, y: t.clientY };
                const dx = t.clientX - start.x;
                const dy = t.clientY - start.y;
                if (Math.hypot(dx, dy) > 10) {
                  clearLongPressTimer();
                  preventNextClickRef.current = true;
                }
              }
        }
        onTouchEnd={
          isRailLarge
            ? undefined
            : (e) => {
                clearLongPressTimer();
                if (preventNextClickRef.current) {
                  window.setTimeout(() => {
                    preventNextClickRef.current = false;
                  }, 300);
                }
                const start = touchStartRef.current;
                const last = lastTouchRef.current;
                touchStartRef.current = null;
                lastTouchRef.current = null;
                if (!start || !hasSecondPhoto) return;
                const t = e.changedTouches[0];
                const endX = t ? t.clientX : last?.x;
                const endY = t ? t.clientY : last?.y;
                if (endX === undefined || endY === undefined) return;
                const dx = endX - start.x;
                const dy = endY - start.y;
                if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy)) {
                  preventNextClickRef.current = true;
                  setSwipedPhoto((cur) => (cur === 0 ? 1 : 0));
                  window.setTimeout(() => {
                    preventNextClickRef.current = false;
                  }, 300);
                }
              }
        }
        onTouchCancel={
          isRailLarge
            ? undefined
            : () => {
                clearLongPressTimer();
                touchStartRef.current = null;
                lastTouchRef.current = null;
              }
        }
      >
        {isRailLarge ? (
          <>
            <div
              ref={railScrollerRef}
              onScroll={() => {
                const el = railScrollerRef.current;
                if (!el || el.clientWidth === 0) return;
                const idx = Math.round(el.scrollLeft / el.clientWidth);
                if (idx >= 0 && idx < railPhotos.length && idx !== railPhotoIdx) {
                  setRailPhotoIdx(idx);
                }
              }}
              className="flex w-full h-full overflow-hidden lg:overflow-x-auto lg:overflow-y-hidden lg:snap-x lg:snap-mandatory lg:touch-pan-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {railPhotos.map((img, i) => (
                <Link
                  key={`${img.src}-${i}`}
                  href={href}
                  className={cn(
                    "relative flex-[0_0_100%] min-w-full h-full overflow-hidden lg:snap-start focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-[-2px]",
                    i === 0 ? "block" : "hidden lg:block",
                  )}
                >
                  <Image
                    src={img.src}
                    alt={img.alt || product.name}
                    fill
                    loading="lazy"
                    sizes="(min-width:1024px) 25vw, 50vw"
                    className="absolute inset-0 w-full h-full object-cover"
                    style={cropStyle(
                      img.focus,
                      "zoom" in img ? (img.zoom as number | undefined) : undefined,
                    )}
                  />
                </Link>
              ))}
            </div>

            {railPhotos.length > 1 ? (
              <>
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    scrollRailPhoto(
                      (railPhotoIdx - 1 + railPhotos.length) % railPhotos.length,
                    );
                  }}
                  className="hidden lg:inline-flex items-center justify-center absolute left-2 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-cream-50/90 text-cocoa-900 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                >
                  <ChevronLeft size={15} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    scrollRailPhoto((railPhotoIdx + 1) % railPhotos.length);
                  }}
                  className="hidden lg:inline-flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-cream-50/90 text-cocoa-900 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                >
                  <ChevronRight size={15} aria-hidden="true" />
                </button>
                <div
                  aria-hidden="true"
                  className="hidden lg:flex pointer-events-none absolute bottom-[10px] left-1/2 -translate-x-1/2 z-10 items-center gap-[4px]"
                >
                  {railPhotos.map((_, idx) => (
                    <span
                      key={idx}
                      className={cn(
                        "w-[4px] h-[4px] rounded-full shadow-[0_1px_2px_rgba(46,22,3,0.4)] transition-opacity",
                        railPhotoIdx === idx ? "bg-cream-50" : "bg-cream-50/50",
                      )}
                    />
                  ))}
                </div>
              </>
            ) : null}
          </>
        ) : (
        <Link
          href={href}
          aria-describedby={
            !isGiftCard && sizes.length > 0 ? touchHintId : undefined
          }
          onClickCapture={(e) => {
            if (preventNextClickRef.current) {
              e.preventDefault();
              e.stopPropagation();
              preventNextClickRef.current = false;
              return;
            }
            if (
              isTouchOrPhone() &&
              !quickOpen &&
              !isGiftCard &&
              sizes.length > 0
            ) {
              e.preventDefault();
              e.stopPropagation();
              openQuickPanel(false);
              try {
                navigator.vibrate?.(8);
              } catch {
                // Ignore if vibrate is unavailable
              }
            }
          }}
          className="block w-full h-full select-none [-webkit-touch-callout:none] focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-[-2px]"
        >
          {!isGiftCard && sizes.length > 0 ? (
            <span id={touchHintId} className="sr-only">
              {collectionsPageContent.quickAddTouchHint}
            </span>
          ) : null}
          {activePrimaryImage?.src ? (
            <Image
              src={activePrimaryImage.src}
              alt={activePrimaryImage.alt || product.name}
              fill
              loading="lazy"
              sizes="(min-width:1024px) 260px, 45vw"
              className={cn(
                "object-cover transition-opacity duration-300 motion-reduce:transition-none",
                swipedPhoto === 1
                  ? "opacity-0"
                  : "lg:group-hover:opacity-0 lg:motion-reduce:group-hover:opacity-100",
              )}
              style={cropStyle(
                activePrimaryImage.focus,
                "zoom" in activePrimaryImage
                  ? (activePrimaryImage.zoom as number | undefined)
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
              className={cn(
                "object-cover transition-opacity duration-300 motion-reduce:transition-none",
                swipedPhoto === 1
                  ? "opacity-100"
                  : "opacity-0 lg:group-hover:opacity-100 lg:motion-reduce:group-hover:opacity-0",
              )}
              style={cropStyle(
                hoverImage.focus,
                "zoom" in hoverImage
                  ? (hoverImage.zoom as number | undefined)
                  : undefined,
              )}
            />
          ) : null}
        </Link>
        )}

        {/* Touch-only 2-dot photo indicator */}
        {!isRailLarge && hasSecondPhoto ? (
          <div
            aria-hidden="true"
            className="hidden [@media(pointer:coarse)]:flex pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 z-10 items-center gap-[6px]"
          >
            {[0, 1].map((idx) => (
              <span
                key={idx}
                className={cn(
                  "w-[6px] h-[6px] rounded-full shadow-[0_1px_3px_rgba(46,22,3,0.35)] transition-opacity",
                  swipedPhoto === idx ? "bg-cream-50" : "bg-cream-50/50",
                )}
              />
            ))}
          </div>
        ) : null}

        {/* Heart */}
        <button
          type="button"
          aria-label={
            saved
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          aria-pressed={saved}
          onClick={() => toggleFavourite(product.slug)}
          className={cn(
            "absolute top-2.5 z-10 w-[28px] h-[28px] rounded-full bg-cream-50/80 flex items-center justify-center text-blush-700 hover:bg-cream-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700",
            isRailLarge
              ? "right-2.5 after:content-[''] after:absolute after:-inset-[8px]"
              : "left-2.5",
          )}
        >
          <Heart
            size={14}
            className={cn(
              saved ? "fill-blush-700 text-blush-700" : "text-blush-700",
            )}
            aria-hidden="true"
          />
        </button>

        {/* Badge */}
        {badgeText ? (
          <span
            className={cn(
              "absolute top-2.5 z-10 pointer-events-none rounded-full text-cream-50 text-[9.5px] font-bold tracking-[0.08em] uppercase px-[8px] py-[4px] leading-none",
              isRailLarge ? "left-2.5" : "right-2.5",
              badgeTone,
            )}
          >
            {badgeText}
          </span>
        ) : null}

        {/* Slide-up size picker (desktop hover/focus-within OR quickOpen on any screen) */}
        {!isGiftCard && sizes.length > 0 ? (
          <div
            id={panelId}
            onTouchStart={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
            onTouchEnd={(e) => e.stopPropagation()}
            className={cn(
              "absolute inset-x-2.5 bottom-2.5 z-20 max-h-[75%] overflow-y-auto rounded-[14px] bg-cream-50/95 backdrop-blur-[4px] p-[10px] shadow-sm transition-all duration-200 motion-reduce:transition-none",
              quickOpen
                ? "opacity-100 translate-y-0 pointer-events-auto"
                : "opacity-0 translate-y-2 pointer-events-none lg:group-hover:opacity-100 lg:group-hover:translate-y-0 lg:group-hover:pointer-events-auto lg:group-focus-within:opacity-100 lg:group-focus-within:translate-y-0 lg:group-focus-within:pointer-events-auto",
            )}
          >
            <p className="font-body font-bold text-[10px] tracking-[0.1em] uppercase text-cocoa-500">
              {collectionsPageContent.quickAddPickSizeLabel}
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {sizes.map((s) => {
                const chipLabel =
                  sizes.length === 1 && /free|one size/i.test(s.label)
                    ? collectionsPageContent.oneSizeLabel
                    : s.label;
                const firstAvailable = sizes.find((x) => !x.soldOut)?.label;
                return (
                  <button
                    key={s.label}
                    ref={s.label === firstAvailable ? firstChipRef : undefined}
                    type="button"
                    disabled={Boolean(s.soldOut)}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleAddSize(s.label);
                    }}
                    className={cn(
                      "min-h-[36px] lg:min-h-[28px] px-3 lg:px-2.5 rounded-full border font-body font-semibold text-[12px] lg:text-[11px] transition-colors",
                      s.soldOut
                        ? "line-through text-cocoa-500/50 border-sand-300/70 cursor-not-allowed"
                        : "border-sand-300 bg-cream-50 text-cocoa-900 hover:bg-cocoa-900 hover:text-cream-50 hover:border-cocoa-900 cursor-pointer",
                    )}
                  >
                    {chipLabel}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>

      {/* Info + Quick-add "+" */}
      <div className="mt-[8px] p-[2px] -mx-[2px] -mb-[2px] flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <Link
            href={href}
            className="block hover:no-underline focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2 rounded-[4px]"
          >
            <h3
              className={cn(
                "text-cocoa-900 truncate group-hover:underline",
                isRailLarge
                  ? "font-body font-medium text-[12px] tracking-normal normal-case"
                  : "font-body font-bold text-[11px] tracking-[0.1em] uppercase",
              )}
            >
              {product.name}
            </h3>
            {shortLine && !isRailLarge ? (
              <p className="mt-0.5 font-body text-[12px] text-cocoa-500 truncate">
                {shortLine}
              </p>
            ) : null}
            <p
              className={cn(
                "font-body text-cocoa-900 tabular-nums",
                isRailLarge
                  ? "mt-0.5 font-normal text-[12px]"
                  : "mt-1 font-bold text-[13.5px]",
              )}
            >
              {isGiftCard || displayPrice === undefined
                ? collectionsPageContent.chooseAmountLabel
                : !sample || SHOW_SAMPLE_PRICE
                  ? formatINR(displayPrice)
                  : null}
            </p>
          </Link>

          {productColours.length > 0 ? (
            <div
              className={cn(
                "mt-[3px] p-[3px] -mx-[3px] -mb-[3px] flex items-center gap-1.5",
                isRailLarge
                  ? "[@media(pointer:coarse)]:gap-[16px]"
                  : "[@media(pointer:coarse)]:gap-[12px]",
              )}
            >
              {productColours.slice(0, 4).map((colour) => {
                const hex =
                  SWATCH_HEX_BY_NAME[colour.toLowerCase()] ?? "#E3CFB6";
                const isSelected = selectedColour === colour;
                return (
                  <button
                    key={colour}
                    type="button"
                    aria-label={colour}
                    aria-pressed={isSelected}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedColour(colour);
                    }}
                    className={cn(
                      "relative rounded-full border border-cocoa-900/20 cursor-pointer transition-transform focus-visible:outline-2 focus-visible:outline-blush-700 after:content-[''] after:absolute after:left-1/2 after:top-1/2 after:-translate-x-1/2 after:-translate-y-1/2 after:h-[44px]",
                      isRailLarge
                        ? "w-[10px] h-[10px] after:w-[16px] [@media(pointer:coarse)]:after:w-[26px]"
                        : "w-4 h-4 after:w-[22px] [@media(pointer:coarse)]:after:w-[28px]",
                      isSelected &&
                        "ring-[1.5px] ring-cocoa-900 ring-offset-1 ring-offset-cream-50",
                    )}
                    style={{ backgroundColor: hex }}
                  />
                );
              })}
              {productColours.length > 4 ? (
                <span className="font-body font-semibold text-[11px] text-cocoa-500">
                  +{productColours.length - 4}
                </span>
              ) : null}
            </div>
          ) : null}
        </div>

        {!isGiftCard ? (
          <button
            ref={plusBtnRef}
            type="button"
            onClick={handleQuickAddClick}
            aria-controls={panelId}
            aria-expanded={quickOpen}
            aria-label={
              quickOpen
                ? "Close quick add"
                : `${collectionsPageContent.quickAddLabel} ${product.name}`
            }
            className={cn(
              "relative shrink-0 w-[28px] h-[28px] rounded-full border flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700",
              isRailLarge &&
                "after:content-[''] after:absolute after:-inset-[8px]",
              justAdded
                ? "bg-sage-700 border-sage-700 text-cream-50"
                : quickOpen
                  ? "bg-cocoa-900 border-cocoa-900 text-cream-50"
                  : "border-sand-300 bg-cream-50 text-cocoa-900 hover:bg-cocoa-900 hover:text-cream-50 hover:border-cocoa-900",
            )}
          >
            {justAdded ? (
              <Check size={14} aria-hidden="true" />
            ) : quickOpen ? (
              <X size={14} aria-hidden="true" />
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
