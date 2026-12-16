"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Heart,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  Ruler,
  Share2,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { PinDeliveryCheck } from "@/components/bag/PinDeliveryCheck";
import { LookDialog } from "@/components/product/LookDialog";
import { GalleryViewer } from "@/components/product/GalleryViewer";
import { MishriCrystalIcon } from "@/components/story/DashedEmblem";
import {
  cleanSampleNameV2,
  cleanSampleTextV2,
  cropStyleV2,
  sharpSizesV2,
} from "@/lib/catalog/image-crop-v2";
import {
  AGE_GROUP_LABELS,
  GENDER_LABELS,
  type ProductDetail,
  type ProductSizeOption,
} from "@/lib/catalog/product-detail";
import { cartActions } from "@/lib/cart/cart-store";
import { formatINR, siteConfig } from "@/lib/site-config";
import { productPageContent } from "@/content/product-page";
import { useFavourites } from "@/lib/storage/useFavourites";
import { showToast } from "@/lib/ui/toast-store";
import { cn } from "@/lib/utils";

const HEADER_OFFSET = 88;

function fillTokens(
  template: string,
  values: Record<string, string | number>
): string {
  return Object.entries(values).reduce(
    (acc, [k, v]) => acc.replaceAll(`{${k}}`, String(v)),
    template
  );
}

export function BuySectionV2({ product }: { product: ProductDetail }) {
  const displayName = cleanSampleNameV2(product.name);
  const gallery = React.useMemo(
    () =>
      (product.gallery && product.gallery.length > 0
        ? product.gallery
        : product.images
      ).slice(0, 8),
    [product.gallery, product.images]
  );

  const sizes = React.useMemo<ProductSizeOption[]>(
    () =>
      product.sizes && product.sizes.length > 0
        ? product.sizes
        : siteConfig.ageGroups.slice(0, 4).map((label) => ({ label })),
    [product.sizes]
  );

  const [selectedSize, setSelectedSize] = React.useState<string | null>(null);
  const [sizeError, setSizeError] = React.useState(false);
  const [shaking, setShaking] = React.useState(false);
  const [addedFeedback, setAddedFeedback] = React.useState(false);
  const [openAccordion, setOpenAccordion] = React.useState<string | null>(null);
  const [carouselIdx, setCarouselIdx] = React.useState(0);
  const [stickyTop, setStickyTop] = React.useState<number>(HEADER_OFFSET);
  const [showMiniBar, setShowMiniBar] = React.useState(false);
  const [lookDialogState, setLookDialogState] = React.useState<{
    open: boolean;
    index: number;
    target: HTMLElement | null;
  }>({ open: false, index: 0, target: null });
  const [viewerState, setViewerState] = React.useState<{
    open: boolean;
    index: number;
    target: HTMLElement | null;
  }>({ open: false, index: 0, target: null });

  const panelRef = React.useRef<HTMLDivElement>(null);
  const carouselRef = React.useRef<HTMLDivElement>(null);
  const mainAddBtnRef = React.useRef<HTMLButtonElement>(null);
  const sectionEndRef = React.useRef<HTMLDivElement>(null);

  const { isFavourite, toggleFavourite } = useFavourites();
  const saved = isFavourite(product.slug);

  // Desktop sticky top calculation (Nicobar rule)
  React.useEffect(() => {
    const el = panelRef.current;
    if (!el) return;

    const updateTop = () => {
      const panelHeight = el.offsetHeight;
      const nextTop = Math.min(
        HEADER_OFFSET,
        window.innerHeight - panelHeight - 24
      );
      setStickyTop(nextTop);
    };

    updateTop();
    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(updateTop)
        : null;
    ro?.observe(el);
    window.addEventListener("resize", updateTop);

    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", updateTop);
    };
  }, [openAccordion, sizeError]);

  // Mobile sticky mini bar visibility
  React.useEffect(() => {
    const btn = mainAddBtnRef.current;
    const end = sectionEndRef.current;
    if (!btn || typeof IntersectionObserver === "undefined") return;

    let btnPassed = false;
    let footerNear = false;

    const sync = () => setShowMiniBar(btnPassed && !footerNear);

    const btnObserver = new IntersectionObserver(
      ([entry]) => {
        btnPassed =
          !entry.isIntersecting && entry.boundingClientRect.top < 0;
        sync();
      },
      { threshold: 0 }
    );
    btnObserver.observe(btn);

    let endObserver: IntersectionObserver | null = null;
    if (end) {
      endObserver = new IntersectionObserver(
        ([entry]) => {
          footerNear =
            entry.isIntersecting ||
            entry.boundingClientRect.top < window.innerHeight;
          sync();
        },
        { threshold: 0 }
      );
      endObserver.observe(end);
    }

    return () => {
      btnObserver.disconnect();
      endObserver?.disconnect();
    };
  }, []);

  React.useEffect(() => {
    if (showMiniBar) {
      document.body.dataset.productMiniBar = "true";
    } else {
      delete document.body.dataset.productMiniBar;
    }
    return () => {
      delete document.body.dataset.productMiniBar;
    };
  }, [showMiniBar]);

  const skipGender =
    product.gender === "unisex" &&
    (product.ageGroup === "newborn" || product.ageGroup === "infant");
  const categorySlug = product.category.toLowerCase().replace(/\s+/g, "-");

  const crumbs = [
    { label: "Home", href: "/" },
    {
      label: AGE_GROUP_LABELS[product.ageGroup],
      href: `/shop?age=${product.ageGroup}`,
    },
    ...(skipGender
      ? []
      : [
          {
            label: GENDER_LABELS[product.gender],
            href: `/shop?age=${product.ageGroup}&gender=${product.gender}`,
          },
        ]),
    {
      label: product.category,
      href: skipGender
        ? `/shop?age=${product.ageGroup}&category=${categorySlug}`
        : `/shop?age=${product.ageGroup}&gender=${product.gender}&category=${categorySlug}`,
    },
  ];

  const handleShare = async () => {
    const url = window.location.href;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: displayName, url });
        return;
      } catch {
        // User cancelled or share failed; fall back to clipboard
      }
    }
    try {
      await navigator.clipboard?.writeText(url);
      showToast({ message: "Link copied" });
    } catch {
      showToast({ message: "Link copied" });
    }
  };

  const handleAddToBag = () => {
    if (!selectedSize) {
      setSizeError(true);
      setShaking(false);
      window.requestAnimationFrame(() => setShaking(true));
      window.setTimeout(() => setShaking(false), 360);
      return;
    }

    setSizeError(false);
    cartActions.addItem(
      {
        productId: product.slug,
        slug: product.slug,
        name: displayName,
        image: gallery[0]?.src ?? product.images[0]?.src ?? "",
        colour: product.colour.name,
        size: selectedSize,
        unitPrice: product.price,
      },
      1
    );
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1500);
  };

  const handleCarouselScroll = () => {
    const el = carouselRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== carouselIdx && idx >= 0 && idx < gallery.length) {
      setCarouselIdx(idx);
    }
  };

  const scrollToSlide = (idx: number) => {
    const el = carouselRef.current;
    if (!el) return;
    el.scrollTo({
      left: idx * el.clientWidth,
      behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
    setCarouselIdx(idx);
  };

  const accordionItems = [
    ...(product.description
      ? [
          {
            id: "description",
            title: "Description",
            content: (
              <p className="text-[14px] leading-[1.7] text-cocoa-700">
                {cleanSampleTextV2(product.description)}
              </p>
            ),
          },
        ]
      : []),
    {
      id: "fabric-care",
      title: "Fabric & care",
      content: (
        <div className="space-y-2 text-[14px] leading-[1.7] text-cocoa-700">
          <p className="font-medium text-cocoa-900">Fabric: {product.fabric}</p>
          {product.care && product.care.length > 0 ? (
            <ul className="list-disc pl-5 space-y-1">
              {product.care.map((line) => (
                <li key={line}>{cleanSampleTextV2(line)}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ),
    },
    {
      id: "shipping",
      title: productPageContent.accordions.shipping.title,
      content: (
        <div className="space-y-2 text-[14px] leading-[1.7] text-cocoa-700">
          <p>
            {siteConfig.shipping.prepaidFree
              ? productPageContent.accordions.shipping.prepaidFreeText
              : productPageContent.accordions.shipping.prepaidStandardText}{" "}
            {fillTokens(productPageContent.accordions.shipping.codTemplate, {
              codFee: formatINR(siteConfig.shipping.codFee),
              codLimit: formatINR(siteConfig.shipping.codMaxOrderValue),
            })}
          </p>
          <p>{productPageContent.accordions.shipping.paymentLine}</p>
          <p>
            <Link
              href={productPageContent.accordions.shipping.linkHref}
              className="font-semibold text-cocoa-900 underline underline-offset-4 hover:text-blush-700"
            >
              {productPageContent.accordions.shipping.linkLabel}
            </Link>
          </p>
        </div>
      ),
    },
    {
      id: "returns",
      title: productPageContent.accordions.returns.title,
      content: (
        <div className="space-y-2 text-[14px] leading-[1.7] text-cocoa-700">
          <p>
            {fillTokens(productPageContent.accordions.returns.line1Template, {
              windowDays: siteConfig.returns.windowDays,
            })}
          </p>
          <p>{productPageContent.accordions.returns.line2}</p>
          <p>
            <Link
              href={productPageContent.accordions.returns.linkHref}
              className="font-semibold text-cocoa-900 underline underline-offset-4 hover:text-blush-700"
            >
              {productPageContent.accordions.returns.linkLabel}
            </Link>
          </p>
        </div>
      ),
    },
    {
      id: "personalise",
      title: productPageContent.accordions.personalise.title,
      content: (
        <div className="space-y-2 text-[14px] leading-[1.7] text-cocoa-700">
          <p>{productPageContent.accordions.personalise.body}</p>
          <div className="flex flex-wrap gap-4 pt-1">
            <Link
              href={productPageContent.accordions.personalise.customLinkHref}
              className="font-semibold text-cocoa-900 underline underline-offset-4 hover:text-blush-700"
            >
              {productPageContent.accordions.personalise.customLinkLabel}
            </Link>
            <a
              href={`https://wa.me/${siteConfig.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-cocoa-900 underline underline-offset-4 hover:text-blush-700"
            >
              {productPageContent.accordions.personalise.whatsappLinkLabel}
            </a>
          </div>
        </div>
      ),
    },
  ];

  const primaryImage = gallery[0] ?? product.images[0];

  return (
    <>
      <section
        aria-label="Purchase options and gallery"
        className="w-full bg-cream-50"
      >
        <div className="max-w-[1320px] mx-auto px-6 lg:px-10 pt-[20px]">
          {/* a) Breadcrumb */}
          <nav aria-label="Product breadcrumb" className="mb-4">
            <ol className="flex flex-wrap items-center gap-1.5 font-body text-[11.5px] text-cocoa-700">
              {crumbs.map((crumb, idx) => (
                <React.Fragment key={crumb.href}>
                  {idx > 0 ? (
                    <li aria-hidden="true" className="select-none">
                      /
                    </li>
                  ) : null}
                  <li>
                    <Link
                      href={crumb.href}
                      className="text-cocoa-700 hover:text-cocoa-900 hover:underline"
                    >
                      {crumb.label}
                    </Link>
                  </li>
                </React.Fragment>
              ))}
            </ol>
          </nav>

          {/* b) Desktop 2-col container layout / Phone carousel + panel */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] lg:gap-[56px] items-start">
            {/* LEFT: Desktop 2-col gallery */}
            <div className="hidden lg:grid grid-cols-2 gap-[6px]">
              {gallery.map((img, idx) => (
                <div
                  key={`${img.src}-${idx}`}
                  className="relative w-full aspect-[4/5] overflow-hidden bg-sand-100"
                >
                  <button
                    type="button"
                    aria-label={`View larger photo ${idx + 1} of ${gallery.length}`}
                    onClick={(e) =>
                      setViewerState({
                        open: true,
                        index: idx,
                        target: e.currentTarget,
                      })
                    }
                    className="relative block w-full h-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-[-2px]"
                  >
                    <Image
                      src={img.src}
                      alt={img.alt}
                      fill
                      loading={idx < 2 ? "eager" : "lazy"}
                      sizes={sharpSizesV2(480, img.zoom)}
                      className="object-cover"
                      style={cropStyleV2(img.focus, img.zoom)}
                    />
                  </button>

                  {idx === 0 && product.looks && product.looks.length > 0 ? (
                    <button
                      type="button"
                      aria-haspopup="dialog"
                      onClick={(e) =>
                        setLookDialogState({
                          open: true,
                          index: 0,
                          target: e.currentTarget,
                        })
                      }
                      className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-cream-50 text-cocoa-900 px-3 py-1.5 text-[12px] font-semibold underline underline-offset-2 shadow-sm hover:bg-sand-100 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700"
                    >
                      <ShoppingBag size={12} aria-hidden="true" />
                      <span>SHOP THE LOOK</span>
                    </button>
                  ) : null}
                </div>
              ))}
            </div>

            {/* LEFT: Phone/tablet swipe carousel */}
            <div className="lg:hidden -mx-6">
              <div className="relative w-full">
                <div
                  ref={carouselRef}
                  onScroll={handleCarouselScroll}
                  className="flex overflow-x-auto snap-x snap-mandatory w-full"
                >
                  {gallery.map((img, idx) => (
                    <div
                      key={`${img.src}-m-${idx}`}
                      className="relative shrink-0 w-full aspect-[4/5] overflow-hidden bg-sand-100 snap-start"
                    >
                      <button
                        type="button"
                        aria-label={`View larger photo ${idx + 1} of ${gallery.length}`}
                        onClick={(e) =>
                          setViewerState({
                            open: true,
                            index: idx,
                            target: e.currentTarget,
                          })
                        }
                        className="relative block w-full h-full cursor-zoom-in"
                      >
                        <Image
                          src={img.src}
                          alt={img.alt}
                          fill
                          loading={idx === 0 ? "eager" : "lazy"}
                          sizes={sharpSizesV2(390, img.zoom)}
                          className="object-cover"
                          style={cropStyleV2(img.focus, img.zoom)}
                        />
                      </button>

                      {idx === 0 && product.looks && product.looks.length > 0 ? (
                        <button
                          type="button"
                          aria-haspopup="dialog"
                          onClick={(e) =>
                            setLookDialogState({
                              open: true,
                              index: 0,
                              target: e.currentTarget,
                            })
                          }
                          className="absolute bottom-3 left-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-cream-50 text-cocoa-900 px-3 py-1.5 text-[12px] font-semibold underline underline-offset-2 shadow-sm cursor-pointer"
                        >
                          <ShoppingBag size={12} aria-hidden="true" />
                          <span>SHOP THE LOOK</span>
                        </button>
                      ) : null}
                    </div>
                  ))}
                </div>

                {gallery.length > 1 ? (
                  <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-pill bg-cocoa-900/75 text-cream-50 text-[12px] font-medium tabular-nums pointer-events-none">
                    {carouselIdx + 1} / {gallery.length}
                  </span>
                ) : null}
              </div>

              {gallery.length > 1 ? (
                <div
                  className="flex items-center justify-center gap-1.5 py-2.5"
                  aria-label="Gallery slides"
                >
                  {gallery.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      aria-label={`View photo ${idx + 1} of ${gallery.length}`}
                      aria-current={idx === carouselIdx ? "true" : undefined}
                      onClick={() => scrollToSlide(idx)}
                      className={cn(
                        "h-1.5 rounded-pill transition-all cursor-pointer",
                        idx === carouselIdx
                          ? "w-4 bg-cocoa-900"
                          : "w-1.5 bg-sand-300"
                      )}
                    />
                  ))}
                </div>
              ) : null}
            </div>

            {/* RIGHT: Sticky Buy Panel */}
            <div
              ref={panelRef}
              className="py-5 lg:py-0 lg:sticky"
              style={{ top: `${stickyTop}px` }}
            >
              {/* Title as page h1 */}
              <h1 className="font-heading font-normal text-[26px] lg:text-[30px] leading-[1.2] text-cocoa-900">
                {displayName}
              </h1>

              {/* Price row + share */}
              <div className="mt-2.5 flex items-center justify-between gap-3">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="font-body font-medium text-[20px] text-cocoa-900 tabular-nums">
                    MRP {formatINR(product.price)}
                  </span>
                  <span className="font-body text-[13px] text-cocoa-700">
                    Inclusive of all taxes
                  </span>
                </div>

                <button
                  type="button"
                  aria-label="Share this product"
                  onClick={() => void handleShare()}
                  className="min-w-[44px] min-h-[44px] -mr-2 inline-flex items-center justify-center text-cocoa-700 hover:text-cocoa-900 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                >
                  <Share2 size={18} aria-hidden="true" />
                </button>
              </div>

              {/* Short description */}
              <p className="font-body text-[14.5px] leading-[1.6] text-cocoa-700 mt-2.5">
                {cleanSampleTextV2(product.shortDescription)}
              </p>

              {/* Fabric, Age & Colour rows */}
              <div className="mt-4 space-y-1 text-[14px]">
                <p>
                  <span className="font-medium text-cocoa-900">Fabric: </span>
                  <span className="text-cocoa-700">{product.fabric}</span>
                </p>
                <p>
                  <span className="font-medium text-cocoa-900">Age: </span>
                  <span className="text-cocoa-700">
                    {product.ageLabel} &middot; {AGE_GROUP_LABELS[product.ageGroup]}
                  </span>
                </p>
                <p>
                  <span className="font-medium text-cocoa-900">Colour: </span>
                  <span className="text-cocoa-700">{product.colour.name}</span>
                </p>
              </div>

              {/* Colour swatches */}
              <div className="mt-3 flex flex-wrap gap-2">
                {primaryImage ? (
                  <div
                    className="relative w-[62px] h-[80px] overflow-hidden border-[1.5px] border-cocoa-900 bg-sand-100"
                    title={product.colour.name}
                  >
                    <Image
                      src={primaryImage.src}
                      alt={product.colour.name}
                      fill
                      sizes={sharpSizesV2(62, primaryImage.zoom)}
                      className="object-cover"
                      style={cropStyleV2(primaryImage.focus, primaryImage.zoom)}
                    />
                  </div>
                ) : null}

                {(product.colourSiblings ?? []).map((sib) => (
                  <Link
                    key={sib.slug}
                    href={`/products-v2/${sib.slug}`}
                    title={sib.name}
                    className="relative w-[62px] h-[80px] overflow-hidden border border-sand-300 hover:border-cocoa-900 bg-sand-100"
                  >
                    <Image
                      src={sib.image}
                      alt={sib.name}
                      fill
                      sizes="124px"
                      className="object-cover"
                    />
                  </Link>
                ))}
              </div>

              {/* Size row + buttons */}
              <div className="mt-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[14px]">
                    <span className="font-medium text-cocoa-900">Size: </span>
                    <span className="text-cocoa-700">
                      {selectedSize ?? "select age"}
                    </span>
                  </p>

                  <Link
                    href="/size-guide"
                    className="inline-flex items-center gap-1.5 text-[12px] font-semibold tracking-[0.12em] uppercase text-cocoa-900 hover:text-blush-700 hover:underline"
                  >
                    <Ruler size={14} aria-hidden="true" />
                    <span>SIZE GUIDE</span>
                  </Link>
                </div>

                <div className="grid grid-cols-4 gap-[8px] mt-2.5">
                  {sizes.map((s) => {
                    const isSelected = selectedSize === s.label;
                    return (
                      <button
                        key={s.label}
                        type="button"
                        disabled={Boolean(s.soldOut)}
                        aria-disabled={s.soldOut ? "true" : undefined}
                        aria-pressed={isSelected}
                        onClick={() => {
                          if (s.soldOut) return;
                          setSelectedSize(s.label);
                          setSizeError(false);
                        }}
                        className={cn(
                          "h-[42px] px-1.5 text-[12px] font-medium border transition-colors text-center",
                          s.soldOut
                            ? "line-through text-cocoa-500/50 border-sand-300/70 bg-paper cursor-not-allowed"
                            : isSelected
                              ? "bg-cocoa-900 border-cocoa-900 text-cream-50 cursor-pointer"
                              : "bg-paper border-sand-300 text-cocoa-900 hover:border-cocoa-900 cursor-pointer"
                        )}
                      >
                        {s.label}
                      </button>
                    );
                  })}
                </div>

                {sizeError ? (
                  <p
                    role="alert"
                    className="mt-2 text-[13px] font-medium text-blush-700"
                  >
                    Please choose a size
                  </p>
                ) : null}
              </div>

              {/* Actions */}
              <div className="mt-4 grid grid-cols-[44px_1fr] gap-2.5">
                <button
                  type="button"
                  aria-label={
                    saved ? "Remove from wishlist" : "Save to wishlist"
                  }
                  aria-pressed={saved}
                  onClick={() => toggleFavourite(product.slug)}
                  className="w-[44px] h-[44px] border border-sand-300 bg-paper flex items-center justify-center hover:border-cocoa-900 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                >
                  <Heart
                    size={18}
                    className={cn(
                      saved ? "fill-blush-700 text-blush-700" : "text-cocoa-900"
                    )}
                    aria-hidden="true"
                  />
                </button>

                <button
                  ref={mainAddBtnRef}
                  type="button"
                  onClick={handleAddToBag}
                  className={cn(
                    "h-[44px] bg-cocoa-900 text-cream-50 font-body font-semibold text-[12px] uppercase tracking-[0.2em] hover:bg-cocoa-700 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2",
                    shaking && "animate-soft-shake"
                  )}
                >
                  {addedFeedback ? "ADDED \u2713" : "ADD TO BAG"}
                </button>
              </div>

              {/* Why you'll love it */}
              {product.loveIt && product.loveIt.length > 0 ? (
                <div className="mt-5">
                  <div className="flex items-center gap-2">
                    <MishriCrystalIcon size={16} />
                    <p className="text-[14px] font-semibold text-cocoa-900">
                      Why you&apos;ll love it
                    </p>
                  </div>
                  <ul className="mt-2 list-disc pl-5 space-y-1 text-[13.5px] leading-[1.65] text-cocoa-700">
                    {product.loveIt.map((bullet) => (
                      <li key={bullet}>{cleanSampleTextV2(bullet)}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {/* Delivery date + PinDeliveryCheck + info box */}
              <div className="mt-6">
                <p className="text-[14px] font-semibold text-cocoa-900 mb-2">
                  Delivery date
                </p>
                <PinDeliveryCheck variant="inline" />

                <div className="mt-3 p-3.5 bg-sand-100 flex items-start gap-3">
                  <Truck
                    size={18}
                    className="text-cocoa-900 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="text-[13px] leading-[1.55] text-cocoa-700 space-y-0.5">
                    <p className="text-cocoa-900 font-medium">
                      {siteConfig.shipping.prepaidFree
                        ? productPageContent.deliveryBox.prepaidFreeText
                        : productPageContent.deliveryBox.prepaidStandardText}
                    </p>
                    <p className="italic">
                      {fillTokens(productPageContent.deliveryBox.codTemplate, {
                        codLimit: formatINR(
                          siteConfig.shipping.codMaxOrderValue
                        ),
                        codFee: formatINR(siteConfig.shipping.codFee),
                      })}
                    </p>
                  </div>
                </div>
              </div>

              {/* Accordion */}
              <div className="mt-6 border-t border-sand-300">
                {accordionItems.map((item) => {
                  const isOpen = openAccordion === item.id;
                  return (
                    <div key={item.id} className="border-b border-sand-300">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() =>
                          setOpenAccordion(isOpen ? null : item.id)
                        }
                        className="w-full py-[17px] flex items-center justify-between gap-4 text-left font-body font-semibold text-[12.5px] uppercase tracking-[0.14em] text-cocoa-900 hover:text-blush-700 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                      >
                        <span>{item.title}</span>
                        {isOpen ? (
                          <Minus size={16} aria-hidden="true" />
                        ) : (
                          <Plus size={16} aria-hidden="true" />
                        )}
                      </button>
                      {isOpen ? <div className="pb-4">{item.content}</div> : null}
                    </div>
                  );
                })}
              </div>

              {/* SHOP THE LOOK */}
              {product.looks && product.looks.length > 0 ? (
                <div className="mt-[40px]">
                  <h3 className="font-body font-semibold text-[16px] uppercase tracking-[0.04em] text-cocoa-900 mb-3">
                    SHOP THE LOOK
                  </h3>
                  <div className="grid grid-cols-2 gap-[10px]">
                    {product.looks.map((look, idx) => (
                      <button
                        key={look.id}
                        type="button"
                        aria-haspopup="dialog"
                        onClick={(e) =>
                          setLookDialogState({
                            open: true,
                            index: idx,
                            target: e.currentTarget,
                          })
                        }
                        className="group block text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                      >
                        <div className="relative w-full aspect-[4/5] overflow-hidden bg-sand-100">
                          <Image
                            src={look.image.src}
                            alt={look.image.alt}
                            fill
                            loading="lazy"
                            sizes={sharpSizesV2(200, look.image.zoom)}
                            className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                            style={cropStyleV2(look.image.focus, look.image.zoom)}
                          />
                        </div>
                        <p className="mt-2 font-body text-[12.5px] text-cocoa-900 group-hover:underline">
                          {cleanSampleTextV2(look.title)}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Need-help card */}
              <div
                className="mt-[40px] p-[20px]"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(134deg, rgba(212,145,127,.55) 0 25px, #FFFFFF 25px 39px)",
                }}
              >
                <div className="bg-[#FFFDF9] py-[22px] px-[24px]">
                  <div className="flex items-end justify-between gap-3">
                    <p className="font-body font-light text-[16.5px] leading-[1.3] text-cocoa-900">
                      {productPageContent.helpCard.headingLines[0]}
                      <br />
                      {productPageContent.helpCard.headingLines[1]}
                      <br />
                      {productPageContent.helpCard.headingLines[2]}
                    </p>
                    <a
                      href={siteConfig.phoneHref}
                      className="shrink-0 inline-flex items-center gap-1.5 font-body font-normal text-[14px] tracking-[0.04em] text-cocoa-900 underline underline-offset-4 hover:text-blush-700"
                    >
                      <Phone size={18} strokeWidth={1.6} aria-hidden="true" />
                      <span>{productPageContent.helpCard.callLabel}</span>
                    </a>
                  </div>

                  <div className="mt-[26px] flex items-end justify-between gap-3">
                    <p className="font-body font-light text-[13.5px] leading-[1.65] text-cocoa-500">
                      {productPageContent.helpCard.availabilityLines[0]}
                      <br />
                      {productPageContent.helpCard.availabilityLines[1]}
                    </p>
                    <a
                      href={`https://wa.me/${siteConfig.whatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 inline-flex items-center gap-1.5 font-body font-normal text-[14px] tracking-[0.04em] text-cocoa-900 underline underline-offset-4 hover:text-blush-700"
                    >
                      <MessageCircle
                        size={18}
                        strokeWidth={1.6}
                        aria-hidden="true"
                      />
                      <span>{productPageContent.helpCard.whatsappLabel}</span>
                    </a>
                  </div>

                  <div className="mt-[24px] font-body font-light text-[12px] leading-[1.45] text-cocoa-500 space-y-1">
                    <p>
                      {productPageContent.helpCard.emailLabel}{" "}
                      <a
                        href={`mailto:${siteConfig.emails.care}`}
                        className="text-cocoa-500 hover:text-cocoa-900 underline underline-offset-2"
                      >
                        {siteConfig.emails.care}
                      </a>
                    </p>
                    <p>
                      {productPageContent.helpCard.addressLabel}{" "}
                      {siteConfig.legal.entityName}, {siteConfig.legal.address}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div ref={sectionEndRef} aria-hidden="true" className="h-px w-full" />
      </section>

      {/* Phone/tablet sticky mini bar — WhatsAppFloat lifts above it via body[data-product-mini-bar] */}
      {showMiniBar ? (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-cream-50 border-t border-sand-300 px-4 py-2.5 flex items-center justify-between gap-3 shadow-[0_-4px_16px_rgba(69,33,4,0.06)]">
          <div className="min-w-0">
            <p className="font-body font-semibold text-[15px] text-cocoa-900 tabular-nums">
              {formatINR(product.price)}
            </p>
            <p className="text-[12px] text-cocoa-700 truncate">
              {selectedSize ? `Size: ${selectedSize}` : "Select a size above"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (!selectedSize) {
                mainAddBtnRef.current?.scrollIntoView({
                  behavior: window.matchMedia?.(
                    "(prefers-reduced-motion: reduce)"
                  ).matches
                    ? "auto"
                    : "smooth",
                  block: "center",
                });
                handleAddToBag();
                return;
              }
              handleAddToBag();
            }}
            className="shrink-0 h-[40px] px-5 bg-cocoa-900 text-cream-50 font-body font-semibold text-[12px] uppercase tracking-[0.16em] cursor-pointer"
          >
            {addedFeedback ? "ADDED \u2713" : "ADD TO BAG"}
          </button>
        </div>
      ) : null}

      <LookDialog
        open={lookDialogState.open}
        looks={product.looks ?? []}
        initialIndex={lookDialogState.index}
        currentProductSlug={product.slug}
        returnTarget={lookDialogState.target}
        onClose={() =>
          setLookDialogState((prev) => ({ ...prev, open: false }))
        }
      />

      <GalleryViewer
        open={viewerState.open}
        images={gallery}
        initialIndex={viewerState.index}
        returnTarget={viewerState.target}
        onClose={() => setViewerState((prev) => ({ ...prev, open: false }))}
      />
    </>
  );
}
