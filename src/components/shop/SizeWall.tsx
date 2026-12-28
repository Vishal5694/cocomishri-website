"use client";

import * as React from "react";
import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { KidFigure } from "@/components/shop/KidFigure";
import { shopPageContent } from "@/content/pages/shop";
import {
  HEIGHT_SCALE_MAX_CM,
  getApproxHeightCm,
  poseForHeight,
} from "@/lib/catalog/height-guide";
import {
  AGE_GROUPS,
  SIZES_BY_AGE_GROUP,
  type AgeGroupId,
} from "@/lib/catalog/taxonomy";
import { SIZE_CHART } from "@/lib/size-chart";
import { cn } from "@/lib/utils";

interface SizeChipItem {
  label: string;
  ageGroupId: AgeGroupId;
}

const SIZE_CHIPS: readonly SizeChipItem[] = AGE_GROUPS.flatMap((age) =>
  SIZES_BY_AGE_GROUP[age.id].map((label) => ({
    label,
    ageGroupId: age.id,
  })),
);

const AGE_GROUP_BY_SIZE: Record<string, AgeGroupId> = Object.fromEntries(
  SIZE_CHIPS.map((c) => [c.label, c.ageGroupId]),
);

const GIRL_COLOR = "#D4917F";
const BOY_COLOR = "#7E8C5A";
const MIN_HEIGHT_CM = 45;
const MAX_HEIGHT_CM = 150;

function findNearestChipLabel(cm: number): string {
  let best = SIZE_CHIPS[0].label;
  let bestDiff = Math.abs(getApproxHeightCm(best) - cm);
  for (let i = 1; i < SIZE_CHIPS.length; i++) {
    const label = SIZE_CHIPS[i].label;
    const diff = Math.abs(getApproxHeightCm(label) - cm);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = label;
    }
  }
  return best;
}

function GripIcon() {
  return (
    <svg
      aria-hidden="true"
      width="10"
      height="12"
      viewBox="0 0 10 12"
      fill="currentColor"
    >
      <circle cx="2.5" cy="2" r="1.2" />
      <circle cx="7.5" cy="2" r="1.2" />
      <circle cx="2.5" cy="6" r="1.2" />
      <circle cx="7.5" cy="6" r="1.2" />
      <circle cx="2.5" cy="10" r="1.2" />
      <circle cx="7.5" cy="10" r="1.2" />
    </svg>
  );
}

export interface SizeWallProps {
  variant?: "shop" | "size-guide";
}

export function SizeWall({ variant = "shop" }: SizeWallProps) {
  const copy = shopPageContent.sizeWall;
  const isSizeGuide = variant === "size-guide";
  const secondaryCta = isSizeGuide
    ? copy.sizeGuideVariant.secondaryCta
    : copy.secondaryCta;
  const footnoteText = isSizeGuide
    ? copy.sizeGuideVariant.footnote
    : copy.footnote;
  const chartReady = SIZE_CHART.ready === true && SIZE_CHART.sizes.length > 0;

  const [mode, setMode] = React.useState<"age" | "height">(
    chartReady ? "height" : "age",
  );
  const [gender, setGender] = React.useState<"girl" | "boy">("girl");
  const [selectedSize, setSelectedSize] = React.useState<string>("1–2Y");
  const [heightCm, setHeightCm] = React.useState<number>(81);
  const [dragCm, setDragCm] = React.useState<number | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const [showHint, setShowHint] = React.useState(true);

  const doorInnerRef = React.useRef<HTMLDivElement>(null);
  const [doorInnerHeight, setDoorInnerHeight] = React.useState<number>(330);

  React.useEffect(() => {
    const el = doorInnerRef.current;
    if (!el) return;
    const update = () => {
      const h = el.clientHeight;
      if (h > 0) setDoorInnerHeight(h);
    };
    update();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const activeMode = chartReady ? mode : "age";
  const selectedIndex = Math.max(
    0,
    SIZE_CHIPS.findIndex((c) => c.label === selectedSize),
  );
  const pillSide = selectedIndex % 2 === 0 ? "left" : "right";

  const activeHeightCm =
    activeMode === "age"
      ? (dragCm ?? getApproxHeightCm(selectedSize))
      : heightCm;

  const matchedChartRow = React.useMemo(() => {
    if (activeMode !== "height" || !chartReady) return null;
    return (
      SIZE_CHART.sizes.find(
        (row) =>
          activeHeightCm >= row.heightCm[0] && activeHeightCm <= row.heightCm[1],
      ) ?? null
    );
  }, [activeMode, chartReady, activeHeightCm]);

  const displaySize =
    activeMode === "age" ? selectedSize : (matchedChartRow?.label ?? null);
  const displayAgeGroupId = displaySize
    ? (AGE_GROUP_BY_SIZE[displaySize] ?? "1-5y")
    : null;

  const pxPerCm = doorInnerHeight / HEIGHT_SCALE_MAX_CM;
  const lineBottomPx = Math.round(activeHeightCm * pxPerCm);
  const pose = poseForHeight(activeHeightCm);
  const figureHeightPx = Math.max(
    24,
    Math.round(
      (pose === "baby" ? activeHeightCm * 0.62 : activeHeightCm) * pxPerCm,
    ),
  );

  const clientYToCm = React.useCallback((clientY: number): number | null => {
    const el = doorInnerRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const distFromBottom = rect.bottom - clientY;
    const rawCm = Math.round(
      distFromBottom / (rect.height / HEIGHT_SCALE_MAX_CM),
    );
    return Math.max(MIN_HEIGHT_CM, Math.min(MAX_HEIGHT_CM, rawCm));
  }, []);

  const applyDragAtY = React.useCallback(
    (clientY: number) => {
      const cm = clientYToCm(clientY);
      if (cm === null) return;
      if (activeMode === "age") {
        setDragCm(cm);
        setSelectedSize(findNearestChipLabel(cm));
      } else {
        setHeightCm(cm);
      }
    },
    [activeMode, clientYToCm],
  );

  const handleSliderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setShowHint(false);
    setIsDragging(true);
    applyDragAtY(e.clientY);
  };

  const handleSliderPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    applyDragAtY(e.clientY);
  };

  const handleSliderPointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    if (activeMode === "age") {
      setDragCm(null);
    }
  };

  const handleSliderKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (activeMode === "age") {
      if (e.key === "ArrowUp" || e.key === "ArrowRight") {
        e.preventDefault();
        setShowHint(false);
        const nextIdx = Math.min(SIZE_CHIPS.length - 1, selectedIndex + 1);
        setSelectedSize(SIZE_CHIPS[nextIdx].label);
      } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
        e.preventDefault();
        setShowHint(false);
        const prevIdx = Math.max(0, selectedIndex - 1);
        setSelectedSize(SIZE_CHIPS[prevIdx].label);
      } else if (e.key === "Home") {
        e.preventDefault();
        setShowHint(false);
        setSelectedSize(SIZE_CHIPS[0].label);
      } else if (e.key === "End") {
        e.preventDefault();
        setShowHint(false);
        setSelectedSize(SIZE_CHIPS[SIZE_CHIPS.length - 1].label);
      }
      return;
    }

    const step = e.shiftKey ? 5 : 1;
    if (e.key === "ArrowUp" || e.key === "ArrowRight") {
      e.preventDefault();
      setShowHint(false);
      setHeightCm((c) => Math.min(MAX_HEIGHT_CM, c + step));
    } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
      e.preventDefault();
      setShowHint(false);
      setHeightCm((c) => Math.max(MIN_HEIGHT_CM, c - step));
    } else if (e.key === "Home") {
      e.preventDefault();
      setShowHint(false);
      setHeightCm(MIN_HEIGHT_CM);
    } else if (e.key === "End") {
      e.preventDefault();
      setShowHint(false);
      setHeightCm(MAX_HEIGHT_CM);
    }
  };

  const handleGenderKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (
      e.key === "ArrowLeft" ||
      e.key === "ArrowRight" ||
      e.key === "ArrowUp" ||
      e.key === "ArrowDown"
    ) {
      e.preventDefault();
      setGender((g) => (g === "girl" ? "boy" : "girl"));
    }
  };

  const handleChipKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number,
  ) => {
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      nextIdx = (idx + 1) % SIZE_CHIPS.length;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      nextIdx = (idx - 1 + SIZE_CHIPS.length) % SIZE_CHIPS.length;
    }
    if (nextIdx !== null) {
      e.preventDefault();
      setShowHint(false);
      const nextChip = SIZE_CHIPS[nextIdx];
      setSelectedSize(nextChip.label);
      const groupEl = e.currentTarget.parentElement;
      const nextBtn = groupEl?.children[nextIdx] as HTMLButtonElement | undefined;
      nextBtn?.focus();
    }
  };

  const footnoteParts = isSizeGuide ? [] : footnoteText.split("size guide");

  return (
    <section
      id={isSizeGuide ? "height-wall" : undefined}
      aria-labelledby="shop-size-wall-heading"
      className="bg-sand-100 py-12 lg:py-16"
    >
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-6 lg:gap-x-[56px] lg:gap-y-6 lg:items-center">
          {/* TOP-LEFT ON DESKTOP: Heading + Switches + Size chips */}
          <div className="lg:col-start-1 lg:row-start-1">
            <p className="font-body font-bold text-[11px] tracking-[0.18em] uppercase text-blush-700">
              {copy.eyebrow}
            </p>
            <h2
              id="shop-size-wall-heading"
              className="mt-2 font-heading font-normal text-[30px] lg:text-[48px] leading-[1.08] text-cocoa-900"
            >
              {copy.headingPrefix}
              <em className="italic text-blush-700">{copy.headingItalic}</em>
            </h2>
            <p className="mt-3 font-body text-[15px] lg:text-[16px] leading-[1.6] text-cocoa-700 max-w-[460px]">
              {activeMode === "height" ? copy.bodyHeight : copy.bodyAge}
            </p>

            {/* Switch row */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              {chartReady ? (
                <div
                  role="radiogroup"
                  aria-label="Measurement mode"
                  className="bg-cream-50 border-[1.5px] border-sand-300 rounded-full p-1 inline-flex items-center"
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={activeMode === "height"}
                    onClick={() => {
                      setMode("height");
                      setDragCm(null);
                    }}
                    className={cn(
                      "min-h-[44px] px-4 py-2 rounded-full font-body font-extrabold text-[13px] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700",
                      activeMode === "height"
                        ? "bg-cocoa-900 text-cream-50"
                        : "text-cocoa-900 hover:bg-sand-100",
                    )}
                  >
                    {copy.modeHeightLabel}
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={activeMode === "age"}
                    onClick={() => setMode("age")}
                    className={cn(
                      "min-h-[44px] px-4 py-2 rounded-full font-body font-extrabold text-[13px] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700",
                      activeMode === "age"
                        ? "bg-cocoa-900 text-cream-50"
                        : "text-cocoa-900 hover:bg-sand-100",
                    )}
                  >
                    {copy.modeAgeLabel}
                  </button>
                </div>
              ) : (
                <span className="font-body font-extrabold text-[13px] tracking-[0.04em] text-cocoa-700">
                  {copy.modeAgeLabel}
                </span>
              )}

              <div
                role="radiogroup"
                aria-label="Child"
                onKeyDown={handleGenderKeyDown}
                className="bg-cream-50 border-[1.5px] border-sand-300 rounded-full p-1 inline-flex items-center"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={gender === "girl"}
                  onClick={() => setGender("girl")}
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
                  onClick={() => setGender("boy")}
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
            </div>

            {/* Size chips row (By age mode) */}
            {activeMode === "age" ? (
              <div
                role="radiogroup"
                aria-label="Age"
                className="mt-4 -mx-4 px-4 flex items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden snap-x snap-mandatory lg:mx-0 lg:px-0 lg:flex-wrap lg:overflow-visible py-[2px]"
              >
                {SIZE_CHIPS.map((chip, idx) => {
                  const isActive = selectedSize === chip.label;
                  return (
                    <button
                      key={chip.label}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      onClick={() => {
                        setSelectedSize(chip.label);
                        setShowHint(false);
                      }}
                      onKeyDown={(e) => handleChipKeyDown(e, idx)}
                      className={cn(
                        "min-h-[44px] px-3.5 rounded-full border font-body font-bold text-[12px] whitespace-nowrap shrink-0 snap-start transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700",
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
            ) : null}
          </div>

          {/* RIGHT ON DESKTOP / MIDDLE ON MOBILE: Door panel */}
          <div className="lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:self-center">
            <div
              ref={doorInnerRef}
              className="relative w-full h-[340px] sm:h-[400px] lg:h-[460px] bg-cream-50 border-[10px] border-b-0 border-[#E9D9C6] rounded-t-[18px] overflow-hidden select-none"
            >
              {/* Baby note */}
              {pose === "baby" ? (
                <p className="absolute top-3 left-1/2 -translate-x-1/2 z-10 font-body font-bold text-[11px] text-cocoa-500 whitespace-nowrap">
                  {copy.babyNote}
                </p>
              ) : null}

              {/* All 14 alternating age wall lines */}
              {SIZE_CHIPS.map((chip, idx) => {
                if (activeMode === "age" && chip.label === selectedSize) {
                  return null;
                }
                const cm = getApproxHeightCm(chip.label);
                const markBottom = Math.round(cm * pxPerCm);
                if (Math.abs(markBottom - lineBottomPx) <= 14) {
                  return null;
                }
                const side = idx % 2 === 0 ? "left" : "right";
                const activePillSide =
                  activeMode === "age" ? pillSide : "right";
                const overlapsPill =
                  side === activePillSide &&
                  Math.abs(markBottom - lineBottomPx) <= 28;

                return (
                  <div
                    key={chip.label}
                    aria-hidden="true"
                    className={cn(
                      "absolute z-0 w-[38%]",
                      side === "left" ? "left-0" : "right-0",
                    )}
                    style={{ bottom: markBottom }}
                  >
                    <div className="w-full h-[1.5px] bg-[#C9A898] pointer-events-none" />
                    {!overlapsPill ? (
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={() => {
                          if (activeMode === "age") {
                            setSelectedSize(chip.label);
                            setShowHint(false);
                          }
                        }}
                        className={cn(
                          "absolute bottom-0 min-h-[32px] pt-2 pb-1 flex items-end font-heading italic text-[11.5px] sm:text-[12.5px] text-blush-700 leading-none whitespace-nowrap cursor-pointer hover:text-cocoa-900 transition-colors",
                          side === "left" ? "left-2" : "right-2",
                        )}
                      >
                        {chip.label}
                      </button>
                    ) : null}
                  </div>
                );
              })}

              {/* Child figure (both gender SVGs stay mounted for 200ms crossfade) */}
              <div
                className={cn(
                  "pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 z-10",
                  !isDragging &&
                    "transition-[height] duration-200 ease-out motion-reduce:transition-none",
                )}
                style={{ height: figureHeightPx }}
              >
                <div
                  className={cn(
                    "transition-opacity duration-200 motion-reduce:transition-none",
                    gender === "girl" ? "opacity-100" : "opacity-0 absolute inset-0",
                  )}
                >
                  <KidFigure
                    gender="girl"
                    pose={pose}
                    color={GIRL_COLOR}
                    height={figureHeightPx}
                  />
                </div>
                <div
                  className={cn(
                    "transition-opacity duration-200 motion-reduce:transition-none",
                    gender === "boy" ? "opacity-100" : "opacity-0 absolute inset-0",
                  )}
                >
                  <KidFigure
                    gender="boy"
                    pose={pose}
                    color={BOY_COLOR}
                    height={figureHeightPx}
                  />
                </div>
              </div>

              {/* Draggable dark height line + grip handle + pill */}
              <div
                role="slider"
                tabIndex={0}
                aria-label={
                  activeMode === "age"
                    ? copy.sliderAgeAriaLabel
                    : copy.sliderAriaLabel
                }
                aria-valuemin={activeMode === "age" ? 0 : MIN_HEIGHT_CM}
                aria-valuemax={
                  activeMode === "age" ? SIZE_CHIPS.length - 1 : MAX_HEIGHT_CM
                }
                aria-valuenow={
                  activeMode === "age" ? selectedIndex : activeHeightCm
                }
                aria-valuetext={
                  activeMode === "age"
                    ? `${selectedSize}, about ${getApproxHeightCm(selectedSize)} cm`
                    : `${activeHeightCm} cm${matchedChartRow ? `, size ${matchedChartRow.label}` : ""}`
                }
                onPointerDown={handleSliderPointerDown}
                onPointerMove={handleSliderPointerMove}
                onPointerUp={handleSliderPointerUp}
                onPointerCancel={handleSliderPointerUp}
                onKeyDown={handleSliderKeyDown}
                className={cn(
                  "absolute inset-x-0 z-20 -mb-[22px] h-[44px] flex items-center touch-none focus-visible:outline-2 focus-visible:outline-blush-700",
                  isDragging ? "cursor-grabbing" : "cursor-ns-resize",
                  !isDragging &&
                    "transition-[bottom] duration-200 ease-out motion-reduce:transition-none",
                )}
                style={{ bottom: lineBottomPx }}
              >
                <div className="w-full h-[3px] bg-cocoa-900 relative">
                  {/* Centred grab handle */}
                  <div
                    aria-hidden="true"
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[44px] h-[26px] rounded-full bg-cocoa-900 text-cream-50 flex items-center justify-center shadow-[0_2px_6px_rgba(46,22,3,0.2)]"
                  >
                    <GripIcon />
                  </div>

                  {/* One-time drag hint */}
                  {showHint ? (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "pointer-events-none absolute font-body font-bold text-[12px] text-cocoa-500 whitespace-nowrap",
                        doorInnerHeight - (lineBottomPx + 22 + 16) >= 8
                          ? "left-1/2 -translate-x-1/2 bottom-[22px]"
                          : "right-[calc(50%+32px)] top-1/2 -translate-y-1/2",
                      )}
                    >
                      {copy.dragHint}
                    </span>
                  ) : null}

                  {/* Side pill */}
                  <span
                    className={cn(
                      "absolute bottom-2 rounded-full bg-cocoa-900 text-cream-50 font-body font-bold text-[12px] px-3 py-1 leading-none whitespace-nowrap tabular-nums",
                      activeMode === "age" && pillSide === "left"
                        ? "left-2"
                        : "right-2",
                    )}
                  >
                    {activeMode === "age"
                      ? `${selectedSize} · ${copy.resultApproxPrefix} ${activeHeightCm} cm`
                      : `${activeHeightCm} cm`}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* BOTTOM-LEFT ON DESKTOP: Size card + CTAs + Footnote */}
          <div className="lg:col-start-1 lg:row-start-2">
            {/* Live size card */}
            <div
              aria-live="polite"
              className="bg-cream-50 rounded-2xl px-5 py-4 flex items-center justify-between gap-4"
            >
              <span className="font-body text-[12px] font-bold uppercase tracking-[0.12em] text-cocoa-700">
                {copy.resultPrefix}
              </span>
              {displaySize ? (
                <span
                  className="font-heading font-medium text-[30px] lg:text-[40px] leading-none text-cocoa-900"
                  style={{ fontVariationSettings: '"SOFT" 75' }}
                >
                  {displaySize}
                </span>
              ) : (
                <Link
                  href={copy.noMatchHref}
                  className="font-heading font-medium text-[26px] lg:text-[34px] leading-none text-blush-700 underline underline-offset-4"
                  style={{ fontVariationSettings: '"SOFT" 75' }}
                >
                  {copy.noMatchLabel}
                </Link>
              )}
            </div>

            {/* Buttons */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              {displaySize && displayAgeGroupId ? (
                <Link
                  href={`/shop?size=${encodeURIComponent(displaySize)}&age=${displayAgeGroupId}`}
                  className="min-h-[44px] px-6 rounded-full bg-cocoa-900 text-cream-50 font-body font-bold text-[11px] tracking-[0.12em] uppercase inline-flex items-center justify-center hover:bg-cocoa-700 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700"
                >
                  {copy.primaryCtaLabel.replace("{size}", displaySize)}
                </Link>
              ) : null}
              {isSizeGuide ? (
                <Link
                  href={secondaryCta.href}
                  className="min-h-[44px] px-6 rounded-full border-[1.5px] border-cocoa-900 text-cocoa-900 font-body font-bold text-[11px] tracking-[0.12em] uppercase inline-flex items-center justify-center hover:bg-cocoa-900 hover:text-cream-50 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700"
                >
                  {secondaryCta.label}
                </Link>
              ) : (
                <a
                  href={secondaryCta.href}
                  className="min-h-[44px] px-6 rounded-full border-[1.5px] border-cocoa-900 text-cocoa-900 font-body font-bold text-[11px] tracking-[0.12em] uppercase inline-flex items-center justify-center hover:bg-cocoa-900 hover:text-cream-50 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700"
                >
                  {secondaryCta.label}
                </a>
              )}
            </div>

            {/* Footnote */}
            <p className="mt-4 font-body text-[12px] text-blush-700">
              {footnoteParts.length === 2 ? (
                <>
                  {footnoteParts[0]}
                  <Link
                    href={copy.sizeGuideHref}
                    className="underline underline-offset-4 hover:text-cocoa-900"
                  >
                    size guide
                  </Link>
                  {footnoteParts[1]}
                </>
              ) : (
                footnoteText
              )}
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
