"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Dices } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { GarmentArt } from "@/components/shop/GarmentArt";
import { shopPageContent } from "@/content/pages/shop";
import { cartActions } from "@/lib/cart/cart-store";
import {
  buildMixPieces,
  getColourHex,
  type MixPiece,
} from "@/lib/catalog/mix-match";
import type { AgeGroupId } from "@/lib/catalog/taxonomy";
import type { SampleProduct } from "@/lib/mock/sample-products";
import { formatINR } from "@/lib/site-config";
import { showToast } from "@/lib/ui/toast-store";
import { cn } from "@/lib/utils";

interface MixMatchProps {
  products: readonly SampleProduct[];
}

function PiecePreview({
  piece,
  colour,
}: {
  piece: MixPiece;
  colour: string;
}) {
  if (piece.cutout) {
    return (
      <div className="relative w-full h-full">
        <Image
          src={piece.cutout.src}
          alt={piece.cutout.alt}
          fill
          sizes="(min-width: 1024px) 260px, 55vw"
          className="object-contain"
        />
      </div>
    );
  }
  const cutout = piece.cutoutByColour?.[colour];
  if (cutout) {
    return (
      <div className="relative w-full h-full">
        <Image
          src={cutout}
          alt=""
          fill
          sizes="(min-width: 1024px) 260px, 55vw"
          className="object-contain"
        />
      </div>
    );
  }
  return (
    <GarmentArt
      shape={piece.shape}
      color={getColourHex(colour)}
      className="h-full w-auto max-w-full mx-auto"
    />
  );
}

function preferCutouts(
  tops: readonly MixPiece[],
  bottoms: readonly MixPiece[],
): { tops: MixPiece[]; bottoms: MixPiece[] } {
  const hasAnyCutout =
    tops.some((t) => Boolean(t.cutout)) ||
    bottoms.some((b) => Boolean(b.cutout));
  if (!hasAnyCutout) {
    return { tops: [...tops], bottoms: [...bottoms] };
  }
  return {
    tops: tops.filter((t) => Boolean(t.cutout)),
    bottoms: bottoms.filter((b) => Boolean(b.cutout)),
  };
}

export function MixMatch({ products }: MixMatchProps) {
  const copy = shopPageContent.mixMatch;
  const allPieces = React.useMemo(() => buildMixPieces(products), [products]);

  const qualifyingAges = React.useMemo(
    () =>
      copy.ageChips.filter((chip) => {
        const rawTops = allPieces.filter(
          (p) => p.role === "top" && p.ageGroups.includes(chip.id),
        );
        const rawBottoms = allPieces.filter(
          (p) => p.role === "bottom" && p.ageGroups.includes(chip.id),
        );
        const { tops, bottoms } = preferCutouts(rawTops, rawBottoms);
        return tops.length >= 2 && bottoms.length >= 2;
      }),
    [allPieces, copy.ageChips],
  );

  const defaultAge: AgeGroupId = React.useMemo(() => {
    if (qualifyingAges.some((a) => a.id === "1-5y")) return "1-5y";
    return qualifyingAges[0]?.id ?? "1-5y";
  }, [qualifyingAges]);

  const [selectedAge, setSelectedAge] = React.useState<AgeGroupId>(defaultAge);
  const [gender, setGender] = React.useState<"girl" | "boy">("girl");

  const activeAge = qualifyingAges.some((a) => a.id === selectedAge)
    ? selectedAge
    : defaultAge;

  const ageTops = React.useMemo(
    () =>
      allPieces.filter(
        (p) => p.role === "top" && p.ageGroups.includes(activeAge),
      ),
    [allPieces, activeAge],
  );
  const ageBottoms = React.useMemo(
    () =>
      allPieces.filter(
        (p) => p.role === "bottom" && p.ageGroups.includes(activeAge),
      ),
    [allPieces, activeAge],
  );

  const genderCounts = React.useMemo(() => {
    const girlSplit = preferCutouts(
      ageTops.filter((p) => p.gender === "girl" || p.gender === "unisex"),
      ageBottoms.filter((p) => p.gender === "girl" || p.gender === "unisex"),
    );
    const boySplit = preferCutouts(
      ageTops.filter((p) => p.gender === "boy" || p.gender === "unisex"),
      ageBottoms.filter((p) => p.gender === "boy" || p.gender === "unisex"),
    );
    return {
      girlOk: girlSplit.tops.length >= 2 && girlSplit.bottoms.length >= 2,
      boyOk: boySplit.tops.length >= 2 && boySplit.bottoms.length >= 2,
      forGirlTops: girlSplit.tops,
      forGirlBottoms: girlSplit.bottoms,
      forBoyTops: boySplit.tops,
      forBoyBottoms: boySplit.bottoms,
    };
  }, [ageTops, ageBottoms]);

  const chosenGenderOk =
    gender === "girl" ? genderCounts.girlOk : genderCounts.boyOk;
  const showGenderSwitch = chosenGenderOk;

  const fallbackAll = React.useMemo(
    () => preferCutouts(ageTops, ageBottoms),
    [ageTops, ageBottoms],
  );

  const tops = showGenderSwitch
    ? gender === "girl"
      ? genderCounts.forGirlTops
      : genderCounts.forBoyTops
    : fallbackAll.tops;
  const bottoms = showGenderSwitch
    ? gender === "girl"
      ? genderCounts.forGirlBottoms
      : genderCounts.forBoyBottoms
    : fallbackAll.bottoms;

  const [topId, setTopId] = React.useState<string>(() => tops[0]?.productId ?? "");
  const [bottomId, setBottomId] = React.useState<string>(
    () => bottoms[0]?.productId ?? "",
  );

  const activeTop =
    tops.find((t) => t.productId === topId) ?? tops[0] ?? null;
  const activeBottom =
    bottoms.find((b) => b.productId === bottomId) ?? bottoms[0] ?? null;

  const [topColour, setTopColour] = React.useState<string>(
    () => activeTop?.colours[0] ?? "Cream",
  );
  const [bottomColour, setBottomColour] = React.useState<string>(
    () => activeBottom?.colours[0] ?? "Cream",
  );
  const [selectedSize, setSelectedSize] = React.useState<string | null>(null);
  const [fadeTick, setFadeTick] = React.useState(0);

  const topTouchStartX = React.useRef<number | null>(null);
  const bottomTouchStartX = React.useRef<number | null>(null);

  const selectTop = React.useCallback((piece: MixPiece) => {
    setTopId(piece.productId);
    setTopColour(piece.colours[0] ?? "Cream");
    setSelectedSize(null);
    setFadeTick((t) => t + 1);
  }, []);

  const selectBottom = React.useCallback((piece: MixPiece) => {
    setBottomId(piece.productId);
    setBottomColour(piece.colours[0] ?? "Cream");
    setSelectedSize(null);
    setFadeTick((t) => t + 1);
  }, []);

  // Keep colours valid if list changes due to age/gender
  const resolvedTopColour =
    activeTop && activeTop.colours.includes(topColour)
      ? topColour
      : (activeTop?.colours[0] ?? "Cream");
  const resolvedBottomColour =
    activeBottom && activeBottom.colours.includes(bottomColour)
      ? bottomColour
      : (activeBottom?.colours[0] ?? "Cream");

  const sharedSizes = React.useMemo(() => {
    if (!activeTop || !activeBottom) return [];
    return activeTop.sizes.filter((s) => activeBottom.sizes.includes(s));
  }, [activeTop, activeBottom]);

  const resolvedSize =
    selectedSize && sharedSizes.includes(selectedSize) ? selectedSize : null;

  if (
    qualifyingAges.length === 0 ||
    tops.length < 2 ||
    bottoms.length < 2 ||
    !activeTop ||
    !activeBottom
  ) {
    return null;
  }

  const cycleTop = (dir: -1 | 1) => {
    const idx = tops.findIndex((t) => t.productId === activeTop.productId);
    const next = tops[(idx + dir + tops.length) % tops.length];
    if (next) selectTop(next);
  };

  const cycleBottom = (dir: -1 | 1) => {
    const idx = bottoms.findIndex((b) => b.productId === activeBottom.productId);
    const next = bottoms[(idx + dir + bottoms.length) % bottoms.length];
    if (next) selectBottom(next);
  };

  const handleShuffle = () => {
    const otherTops = tops.filter((t) => t.productId !== activeTop.productId);
    const otherBottoms = bottoms.filter(
      (b) => b.productId !== activeBottom.productId,
    );
    const nextTop =
      otherTops[Math.floor(Math.random() * otherTops.length)] ?? tops[0];
    const nextBottom =
      otherBottoms[Math.floor(Math.random() * otherBottoms.length)] ??
      bottoms[0];
    if (nextTop) selectTop(nextTop);
    if (nextBottom) selectBottom(nextBottom);
  };

  const handleRailKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    list: readonly MixPiece[],
    idx: number,
    onSelect: (p: MixPiece) => void,
  ) => {
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      nextIdx = (idx + 1) % list.length;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      nextIdx = (idx - 1 + list.length) % list.length;
    }
    if (nextIdx !== null) {
      e.preventDefault();
      onSelect(list[nextIdx]);
      const btn = e.currentTarget.parentElement?.children[nextIdx] as
        | HTMLButtonElement
        | undefined;
      btn?.focus();
    }
  };

  const handleAddOutfit = () => {
    if (!resolvedSize) return;
    cartActions.addItem(
      {
        productId: activeTop.slug,
        slug: activeTop.slug,
        name: activeTop.name,
        image: activeTop.image,
        colour: resolvedTopColour,
        size: resolvedSize,
        unitPrice: activeTop.price ?? 0,
      },
      1,
    );
    cartActions.addItem(
      {
        productId: activeBottom.slug,
        slug: activeBottom.slug,
        name: activeBottom.name,
        image: activeBottom.image,
        colour: resolvedBottomColour,
        size: resolvedSize,
        unitPrice: activeBottom.price ?? 0,
      },
      1,
    );
    showToast({
      message: copy.addedToastLabel,
      actionLabel: copy.viewBagLabel,
      href: "/bag",
    });
  };

  const bothHavePrices =
    activeTop.price !== null && activeBottom.price !== null;
  const totalPrice =
    bothHavePrices && activeTop.price !== null && activeBottom.price !== null
      ? activeTop.price + activeBottom.price
      : null;

  return (
    <section
      id="mix-match"
      aria-labelledby="shop-mix-heading"
      className="bg-cream-50 py-12 lg:py-16"
    >
      <Container>
        {/* Visually hidden live outfit announcement */}
        <p className="sr-only" aria-live="polite">
          {`${activeTop.name} in ${resolvedTopColour} with ${activeBottom.name} in ${resolvedBottomColour}`}
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-8 lg:gap-x-[56px] lg:gap-y-6 items-start">
          {/* LEFT TOP: Heading + Age chips + Gender switch */}
          <div className="lg:col-start-1 lg:row-start-1 min-w-0">
            <p className="font-body font-bold text-[11px] tracking-[0.18em] uppercase text-blush-700">
              {copy.eyebrow}
            </p>
            <h2
              id="shop-mix-heading"
              className="mt-2 font-heading font-normal text-[30px] lg:text-[48px] leading-[1.08] text-cocoa-900"
            >
              {copy.headingPrefix}
              <em className="italic text-blush-700">{copy.headingItalic}</em>
            </h2>
            <p className="mt-3 font-body text-[15px] lg:text-[16px] leading-[1.6] text-cocoa-700">
              {copy.body}
            </p>

            {/* Age chips + Girl/Boy switch */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <div
                role="radiogroup"
                aria-label={copy.ageLabel}
                className="flex flex-wrap items-center gap-2"
              >
                {qualifyingAges.map((chip) => {
                  const isActive = activeAge === chip.id;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      onClick={() => {
                        setSelectedAge(chip.id);
                        setSelectedSize(null);
                      }}
                      className={cn(
                        "min-h-[44px] px-3.5 rounded-full border font-body font-bold text-[12px] whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700",
                        isActive
                          ? "bg-cocoa-900 text-cream-50 border-cocoa-900"
                          : "bg-cream-50 text-cocoa-900 border-sand-300 hover:border-cocoa-900",
                      )}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>

              {showGenderSwitch ? (
                <div
                  role="radiogroup"
                  aria-label="Child"
                  className="bg-cream-50 border-[1.5px] border-sand-300 rounded-full p-1 inline-flex items-center"
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={gender === "girl"}
                    onClick={() => {
                      setGender("girl");
                      setSelectedSize(null);
                    }}
                    className={cn(
                      "min-h-[44px] px-4 py-2 rounded-full font-body font-extrabold text-[13px] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700",
                      gender === "girl"
                        ? "bg-blush-500 text-[#2E1603]"
                        : "text-cocoa-900 hover:bg-sand-100",
                    )}
                  >
                    {copy.girlLabel}
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={gender === "boy"}
                    onClick={() => {
                      setGender("boy");
                      setSelectedSize(null);
                    }}
                    className={cn(
                      "min-h-[44px] px-4 py-2 rounded-full font-body font-extrabold text-[13px] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700",
                      gender === "boy"
                        ? "bg-[#7E8C5A] text-cream-50"
                        : "text-cocoa-900 hover:bg-sand-100",
                    )}
                  >
                    {copy.boyLabel}
                  </button>
                </div>
              ) : null}
            </div>
          </div>

          {/* RIGHT (STICKY ON DESKTOP) / MIDDLE ON MOBILE: Outfit board */}
          <div className="lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:sticky lg:top-24 min-w-0">
            <div className="bg-sand-100 rounded-[24px] p-5 lg:p-7">
              {/* Preview area */}
              <div
                aria-hidden="true"
                className="relative bg-cream-50 rounded-2xl h-[300px] lg:h-[420px] flex items-center justify-center overflow-hidden select-none"
              >
                {/* Shuffle button */}
                <button
                  type="button"
                  onClick={handleShuffle}
                  className="absolute top-3 right-3 z-20 min-h-[44px] px-3.5 rounded-full bg-cream-50 border border-sand-300 text-cocoa-900 font-body font-bold text-[12px] inline-flex items-center gap-1.5 hover:border-cocoa-900 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700"
                >
                  <Dices size={15} aria-hidden="true" />
                  <span>{copy.shuffleLabel}</span>
                </button>

                {/* Top arrows */}
                <button
                  type="button"
                  aria-label={copy.prevTopAria}
                  onClick={() => cycleTop(-1)}
                  className="absolute left-2.5 top-[27%] -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-cream-50 border border-sand-300 text-cocoa-900 inline-flex items-center justify-center hover:border-cocoa-900 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700"
                >
                  <ChevronLeft size={18} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={copy.nextTopAria}
                  onClick={() => cycleTop(1)}
                  className="absolute right-2.5 top-[27%] -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-cream-50 border border-sand-300 text-cocoa-900 inline-flex items-center justify-center hover:border-cocoa-900 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700"
                >
                  <ChevronRight size={18} aria-hidden="true" />
                </button>

                {/* Bottom arrows */}
                <button
                  type="button"
                  aria-label={copy.prevBottomAria}
                  onClick={() => cycleBottom(-1)}
                  className="absolute left-2.5 bottom-[25%] translate-y-1/2 z-20 w-11 h-11 rounded-full bg-cream-50 border border-sand-300 text-cocoa-900 inline-flex items-center justify-center hover:border-cocoa-900 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700"
                >
                  <ChevronLeft size={18} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={copy.nextBottomAria}
                  onClick={() => cycleBottom(1)}
                  className="absolute right-2.5 bottom-[25%] translate-y-1/2 z-20 w-11 h-11 rounded-full bg-cream-50 border border-sand-300 text-cocoa-900 inline-flex items-center justify-center hover:border-cocoa-900 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700"
                >
                  <ChevronRight size={18} aria-hidden="true" />
                </button>

                {/* Stacked garments (46% top height, 50% bottom height, 6% overlap) */}
                <div
                  key={fadeTick}
                  className="w-full h-full flex flex-col items-center justify-center py-3 transition-opacity duration-250 motion-reduce:transition-none animate-[fadeIn_250ms_ease-out] motion-reduce:animate-none"
                >
                  <div
                    onTouchStart={(e) => {
                      topTouchStartX.current = e.touches[0]?.clientX ?? null;
                    }}
                    onTouchEnd={(e) => {
                      if (topTouchStartX.current === null) return;
                      const dx =
                        (e.changedTouches[0]?.clientX ?? 0) -
                        topTouchStartX.current;
                      topTouchStartX.current = null;
                      if (Math.abs(dx) > 30) cycleTop(dx < 0 ? 1 : -1);
                    }}
                    className="relative z-10 h-[46%] w-[72%] max-w-[260px]"
                    style={{ filter: "drop-shadow(0 8px 14px rgba(46,22,3,0.12))" }}
                  >
                    <PiecePreview piece={activeTop} colour={resolvedTopColour} />
                  </div>
                  <div
                    onTouchStart={(e) => {
                      bottomTouchStartX.current = e.touches[0]?.clientX ?? null;
                    }}
                    onTouchEnd={(e) => {
                      if (bottomTouchStartX.current === null) return;
                      const dx =
                        (e.changedTouches[0]?.clientX ?? 0) -
                        bottomTouchStartX.current;
                      bottomTouchStartX.current = null;
                      if (Math.abs(dx) > 30) cycleBottom(dx < 0 ? 1 : -1);
                    }}
                    className="relative z-0 -mt-[6%] h-[50%] w-[72%] max-w-[240px]"
                    style={{ filter: "drop-shadow(0 8px 14px rgba(46,22,3,0.12))" }}
                  >
                    <PiecePreview
                      piece={activeBottom}
                      colour={resolvedBottomColour}
                    />
                  </div>
                </div>
              </div>

              {/* Piece rows + colour dots */}
              <div className="mt-5 space-y-3">
                {[
                  {
                    piece: activeTop,
                    colour: resolvedTopColour,
                    onColour: setTopColour,
                  },
                  {
                    piece: activeBottom,
                    colour: resolvedBottomColour,
                    onColour: setBottomColour,
                  },
                ].map(({ piece, colour, onColour }) => (
                  <div
                    key={piece.role}
                    className="flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                      <span className="font-heading font-normal text-[18px] text-cocoa-900 truncate">
                        {piece.name}
                      </span>
                      {piece.cutout ? (
                        <span className="font-body text-[12px] text-cocoa-700">
                          {copy.colourPrefix} {piece.cutout.colourLabel}
                        </span>
                      ) : (
                        <div className="flex items-center gap-2">
                          {piece.colours.map((c) => {
                            const isSelected = c === colour;
                            return (
                              <button
                                key={c}
                                type="button"
                                aria-label={`${piece.name}: ${c}`}
                                aria-pressed={isSelected}
                                onClick={() => {
                                  onColour(c);
                                  setFadeTick((t) => t + 1);
                                }}
                                className={cn(
                                  "w-5 h-5 rounded-full border-[1.5px] border-sand-300 cursor-pointer transition-transform focus-visible:outline-2 focus-visible:outline-blush-700",
                                  isSelected &&
                                    "ring-2 ring-cocoa-900 ring-offset-2 ring-offset-sand-100",
                                )}
                                style={{ backgroundColor: getColourHex(c) }}
                              />
                            );
                          })}
                        </div>
                      )}
                    </div>
                    {piece.price !== null ? (
                      <span className="shrink-0 font-body font-bold text-[14px] text-cocoa-900 tabular-nums">
                        {formatINR(piece.price)}
                      </span>
                    ) : null}
                  </div>
                ))}
              </div>

              {/* Shared sizes */}
              <div className="mt-5 pt-4 border-t border-sand-300">
                <p className="font-body font-bold text-[11px] tracking-[0.14em] uppercase text-cocoa-500">
                  {copy.sizeLabel}
                </p>
                {sharedSizes.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {sharedSizes.map((size) => {
                      const isActive = resolvedSize === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          aria-pressed={isActive}
                          onClick={() => setSelectedSize(size)}
                          className={cn(
                            "min-h-[44px] px-4 rounded-full border font-body font-bold text-[12px] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700",
                            isActive
                              ? "bg-cocoa-900 text-cream-50 border-cocoa-900"
                              : "bg-cream-50 text-cocoa-900 border-sand-300 hover:border-cocoa-900",
                          )}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="mt-2 font-body font-semibold text-[13px] text-blush-700">
                    {copy.noSharedSize}
                  </p>
                )}
              </div>

              {/* Total line */}
              {totalPrice !== null ? (
                <div className="mt-4 pt-3 border-t border-sand-300 flex items-center justify-between">
                  <span className="font-body font-bold text-[12px] tracking-[0.1em] uppercase text-cocoa-700">
                    {copy.totalLabel}
                  </span>
                  <span className="font-heading font-medium text-[22px] text-cocoa-900 tabular-nums">
                    {formatINR(totalPrice)}
                  </span>
                </div>
              ) : null}

              {/* Add outfit + View links */}
              <div className="mt-5 flex flex-col sm:flex-row sm:items-center gap-3">
                <button
                  type="button"
                  disabled={!resolvedSize}
                  onClick={handleAddOutfit}
                  className={cn(
                    "w-full sm:w-auto min-h-[44px] px-7 rounded-full font-body font-bold text-[11px] tracking-[0.12em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-blush-700",
                    resolvedSize
                      ? "bg-cocoa-900 text-cream-50 hover:bg-cocoa-700 cursor-pointer"
                      : "bg-sand-300 text-cocoa-500 cursor-not-allowed",
                  )}
                >
                  {resolvedSize ? copy.addLabel : copy.addDisabledLabel}
                </button>
                <div className="flex items-center gap-4">
                  <Link
                    href={`/products/${activeTop.slug}`}
                    className="min-h-[44px] inline-flex items-center font-body font-bold text-[11px] tracking-[0.1em] uppercase text-cocoa-700 underline underline-offset-4 hover:text-cocoa-900"
                  >
                    {copy.viewTopLabel}
                  </Link>
                  <Link
                    href={`/products/${activeBottom.slug}`}
                    className="min-h-[44px] inline-flex items-center font-body font-bold text-[11px] tracking-[0.1em] uppercase text-cocoa-700 underline underline-offset-4 hover:text-cocoa-900"
                  >
                    {copy.viewBottomLabel}
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* LEFT BOTTOM (AFTER BOARD ON MOBILE): Tops rail + Bottoms rail */}
          <div className="lg:col-start-1 lg:row-start-2 min-w-0 space-y-6">
            {[
              {
                label: copy.topsLabel,
                list: tops,
                activePiece: activeTop,
                onSelect: selectTop,
              },
              {
                label: copy.bottomsLabel,
                list: bottoms,
                activePiece: activeBottom,
                onSelect: selectBottom,
              },
            ].map((rail) => (
              <div key={rail.label}>
                <p className="font-body font-bold text-[11px] tracking-[0.16em] uppercase text-blush-700">
                  {rail.label}
                </p>
                <div
                  role="radiogroup"
                  aria-label={rail.label}
                  className="mt-2.5 -mx-4 px-4 flex items-start gap-3 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden snap-x snap-mandatory lg:mx-0 lg:px-0 py-1"
                >
                  {rail.list.map((piece, idx) => {
                    const isSelected =
                      piece.productId === rail.activePiece.productId;
                    return (
                      <button
                        key={piece.productId}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => rail.onSelect(piece)}
                        onKeyDown={(e) =>
                          handleRailKeyDown(e, rail.list, idx, rail.onSelect)
                        }
                        className="w-[96px] shrink-0 snap-start text-left group cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 rounded-2xl"
                      >
                        <div
                          className={cn(
                            "w-[96px] h-[112px] rounded-2xl bg-sand-100 flex items-center justify-center transition-shadow",
                            piece.cutout ? "p-2" : "p-3",
                            isSelected
                              ? "outline-[2.5px] outline-cocoa-900 outline-offset-2"
                              : "group-hover:bg-sand-200/70",
                          )}
                        >
                          {piece.cutout ? (
                            <div className="relative w-full h-full">
                              <Image
                                src={piece.cutout.src}
                                alt={piece.cutout.alt}
                                fill
                                sizes="96px"
                                className="object-contain"
                              />
                            </div>
                          ) : (
                            <GarmentArt
                              shape={piece.shape}
                              color={getColourHex(piece.colours[0] ?? "Cream")}
                              className="w-full h-full object-contain"
                            />
                          )}
                        </div>
                        <p className="mt-2 font-body font-bold text-[12px] leading-snug text-cocoa-900 line-clamp-2">
                          {piece.name}
                        </p>
                        {piece.price !== null ? (
                          <p className="mt-0.5 font-body text-[12px] text-cocoa-700 tabular-nums">
                            {formatINR(piece.price)}
                          </p>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
