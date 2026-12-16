"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, Trash2, Gift, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/Container";
import { useRecentlyViewed } from "@/lib/storage/useRecentlyViewed";
import { useAuth, useSignIn } from "@/lib/auth/auth-context";
import { formatINR } from "@/lib/site-config";
import { CART_CONFIG } from "@/lib/cart/cart-config";
import { useCart, useCartTotals, type CartLine } from "@/lib/cart/cart-store";
import { getRecommendations } from "@/lib/cart/getRecommendations";
import { SAMPLE_PRODUCTS } from "@/lib/mock/sample-products";
import { showToast } from "@/lib/ui/toast-store";
import { BagTrustRow } from "@/components/bag/BagTrustRow";
import { PinDeliveryCheck } from "@/components/bag/PinDeliveryCheck";
import { RemoveConfirmSheet } from "@/components/bag/RemoveConfirmSheet";
import { cn } from "@/lib/utils";
import { bagContent } from "@/content/bag";

export function BagClient() {
  const {
    lines,
    giftNote,
    itemCount,
    isHydrated,
    addItem,
    restoreLine,
    setQty,
    removeItem,
    moveToWishlist,
    setGiftNote,
    applyCoupon,
    removeCoupon,
  } = useCart();
  const totals = useCartTotals();
  const { recentlyViewed } = useRecentlyViewed();
  const { user } = useAuth();
  const { openSignIn } = useSignIn();

  const [couponInput, setCouponInput] = React.useState("");
  const [couponError, setCouponError] = React.useState<string | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = React.useState("");
  const [isSummaryCheckoutInView, setIsSummaryCheckoutInView] =
    React.useState(false);
  const [isFooterInView, setIsFooterInView] = React.useState(false);
  const [removeTarget, setRemoveTarget] = React.useState<{
    line: CartLine;
    triggerEl: HTMLElement | null;
  } | null>(null);
  const [isGiftNoteOpen, setIsGiftNoteOpen] = React.useState(false);
  const summaryCheckoutRef = React.useRef<HTMLAnchorElement>(null);

  React.useEffect(() => {
    if (!isHydrated || lines.length === 0) {
      setIsSummaryCheckoutInView(false);
      setIsFooterInView(false);
      return;
    }

    const checkoutEl = summaryCheckoutRef.current;
    const footerEl = document.querySelector("footer");
    if (!checkoutEl && !footerEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === checkoutEl) {
            setIsSummaryCheckoutInView(entry.isIntersecting);
          } else if (entry.target === footerEl) {
            setIsFooterInView(entry.isIntersecting);
          }
        }
      },
      { threshold: 0.05 }
    );

    if (checkoutEl) observer.observe(checkoutEl);
    if (footerEl) observer.observe(footerEl);

    return () => observer.disconnect();
  }, [isHydrated, lines.length]);

  const hideStickyBar = isSummaryCheckoutInView || isFooterInView;

  React.useEffect(() => {
    if (!isHydrated || lines.length === 0) {
      document.body.style.removeProperty("--toast-offset");
      return;
    }
    document.body.style.setProperty("--toast-offset", "140px");
    return () => {
      document.body.style.removeProperty("--toast-offset");
    };
  }, [isHydrated, lines.length]);

  const recommendations = React.useMemo(
    () => getRecommendations(lines),
    [lines]
  );

  const announce = (msg: string) => {
    setLiveAnnouncement("");
    window.requestAnimationFrame(() => {
      setLiveAnnouncement(msg);
    });
  };

  const handleQtyChange = (key: string, nextQty: number) => {
    setQty(key, nextQty);
    announce("Bag updated");
  };

  const handleConfirmRemove = (line: CartLine) => {
    setRemoveTarget(null);
    const removed = removeItem(line.key);
    if (!removed) return;
    announce("Bag updated");
    showToast({
      message: "Removed from bag",
      actionLabel: "Undo",
      onAction: () => {
        restoreLine(removed);
        announce("Bag updated");
      },
    });
  };

  const handleConfirmMoveToWishlist = (line: CartLine) => {
    setRemoveTarget(null);
    const moved = moveToWishlist(line.key);
    if (!moved) return;
    announce("Bag updated");
    showToast({
      message: "Moved to wishlist",
      actionLabel: "View",
      href: "/wishlist",
    });
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCoupon(couponInput);
    if (!res.ok) {
      setCouponError(res.message);
      return;
    }
    setCouponError(null);
    setCouponInput("");
  };

  const handleAddSamplePreview = () => {
    const firstTwo = SAMPLE_PRODUCTS.slice(0, 2);
    for (const p of firstTwo) {
      addItem(
        {
          productId: p.id,
          slug: p.slug,
          name: p.name,
          image: p.image,
          colour: p.colours[0] ?? "Cream",
          size: p.sizes[0] ?? "0–6M",
          unitPrice: p.price,
        },
        1
      );
    }
  };

  if (!isHydrated) {
    return (
      <div className="w-full py-12 lg:py-16">
        <Container className="space-y-6">
          <div className="h-9 w-48 rounded-lg bg-sand-100 animate-pulse" />
          <div className="grid grid-cols-1 lg:grid-cols-[62%_1fr] gap-8 lg:gap-10">
            <div className="space-y-4">
              <div className="h-28 rounded-[12px] bg-sand-100 animate-pulse" />
              <div className="h-28 rounded-[12px] bg-sand-100 animate-pulse" />
            </div>
            <div className="h-72 rounded-[12px] bg-sand-100 animate-pulse" />
          </div>
        </Container>
      </div>
    );
  }

  const hasGiftNoteText = giftNote.text.trim().length > 0;

  return (
    <div
      className={cn(
        "w-full py-10 lg:py-16",
        lines.length > 0 &&
          "pb-[calc(152px+env(safe-area-inset-bottom))] lg:pb-16"
      )}
    >
      <div role="status" aria-live="polite" className="sr-only">
        {liveAnnouncement}
      </div>

      <Container>
        {lines.length === 0 ? (
          <div className="flex flex-col items-center text-center py-8 lg:py-14 space-y-5">
            <div className="space-y-2">
              <h1 className="font-heading text-[32px] lg:text-[36px] leading-[1.2] font-medium text-cocoa-900">
                {bagContent.empty.title}
              </h1>
              <p className="text-sm sm:text-base text-cocoa-700">
                {bagContent.empty.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link href={bagContent.empty.continueShoppingHref}>
                <Button variant="primary">
                  {bagContent.empty.continueShoppingLabel}
                </Button>
              </Link>
              {!user ? (
                <Button
                  variant="secondary"
                  onClick={(e) => openSignIn(e.currentTarget)}
                >
                  {bagContent.empty.signInLabel}
                </Button>
              ) : null}
            </div>

            {SAMPLE_PRODUCTS.length > 0 ? (
              <button
                type="button"
                onClick={handleAddSamplePreview}
                className="min-h-[44px] px-3 text-sm font-medium text-blush-700 underline underline-offset-2 hover:text-cocoa-900 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
              >
                {bagContent.empty.addSamplesLabel}
              </button>
            ) : null}

            {recentlyViewed.length > 0 && (
              <div className="w-full pt-12 mt-8 border-t border-sand-300 space-y-4">
                <span className="eyebrow block">RECENTLY VIEWED</span>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {recentlyViewed.map((id) => (
                    <Link
                      key={id}
                      href={`/products/${id}`}
                      className="min-h-[44px] px-4 rounded-pill border border-sand-300 inline-flex items-center text-sm font-medium text-cocoa-900 hover:bg-sand-100 focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                    >
                      {id}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            {/* Header row */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-sand-300 pb-4">
                <div className="flex items-baseline gap-2.5">
                  <h1 className="font-heading text-[28px] lg:text-[34px] leading-[1.2] font-medium text-cocoa-900">
                    Your bag
                  </h1>
                  <span className="text-sm text-cocoa-700">
                    ({itemCount} {itemCount === 1 ? "item" : "items"})
                  </span>
                </div>

                <Link
                  href="/"
                  className="min-h-[44px] inline-flex items-center text-sm font-medium text-blush-700 underline underline-offset-2 hover:text-cocoa-900 focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                >
                  Continue shopping
                </Link>
              </div>

              {/* 1) Trust row */}
              <BagTrustRow />

              {/* 2) PIN code delivery check */}
              <PinDeliveryCheck />
            </div>

            {/* Two columns on desktop (62% / 38%) */}
            <div className="grid grid-cols-1 lg:grid-cols-[62%_1fr] gap-8 lg:gap-10 items-start">
              {/* Left column: Items */}
              <div>
                <ul className="divide-y divide-sand-300 border-b border-sand-300">
                  {lines.map((line) => {
                    const isMax = line.qty >= CART_CONFIG.maxQtyPerLine;
                    return (
                      <li key={line.key} className="py-5 first:pt-1 flex gap-4">
                        <Link
                          href={`/products/${line.slug}`}
                          className="self-start shrink-0 w-[72px] h-[90px] sm:w-[80px] sm:h-[100px] rounded-[10px] overflow-hidden bg-sand-100 focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                        >
                          <Image
                            src={line.image}
                            alt={line.name}
                            width={80}
                            height={100}
                            className="w-full h-full object-cover"
                          />
                        </Link>

                        <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="space-y-1 min-w-0">
                              <Link
                                href={`/products/${line.slug}`}
                                className="font-heading text-[17px] sm:text-[18px] font-medium text-cocoa-900 hover:text-blush-700 transition-colors line-clamp-2 focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                              >
                                {line.name}
                              </Link>
                              <p className="text-[13px] text-cocoa-700">
                                Size {line.size} · Colour {line.colour}
                              </p>
                            </div>

                            <div className="flex items-start gap-1.5 shrink-0">
                              <div className="text-right pt-1.5">
                                <p className="font-body font-semibold text-[15px] sm:text-[16px] text-cocoa-900 whitespace-nowrap">
                                  {formatINR(line.unitPrice * line.qty)}
                                </p>
                                {line.qty > 1 ? (
                                  <p className="text-[12px] text-cocoa-700 whitespace-nowrap">
                                    {formatINR(line.unitPrice)} each
                                  </p>
                                ) : null}
                              </div>

                              <button
                                type="button"
                                aria-label={`Remove ${line.name} from bag`}
                                onClick={(e) =>
                                  setRemoveTarget({
                                    line,
                                    triggerEl: e.currentTarget,
                                  })
                                }
                                className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-full text-cocoa-700 hover:text-blush-700 hover:bg-sand-100 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                              >
                                <Trash2 size={20} strokeWidth={1.6} aria-hidden="true" />
                              </button>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <div className="inline-flex items-center rounded-pill border border-sand-300 bg-white">
                              <button
                                type="button"
                                aria-label={`Decrease quantity of ${line.name}`}
                                disabled={line.qty <= 1}
                                onClick={() =>
                                  handleQtyChange(line.key, line.qty - 1)
                                }
                                className="w-11 h-11 flex items-center justify-center text-cocoa-900 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2 rounded-l-pill"
                              >
                                <Minus size={15} strokeWidth={1.75} />
                              </button>
                              <span
                                className="min-w-[24px] text-center text-sm font-semibold text-cocoa-900 tabular-nums"
                                aria-label={`Quantity ${line.qty}`}
                              >
                                {line.qty}
                              </span>
                              <button
                                type="button"
                                aria-label={`Increase quantity of ${line.name}`}
                                disabled={isMax}
                                onClick={() =>
                                  handleQtyChange(line.key, line.qty + 1)
                                }
                                className="w-11 h-11 flex items-center justify-center text-cocoa-900 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2 rounded-r-pill"
                              >
                                <Plus size={15} strokeWidth={1.75} />
                              </button>
                            </div>

                            {isMax ? (
                              <span className="text-xs text-cocoa-700">
                                Max {CART_CONFIG.maxQtyPerLine} per item
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Right column: Order summary card */}
              <aside className="rounded-[12px] bg-sand-100 p-5 sm:p-6 space-y-5 lg:sticky lg:top-[96px]">
                <h2 className="font-heading text-[22px] font-medium text-cocoa-900">
                  Order summary
                </h2>

                {/* Coupon */}
                <div className="space-y-2">
                  {totals.appliedCoupon ? (
                    <div className="flex items-center justify-between gap-2 rounded-pill bg-white border border-sand-300 px-3.5 py-2 min-h-[44px]">
                      <span className="text-[13px] font-medium text-cocoa-900">
                        {totals.appliedCoupon.code}{" "}
                        {bagContent.coupon.appliedSeparator}{" "}
                        {totals.appliedCoupon.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          removeCoupon();
                          setCouponError(null);
                        }}
                        aria-label={bagContent.coupon.removeAriaLabel}
                        className="inline-flex items-center gap-1 text-[13px] font-medium text-blush-700 underline underline-offset-2 hover:text-cocoa-900 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                      >
                        <X size={14} aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleApplyCoupon} className="flex gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => {
                          setCouponInput(e.target.value);
                          if (couponError) setCouponError(null);
                        }}
                        placeholder={bagContent.coupon.placeholder}
                        aria-label={bagContent.coupon.ariaLabel}
                        className="flex-1 min-w-0 h-11 rounded-pill border border-sand-300 bg-white px-4 text-sm text-cocoa-900 placeholder:text-cocoa-500 outline-none focus:border-blush-700"
                      />
                      <button
                        type="submit"
                        className="min-h-[44px] px-5 rounded-pill border border-cocoa-900 text-cocoa-900 text-sm font-semibold hover:bg-cocoa-900 hover:text-cream-50 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                      >
                        {bagContent.coupon.applyLabel}
                      </button>
                    </form>
                  )}

                  <div aria-live="polite" className="min-h-[20px]">
                    {couponError ? (
                      <p className="text-[13px] text-blush-700 font-medium">
                        {couponError}
                      </p>
                    ) : null}
                  </div>
                </div>

                {/* Breakdown */}
                <dl className="space-y-2.5 text-sm border-t border-sand-300 pt-4">
                  <div className="flex items-center justify-between">
                    <dt className="text-cocoa-700">Subtotal</dt>
                    <dd className="font-medium text-cocoa-900 tabular-nums">
                      {formatINR(totals.subtotal)}
                    </dd>
                  </div>

                  {totals.appliedCoupon && totals.discount > 0 ? (
                    <div className="flex items-center justify-between text-sage-700">
                      <dt>Coupon {totals.appliedCoupon.code}</dt>
                      <dd className="font-medium tabular-nums">
                        −{formatINR(totals.discount)}
                      </dd>
                    </div>
                  ) : null}

                  <div className="flex items-center justify-between">
                    <dt className="text-cocoa-700">Shipping</dt>
                    <dd className="font-medium text-cocoa-900">
                      {totals.shippingLabel}
                    </dd>
                  </div>
                </dl>

                {/* Total */}
                <div className="border-t border-sand-300 pt-4 space-y-1">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[18px] font-bold text-cocoa-900">
                      Total
                    </span>
                    <span className="text-[18px] font-bold text-cocoa-900 tabular-nums">
                      {formatINR(totals.total)}
                    </span>
                  </div>
                  <p className="text-xs text-cocoa-700">Incl. of all taxes</p>
                </div>

                {/* 4) Gift note link above CHECKOUT */}
                <div className="border-t border-sand-300 pt-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm text-cocoa-900">
                      <Gift
                        size={18}
                        strokeWidth={1.6}
                        className="shrink-0 text-blush-700"
                        aria-hidden="true"
                      />
                      <span>{bagContent.giftNote.heading}</span>
                    </div>

                    <button
                      type="button"
                      aria-expanded={isGiftNoteOpen}
                      onClick={() => setIsGiftNoteOpen((prev) => !prev)}
                      className="min-h-[44px] inline-flex items-center text-sm font-medium text-blush-700 underline underline-offset-2 hover:text-cocoa-900 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                    >
                      {hasGiftNoteText
                        ? bagContent.giftNote.editLabel
                        : bagContent.giftNote.addLabel}
                    </button>
                  </div>

                  {!isGiftNoteOpen && hasGiftNoteText ? (
                    <p className="text-xs text-cocoa-700 truncate pl-6">
                      {giftNote.text.trim()}
                    </p>
                  ) : null}

                  <div
                    className={cn(
                      "grid transition-[grid-template-rows,opacity] duration-200 motion-reduce:transition-none",
                      isGiftNoteOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    )}
                  >
                    <div className="overflow-hidden">
                      <div className="space-y-1.5 pt-1">
                        <textarea
                          rows={3}
                          maxLength={CART_CONFIG.giftNoteMaxChars}
                          value={giftNote.text}
                          tabIndex={isGiftNoteOpen ? undefined : -1}
                          onChange={(e) =>
                            setGiftNote(e.target.value.length > 0, e.target.value)
                          }
                          placeholder={bagContent.giftNote.placeholder}
                          aria-label={bagContent.giftNote.ariaLabel}
                          className="w-full rounded-[12px] border border-sand-300 bg-white p-3 text-sm text-cocoa-900 placeholder:text-cocoa-500 outline-none focus:border-blush-700 focus:ring-2 focus:ring-blush-500/30"
                        />
                        <div className="flex items-center justify-between text-xs text-cocoa-700">
                          <span>{bagContent.giftNote.helpLine}</span>
                          <span className="tabular-nums">
                            {giftNote.text.length} / {CART_CONFIG.giftNoteMaxChars}
                          </span>
                        </div>
                        {hasGiftNoteText ? (
                          <button
                            type="button"
                            tabIndex={isGiftNoteOpen ? undefined : -1}
                            onClick={() => {
                              setGiftNote(false, "");
                              setIsGiftNoteOpen(false);
                            }}
                            className="min-h-[44px] inline-flex items-center text-xs font-medium text-blush-700 underline underline-offset-2 hover:text-cocoa-900 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                          >
                            {bagContent.giftNote.removeLabel}
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </div>

                <Link
                  ref={summaryCheckoutRef}
                  href="/checkout"
                  className="w-full min-h-[48px] rounded-pill bg-cocoa-900 text-cream-50 font-body font-semibold text-sm tracking-[0.08em] uppercase flex items-center justify-center hover:bg-cocoa-700 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                >
                  CHECKOUT
                </Link>

                <p className="text-[12px] text-cocoa-700 leading-relaxed">
                  Cash on delivery is available on orders up to{" "}
                  {formatINR(totals.codMaxOrderValue)} (+
                  {formatINR(totals.codFee)}). Choose it at checkout.
                </p>
              </aside>
            </div>

            {/* You may also like */}
            {recommendations.length > 0 ? (
              <section className="pt-8 border-t border-sand-300 space-y-5">
                <h2 className="font-heading text-[24px] lg:text-[28px] font-medium text-cocoa-900">
                  {bagContent.recommendations.heading}
                </h2>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                  {recommendations.map((product) => (
                    <div
                      key={product.id}
                      className="flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2.5">
                        <Link
                          href={`/products/${product.slug}`}
                          className="block aspect-[4/5] rounded-[16px] overflow-hidden bg-sand-100 focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                        >
                          <Image
                            src={product.image}
                            alt={product.name}
                            width={400}
                            height={500}
                            className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                          />
                        </Link>
                        <div className="space-y-0.5">
                          <Link
                            href={`/products/${product.slug}`}
                            className="font-body font-medium text-sm text-cocoa-900 hover:text-blush-700 block focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                          >
                            {product.name}
                          </Link>
                          <p className="text-sm font-semibold text-cocoa-900">
                            {formatINR(product.price)}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          addItem(
                            {
                              productId: product.id,
                              slug: product.slug,
                              name: product.name,
                              image: product.image,
                              colour: product.colours[0] ?? "Cream",
                              size: product.sizes[0] ?? "0–6M",
                              unitPrice: product.price,
                            },
                            1
                          )
                        }
                        className="self-start min-h-[44px] px-4 rounded-pill border border-cocoa-900 text-cocoa-900 text-[13px] font-semibold hover:bg-cocoa-900 hover:text-cream-50 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                      >
                        Add to bag
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}
          </div>
        )}
      </Container>

      {/* Phone sticky bottom bar above WhatsApp button */}
      {lines.length > 0 ? (
        <div
          aria-hidden={hideStickyBar}
          className={cn(
            "fixed inset-x-4 bottom-[calc(80px+env(safe-area-inset-bottom))] z-20 lg:hidden transition-opacity duration-200 motion-reduce:transition-none",
            hideStickyBar ? "opacity-0 pointer-events-none" : "opacity-100"
          )}
        >
          <Link
            href="/checkout"
            tabIndex={hideStickyBar ? -1 : undefined}
            className="w-full min-h-[48px] rounded-pill bg-cocoa-900 text-cream-50 shadow-lg px-5 font-body font-semibold text-sm tracking-[0.06em] uppercase flex items-center justify-center hover:bg-cocoa-700 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
          >
            {formatINR(totals.total)} · CHECKOUT
          </Link>
        </div>
      ) : null}

      {/* 3) Remove or move to wishlist confirm sheet */}
      <RemoveConfirmSheet
        line={removeTarget?.line ?? null}
        triggerEl={removeTarget?.triggerEl ?? null}
        onClose={() => setRemoveTarget(null)}
        onRemove={handleConfirmRemove}
        onMoveToWishlist={handleConfirmMoveToWishlist}
      />
    </div>
  );
}
