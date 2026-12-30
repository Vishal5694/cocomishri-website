"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Banknote,
  Heart,
  Package,
  RotateCcw,
  Ruler,
  Share2,
  Sparkles,
  Tag,
  Truck,
} from "lucide-react";
import { PinDeliveryCheck } from "@/components/bag/PinDeliveryCheck";
import {
  CARE_SYMBOL_LABELS,
  CareIcon,
} from "@/components/product/CareIcon";
import { LookDialog } from "@/components/product/LookDialog";
import { productTopContent } from "@/content/pages/product";
import { cartActions } from "@/lib/cart/cart-store";
import { cropStyle } from "@/lib/catalog/image-crop";
import {
  type ProductDetail,
  type ProductSizeOption,
} from "@/lib/catalog/product-detail";
import { COLOUR_SWATCHES } from "@/lib/catalog/taxonomy";
import { formatINR, siteConfig } from "@/lib/site-config";
import { useFavourites } from "@/lib/storage/useFavourites";
import { showToast } from "@/lib/ui/toast-store";
import { cn } from "@/lib/utils";

const SWATCH_HEX_BY_NAME: Record<string, string> = Object.fromEntries(
  COLOUR_SWATCHES.map((s) => [s.name.toLowerCase(), s.hex]),
);

function fillTokens(
  template: string,
  values: Record<string, string | number>,
): string {
  return Object.entries(values).reduce(
    (acc, [k, v]) => acc.replaceAll(`{${k}}`, String(v)),
    template,
  );
}

type InfoTabKey = "details" | "washcare" | "shipping";

interface BuyPanelProps {
  product: ProductDetail;
}

export function BuyPanel({ product }: BuyPanelProps) {
  const router = useRouter();
  const sizes = React.useMemo<ProductSizeOption[]>(
    () =>
      product.sizes && product.sizes.length > 0
        ? product.sizes
        : siteConfig.ageGroups.slice(0, 4).map((label) => ({ label })),
    [product.sizes],
  );

  const [selectedSize, setSelectedSize] = React.useState<string | null>(null);
  const [sizeError, setSizeError] = React.useState(false);
  const [shaking, setShaking] = React.useState(false);
  const [addedFeedback, setAddedFeedback] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<InfoTabKey>("shipping");
  const [pinCheckedHere, setPinCheckedHere] = React.useState(false);
  const [showMiniBar, setShowMiniBar] = React.useState(false);
  const [lookDialogState, setLookDialogState] = React.useState<{
    open: boolean;
    index: number;
    target: HTMLElement | null;
  }>({ open: false, index: 0, target: null });

  const mainAddBtnRef = React.useRef<HTMLButtonElement>(null);
  const sizeGridRef = React.useRef<HTMLDivElement>(null);
  const tabRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const sizeRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const panelInnerRef = React.useRef<HTMLDivElement>(null);
  const [panelHeight, setPanelHeight] = React.useState<number | null>(null);

  const { isFavourite, toggleFavourite } = useFavourites();
  const saved = isFavourite(product.slug);

  const primaryImage = product.gallery?.[0] ?? product.images[0];

  // Mobile sticky bottom bar visibility after scrolling past Card 1's Add to bag
  React.useEffect(() => {
    const btn = mainAddBtnRef.current;
    if (!btn || typeof IntersectionObserver === "undefined") return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        const passedAbove =
          !entry.isIntersecting && entry.boundingClientRect.top < 0;
        setShowMiniBar(passedAbove);
      },
      { threshold: 0 },
    );
    io.observe(btn);
    return () => io.disconnect();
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

  const triggerSizeError = () => {
    setSizeError(true);
    setShaking(false);
    window.requestAnimationFrame(() => setShaking(true));
    window.setTimeout(() => setShaking(false), 360);
  };

  const handleAddToBag = () => {
    if (!selectedSize) {
      triggerSizeError();
      return false;
    }
    setSizeError(false);
    cartActions.addItem(
      {
        productId: product.slug,
        slug: product.slug,
        name: product.name,
        image: primaryImage?.src ?? "",
        colour: product.colour.name,
        size: selectedSize,
        unitPrice: product.price,
      },
      1,
    );
    setAddedFeedback(true);
    showToast({
      message: "Added to bag",
      actionLabel: "View bag",
      href: "/bag",
    });
    window.setTimeout(() => setAddedFeedback(false), 1500);
    return true;
  };

  const handleBuyNow = () => {
    if (handleAddToBag()) {
      router.push("/bag");
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: product.name, url });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard?.writeText(url);
      showToast({ message: productTopContent.linkCopiedLabel });
    } catch {
      showToast({ message: productTopContent.linkCopiedLabel });
    }
  };

  const specTags = [product.fabric, product.ageLabel, product.category].filter(
    (v): v is string => Boolean(v && v.trim()),
  );

  const tabItems: Array<{ id: InfoTabKey; label: string }> = [
    { id: "details", label: productTopContent.tabs.details },
    { id: "washcare", label: productTopContent.tabs.washcare },
    { id: "shipping", label: productTopContent.tabs.shipping },
  ];
  const activeTabIndex = Math.max(
    0,
    tabItems.findIndex((t) => t.id === activeTab),
  );

  React.useLayoutEffect(() => {
    const el = panelInnerRef.current;
    if (!el) return;
    const measure = () => setPanelHeight(el.offsetHeight);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [activeTab, product.slug]);

  const cardClass =
    "bg-cream-50 rounded-[14px] border border-sand-300 pt-[14px] px-[10px] pb-[10px]";

  return (
    <>
      <div className="flex flex-col gap-[6px]">
        {/* CARD 1 — Buy */}
        <div className={cardClass}>
          {/* Title + Colour dots */}
          <div className="flex items-start justify-between gap-3">
            <h1 className="font-body font-semibold text-[13.5px] leading-snug tracking-normal text-cocoa-900">
              {product.name}
            </h1>

            <div className="shrink-0 flex flex-col items-end">
              <div className="flex items-center gap-[12px] lg:gap-[6px]">
                {/* Current colour */}
                <div className="flex flex-col items-center">
                  <span
                    aria-label={`Selected colour: ${product.colour.name}`}
                    className="w-[14px] h-[14px] rounded-full border border-cocoa-900/20"
                    style={{ backgroundColor: product.colour.hex }}
                  />
                  <span
                    aria-hidden="true"
                    className="mt-[3px] w-[14px] h-[2px] bg-cocoa-900 rounded-full"
                  />
                </div>

                {/* Colour siblings */}
                {(product.colourSiblings ?? []).map((sib) => {
                  const hex =
                    SWATCH_HEX_BY_NAME[sib.name.toLowerCase()] ?? "#E3CFB6";
                  return (
                    <div key={sib.slug} className="flex flex-col items-center">
                      <Link
                        href={`/products/${sib.slug}`}
                        aria-label={`Switch colour to ${sib.name}`}
                        title={sib.name}
                        className="relative w-[14px] h-[14px] rounded-full border border-cocoa-900/20 hover:opacity-80 transition-opacity focus-visible:outline-2 focus-visible:outline-blush-700 after:content-[''] after:absolute after:-inset-y-[15px] after:-inset-x-[6px]"
                        style={{ backgroundColor: hex }}
                      />
                      <span
                        aria-hidden="true"
                        className="mt-[3px] w-[14px] h-[2px] bg-transparent"
                      />
                    </div>
                  );
                })}
              </div>
              <p className="mt-1 font-body text-[10px] text-cocoa-700 text-right">
                {product.colour.name}
              </p>
            </div>
          </div>

          {/* Price */}
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-body font-normal text-[12px] text-cocoa-900 tabular-nums">
              {formatINR(product.price)}
            </span>
            <span className="font-body text-[10px] text-cocoa-500">
              {productTopContent.inclTaxesLabel}
            </span>
          </div>

          {/* Spec tags */}
          {specTags.length > 0 ? (
            <div className="mt-[10px] flex flex-wrap gap-[6px]">
              {specTags.map((tag) => (
                <span
                  key={tag}
                  className="bg-sand-100 rounded-[14px] font-body font-semibold text-[10px] leading-none text-cocoa-700 px-[10px] py-[5px]"
                >
                  {tag}
                </span>
              ))}
            </div>
          ) : null}

          {/* Size guide link */}
          <div className="mt-[10px] mb-[14px] flex justify-end">
            <Link
              href="/size-guide"
              className="relative inline-flex items-center gap-1 bg-sand-300 rounded-[2px] px-[6px] py-[2px] font-body font-semibold text-[10px] text-cocoa-900 hover:bg-sand-300/80 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 after:content-[''] after:absolute after:-inset-y-[13px] after:-inset-x-[4px]"
            >
              <Ruler size={11} aria-hidden="true" />
              <span>{productTopContent.sizeGuideLabel}</span>
            </Link>
          </div>

          {/* Size grid */}
          <div
            ref={sizeGridRef}
            role="radiogroup"
            aria-label="Choose a size"
            className={cn(
              "grid grid-cols-5 gap-[8px]",
              shaking && "animate-soft-shake",
            )}
          >
            {sizes.map((s, idx) => {
              const isSelected = selectedSize === s.label;
              return (
                <button
                  key={s.label}
                  ref={(el) => {
                    sizeRefs.current[idx] = el;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={s.soldOut}
                  onClick={() => {
                    setSelectedSize(s.label);
                    setSizeError(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                      e.preventDefault();
                      const next = (idx + 1) % sizes.length;
                      sizeRefs.current[next]?.focus();
                    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                      e.preventDefault();
                      const prev = (idx - 1 + sizes.length) % sizes.length;
                      sizeRefs.current[prev]?.focus();
                    }
                  }}
                  className={cn(
                    "relative h-[34px] rounded-[10px] border font-body font-medium text-[12px] transition-colors focus-visible:outline-2 focus-visible:outline-blush-700",
                    s.soldOut
                      ? "border-sand-300 bg-cream-50 text-cocoa-900 opacity-40 cursor-not-allowed overflow-hidden"
                      : isSelected
                        ? "bg-cocoa-900 border-cocoa-900 text-cream-50 cursor-pointer"
                        : "bg-cream-50 border-sand-300 text-cocoa-900 hover:border-cocoa-900 cursor-pointer",
                  )}
                >
                  <span>{s.label}</span>
                  {s.soldOut ? (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-cocoa-900 -rotate-[22deg]"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>

          {sizeError ? (
            <p
              role="alert"
              className="mt-2 font-body font-semibold text-[12px] text-blush-700"
            >
              {productTopContent.pickSizeError}
            </p>
          ) : null}

          {/* Primary Add to bag */}
          <button
            ref={mainAddBtnRef}
            type="button"
            data-primary-buy="true"
            onClick={handleAddToBag}
            className="mt-[10px] w-full h-[48px] rounded-[14px] bg-cocoa-900/[0.92] text-cream-50 font-body font-medium text-[14px] hover:bg-cocoa-900 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
          >
            {addedFeedback
              ? productTopContent.addedToBagLabel
              : productTopContent.addToBagLabel}
          </button>

          {/* Secondary Buy now + Wishlist */}
          <div className="mt-[8px] grid grid-cols-2 gap-[8px]">
            <button
              type="button"
              onClick={handleBuyNow}
              className="h-[46px] rounded-[14px] border border-sand-300 bg-cream-50 font-body font-medium text-[14px] text-cocoa-900 hover:border-cocoa-900 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700"
            >
              {productTopContent.buyNowLabel}
            </button>

            <button
              type="button"
              aria-pressed={saved}
              onClick={() => toggleFavourite(product.slug)}
              className="h-[46px] rounded-[14px] border border-sand-300 bg-cream-50 font-body font-medium text-[14px] text-cocoa-900 hover:border-cocoa-900 transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700"
            >
              <Heart
                size={15}
                className={cn(
                  saved ? "fill-blush-700 text-blush-700" : "text-cocoa-900",
                )}
                aria-hidden="true"
              />
              <span>
                {saved
                  ? productTopContent.savedLabel
                  : productTopContent.wishlistLabel}
              </span>
            </button>
          </div>
        </div>

        {/* CARD 2 — Delivery */}
        <div className={cardClass}>
          <div
            onSubmitCapture={() => setPinCheckedHere(true)}
            className={cn(
              "[&>div>div:first-child]:rounded-[10px] [&>div>div:first-child]:h-[42px] [&>div>div:first-child]:border-sand-300 [&>div>div:first-child]:bg-cream-50 [&>div>div:first-child]:py-0 [&>div>div:first-child]:px-3 [&>div>div:first-child]:flex [&>div>div:first-child]:items-center [&>div>div:first-child>form]:w-full [&_input]:text-[12px] [&_button]:relative [&_button]:text-[12px] [&_button]:font-semibold [&_button]:lowercase [&_button]:first-letter:uppercase [&_button]:tracking-normal [&_button]:no-underline [&_button]:after:content-[''] [&_button]:after:absolute [&_button]:after:-inset-[12px] [&>div>div:last-child:empty]:hidden [&>div>div:last-child]:min-h-0",
              !pinCheckedHere && "[&>div>div:last-child]:hidden",
            )}
          >
            <PinDeliveryCheck variant="inline" />
          </div>

          <div className="mt-[12px] grid grid-cols-3 gap-2 text-center font-body font-medium text-[11px] leading-snug text-cocoa-900">
            <div className="flex flex-col items-center gap-1.5">
              <Truck size={20} className="text-cocoa-900" aria-hidden="true" />
              <span>{productTopContent.deliveryPrepaidLabel}</span>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <RotateCcw
                size={20}
                className="text-cocoa-900"
                aria-hidden="true"
              />
              <span>
                {fillTokens(productTopContent.deliveryReturnsTemplate, {
                  windowDays: siteConfig.returns.windowDays,
                })}
              </span>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <Banknote
                size={20}
                className="text-cocoa-900"
                aria-hidden="true"
              />
              <span>
                {fillTokens(productTopContent.deliveryCodTemplate, {
                  codLimit: formatINR(siteConfig.shipping.codMaxOrderValue),
                })}
              </span>
            </div>
          </div>
        </div>

        {/* CARD 3 — Info tabs */}
        <div className={cardClass}>
          <div
            role="tablist"
            aria-label="Product information"
            className="relative grid grid-cols-3 border-b border-sand-300"
          >
            {tabItems.map((tab, idx) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`pdp-tab-${tab.id}`}
                  aria-selected={isActive}
                  aria-controls={`pdp-tabpanel-${tab.id}`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(e) => {
                    let targetIdx: number | null = null;
                    if (e.key === "ArrowRight") {
                      targetIdx = (idx + 1) % tabItems.length;
                    } else if (e.key === "ArrowLeft") {
                      targetIdx =
                        (idx - 1 + tabItems.length) % tabItems.length;
                    } else if (e.key === "Home") {
                      targetIdx = 0;
                    } else if (e.key === "End") {
                      targetIdx = tabItems.length - 1;
                    }
                    if (targetIdx !== null) {
                      e.preventDefault();
                      setActiveTab(tabItems[targetIdx].id);
                      tabRefs.current[targetIdx]?.focus();
                    }
                  }}
                  className={cn(
                    "min-h-[40px] px-1 pb-2 text-center font-body text-[12.5px] leading-tight whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700",
                    isActive
                      ? "font-semibold text-cocoa-900"
                      : "font-medium text-cocoa-500 hover:text-cocoa-900",
                  )}
                >
                  {tab.id === "details" ? (
                    <>
                      <span className="sm:hidden">
                        {productTopContent.detailsTabShort}
                      </span>
                      <span className="hidden sm:inline">{tab.label}</span>
                    </>
                  ) : (
                    tab.label
                  )}
                </button>
              );
            })}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-0 h-[2px] w-1/3 bg-cocoa-900 transition-transform duration-[250ms] ease-out motion-reduce:transition-none"
              style={{ transform: `translateX(${activeTabIndex * 100}%)` }}
            />
          </div>

          <div
            role="tabpanel"
            id={`pdp-tabpanel-${activeTab}`}
            aria-labelledby={`pdp-tab-${activeTab}`}
            className="mt-2.5 overflow-hidden transition-[height] duration-[250ms] ease-out motion-reduce:transition-none"
            style={
              panelHeight !== null ? { height: `${panelHeight}px` } : undefined
            }
          >
            <div ref={panelInnerRef}>
              {activeTab === "details" ? (
                <div>
                  {product.specs && product.specs.length > 0 ? (
                    <dl className="grid grid-cols-2 gap-x-6 gap-y-3.5">
                      {product.specs.map((spec) => (
                        <div key={spec.label}>
                          <dt className="font-body font-medium text-[11px] text-cocoa-500">
                            {spec.label}
                          </dt>
                          <dd className="mt-0.5 font-body font-semibold text-[12px] text-cocoa-900 flex items-center flex-wrap gap-1.5">
                            <span>{spec.value}</span>
                            {spec.isSample ? (
                              <span className="inline-block rounded bg-sand-100 px-1.5 py-0.5 font-body font-bold text-[9px] leading-none text-cocoa-700">
                                {productTopContent.sampleTagLabel}
                              </span>
                            ) : null}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}

                  <h3
                    className={cn(
                      "font-body font-semibold text-[12px] text-cocoa-900",
                      product.specs && product.specs.length > 0
                        ? "mt-[18px]"
                        : "mt-0",
                    )}
                  >
                    {productTopContent.productDetailsHeading}
                  </h3>
                  <div className="mt-1.5 space-y-[10px] font-body text-[12px] leading-[1.6] text-cocoa-700">
                    {(product.longDescription &&
                    product.longDescription.length > 0
                      ? product.longDescription
                      : [product.description || product.shortDescription]
                    ).map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>
                </div>
              ) : activeTab === "washcare" ? (
                <div>
                  {product.careSymbols && product.careSymbols.length > 0 ? (
                    <>
                      <div className="flex items-start gap-[14px] overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-1">
                        {product.careSymbols.map((sym) => (
                          <div
                            key={sym}
                            className="w-16 shrink-0 snap-start flex flex-col items-center text-center gap-1.5"
                          >
                            <CareIcon id={sym} className="text-cocoa-900" />
                            <span className="font-body font-semibold text-[10.5px] leading-tight text-cocoa-700 line-clamp-2">
                              {CARE_SYMBOL_LABELS[sym]}
                            </span>
                          </div>
                        ))}
                      </div>
                      {product.careIsSample ? (
                        <p className="mt-2 font-body text-[10.5px] text-cocoa-500">
                          {productTopContent.careSampleNote}
                        </p>
                      ) : null}
                    </>
                  ) : null}

                  {product.care && product.care.length > 0 ? (
                    <ul
                      className={cn(
                        "list-disc pl-4 space-y-1 font-body text-[12px] leading-relaxed text-cocoa-700",
                        product.careSymbols && product.careSymbols.length > 0
                          ? "mt-3"
                          : "mt-0",
                      )}
                    >
                      {product.care.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  ) : !product.careSymbols ||
                    product.careSymbols.length === 0 ? (
                    <p className="font-body text-[13px] leading-[1.6] text-cocoa-700">
                      {productTopContent.careComingSoon}
                    </p>
                  ) : null}
                </div>
              ) : (
                <div>
                  <ol className="space-y-0">
                    {[
                      {
                        Icon: Package,
                        title: fillTokens(
                          productTopContent.shippingSteps.dispatchTitleTemplate,
                          { dispatchDays: siteConfig.shipping.dispatchDays },
                        ),
                        sub: productTopContent.shippingSteps.dispatchSub,
                      },
                      {
                        Icon: Truck,
                        title: fillTokens(
                          productTopContent.shippingSteps.deliveryTitleTemplate,
                          { deliveryDays: siteConfig.shipping.deliveryDays },
                        ),
                        sub: productTopContent.shippingSteps.deliverySub,
                      },
                      {
                        Icon: Tag,
                        title: productTopContent.shippingSteps.prepaidTitle,
                        sub: fillTokens(
                          productTopContent.shippingSteps.codSubTemplate,
                          {
                            codLimit: formatINR(
                              siteConfig.shipping.codMaxOrderValue,
                            ),
                            codFee: formatINR(siteConfig.shipping.codFee),
                          },
                        ),
                      },
                    ].map((step, idx, arr) => {
                      const StepIcon = step.Icon;
                      const isLast = idx === arr.length - 1;
                      return (
                        <li key={step.title} className="flex gap-3">
                          <div className="flex flex-col items-center shrink-0">
                            <span className="flex h-6 w-6 items-center justify-center text-cocoa-900">
                              <StepIcon size={20} aria-hidden="true" />
                            </span>
                            {!isLast ? (
                              <span
                                aria-hidden="true"
                                className="my-1 w-px flex-1 border-l border-dotted border-sand-300 min-h-[14px]"
                              />
                            ) : null}
                          </div>
                          <div className={cn("min-w-0", !isLast ? "pb-[10px]" : "")}>
                            <p className="font-body font-bold text-[13px] leading-snug text-cocoa-900">
                              {step.title}
                            </p>
                            <p className="mt-0.5 font-body text-[11.5px] leading-snug text-cocoa-500">
                              {step.sub}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ol>

                  <p className="mt-3 pt-2.5 border-t border-sand-300/70 font-body text-[12px] text-cocoa-700">
                    {fillTokens(
                      productTopContent.shippingSteps.returnsTemplate,
                      { windowDays: siteConfig.returns.windowDays },
                    )}{" "}
                    <Link
                      href="/returns"
                      className="relative inline-block font-bold text-cocoa-900 underline underline-offset-4 hover:text-blush-700 after:content-[''] after:absolute after:-inset-y-[13px] after:-inset-x-[6px]"
                    >
                      {productTopContent.shippingSteps.seePolicyLabel}
                    </Link>
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="mt-2 pt-2 border-t border-sand-300 flex items-center justify-between gap-3">
            <Link
              href="/customisation"
              className="min-h-[36px] inline-flex items-center gap-1.5 font-body font-bold text-[12px] text-cocoa-900 underline underline-offset-4 hover:text-blush-700"
            >
              <Sparkles size={14} aria-hidden="true" />
              <span>{productTopContent.makeItPersonalLabel}</span>
            </Link>

            <button
              type="button"
              onClick={handleShare}
              className="min-h-[36px] px-2 inline-flex items-center gap-1.5 font-body font-bold text-[12px] text-cocoa-900 hover:text-blush-700 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 rounded-md"
            >
              <Share2 size={14} aria-hidden="true" />
              <span>{productTopContent.shareLabel}</span>
            </button>
          </div>
        </div>

        {/* CARD 4 — Shop the look (only if product has looks) */}
        {product.looks && product.looks.length > 0 ? (
          <div className={cardClass}>
            <h2 className="font-body font-extrabold text-[13px] uppercase tracking-[0.06em] text-cocoa-900">
              {productTopContent.shopTheLookLabel}
            </h2>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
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
                  className="group text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 rounded-[12px]"
                >
                  <div className="relative w-full aspect-[4/5] rounded-[12px] overflow-hidden bg-sand-100">
                    <Image
                      src={look.image.src}
                      alt={look.image.alt}
                      fill
                      loading="lazy"
                      sizes="180px"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
                      style={cropStyle(look.image.focus, look.image.zoom)}
                    />
                  </div>
                  <p className="mt-1.5 font-body font-semibold text-[12px] text-cocoa-900 group-hover:underline">
                    {look.title}
                  </p>
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {/* Phone sticky bottom bar */}
      {showMiniBar ? (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-cream-50/95 backdrop-blur-sm border-t border-sand-300 px-3 py-2.5 pb-[max(10px,env(safe-area-inset-bottom))] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-body font-extrabold text-[13px] text-cocoa-900 truncate">
              {product.name}
            </p>
            <p className="font-body font-bold text-[12px] text-cocoa-700 tabular-nums">
              {formatINR(product.price)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (!selectedSize) {
                sizeGridRef.current?.scrollIntoView({
                  behavior: window.matchMedia?.(
                    "(prefers-reduced-motion: reduce)",
                  ).matches
                    ? "auto"
                    : "smooth",
                  block: "center",
                });
                triggerSizeError();
                return;
              }
              handleAddToBag();
            }}
            className="shrink-0 h-[44px] px-5 rounded-[12px] bg-cocoa-900 text-cream-50 font-body font-bold text-[13px] cursor-pointer"
          >
            {addedFeedback
              ? productTopContent.addedToBagLabel
              : productTopContent.addToBagLabel}
          </button>
        </div>
      ) : null}

      <LookDialog
        open={lookDialogState.open}
        looks={product.looks ?? []}
        initialIndex={lookDialogState.index}
        currentProductSlug={product.slug}
        returnTarget={lookDialogState.target}
        onClose={() => setLookDialogState((prev) => ({ ...prev, open: false }))}
      />
    </>
  );
}
