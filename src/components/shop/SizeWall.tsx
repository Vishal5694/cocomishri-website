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

export function SizeWall() {
  const copy = shopPageContent.sizeWall;
  const chartReady = SIZE_CHART.ready === true && SIZE_CHART.sizes.length > 0;

  const [mode, setMode] = React.useState<"age" | "height">(
    chartReady ? "height" : "age",
  );
  const [gender, setGender] = React.useState<"girl" | "boy">("girl");
  const [selectedSize, setSelectedSize] = React.useState<string>("1–2Y");
  const [heightCm, setHeightCm] = React.useState<number>(81);
  const [isDragging, setIsDragging] = React.useState(false);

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
  const activeHeightCm =
    activeMode === "age" ? getApproxHeightCm(selectedSize) : heightCm;

  const matchedChartRow = React.useMemo(() => {
    if (activeMode !== "height" || !chartReady) return null;
    return (
      SIZE_CHART.sizes.find(
        (row) => activeHeightCm >= row.heightCm[0] && activeHeightCm <= row.heightCm[1],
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

  const updateHeightFromClientY = React.useCallback(
    (clientY: number) => {
      const el = doorInnerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const distFromBottom = rect.bottom - clientY;
      const rawCm = Math.round(distFromBottom / (rect.height / HEIGHT_SCALE_MAX_CM));
      const clamped = Math.max(MIN_HEIGHT_CM, Math.min(MAX_HEIGHT_CM, rawCm));
      setHeightCm(clamped);
    },
    [],
  );

  const handleSliderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activeMode !== "height") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updateHeightFromClientY(e.clientY);
  };

  const handleSliderPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || activeMode !== "height") return;
    updateHeightFromClientY(e.clientY);
  };

  const handleSliderPointerUp = () => {
    setIsDragging(false);
  };

  const handleSliderKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (activeMode !== "height") return;
    const step = e.shiftKey ? 5 : 1;
    if (e.key === "ArrowUp" || e.key === "ArrowRight") {
      e.preventDefault();
      setHeightCm((c) => Math.min(MAX_HEIGHT_CM, c + step));
    } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
      e.preventDefault();
      setHeightCm((c) => Math.max(MIN_HEIGHT_CM, c - step));
    } else if (e.key === "Home") {
      e.preventDefault();
      setHeightCm(MIN_HEIGHT_CM);
    } else if (e.key === "End") {
      e.preventDefault();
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
      const nextChip = SIZE_CHIPS[nextIdx];
      setSelectedSize(nextChip.label);
      const groupEl = e.currentTarget.parentElement;
      const nextBtn = groupEl?.children[nextIdx] as HTMLButtonElement | undefined;
      nextBtn?.focus();
    }
  };

  const footnoteParts = copy.footnote.split("size guide");

  return (
    <section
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
                    onClick={() => setMode("height")}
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
                      onClick={() => setSelectedSize(chip.label)}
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

              {/* Wall height marks */}
              {copy.markLabels.map((mark) => {
                const markBottom = Math.round(mark.cm * pxPerCm);
                return (
                  <div
                    key={mark.label}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 z-0"
                    style={{ bottom: markBottom }}
                  >
                    <div className="w-full h-[1.5px] bg-[#C9A898]" />
                    <span className="absolute left-3 bottom-1 font-heading italic text-[14px] text-blush-700 leading-none">
                      {mark.label}
                    </span>
                    <span className="absolute right-3 bottom-1 font-body font-extrabold text-[10.5px] text-cocoa-500 leading-none tabular-nums">
                      {copy.resultApproxPrefix} {mark.cm} cm
                    </span>
                  </div>
                );
              })}

              {/* Child figure (both gender SVGs stay mounted for 200ms crossfade) */}
              <div
                className={cn(
                  "pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 z-10",
                  !isDragging &&
                    "transition-[height] duration-300 ease-out motion-reduce:transition-none",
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

              {/* Height line + pill */}
              {activeMode === "height" ? (
                <div
                  role="slider"
                  tabIndex={0}
                  aria-label={copy.sliderAriaLabel}
                  aria-valuemin={MIN_HEIGHT_CM}
                  aria-valuemax={MAX_HEIGHT_CM}
                  aria-valuenow={activeHeightCm}
                  aria-valuetext={`${activeHeightCm} cm${matchedChartRow ? `, size ${matchedChartRow.label}` : ""}`}
                  onPointerDown={handleSliderPointerDown}
                  onPointerMove={handleSliderPointerMove}
                  onPointerUp={handleSliderPointerUp}
                  onPointerCancel={handleSliderPointerUp}
                  onKeyDown={handleSliderKeyDown}
                  className={cn(
                    "absolute inset-x-0 z-20 -mb-[22px] h-[44px] flex items-center cursor-ns-resize touch-none focus-visible:outline-2 focus-visible:outline-blush-700",
                    !isDragging &&
                      "transition-[bottom] duration-300 ease-out motion-reduce:transition-none",
                  )}
                  style={{ bottom: lineBottomPx }}
                >
                  <div className="w-full h-[3px] bg-cocoa-900 relative">
                    <span className="absolute right-3 bottom-2 rounded-full bg-cocoa-900 text-cream-50 font-body font-bold text-[12px] px-3 py-1 leading-none whitespace-nowrap tabular-nums">
                      {activeHeightCm} cm
                    </span>
                  </div>
                </div>
              ) : (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 z-20 transition-[bottom] duration-300 ease-out motion-reduce:transition-none"
                  style={{ bottom: lineBottomPx }}
                >
                  <div className="w-full h-[3px] bg-cocoa-900 relative">
                    <span className="absolute right-3 bottom-2 rounded-full bg-cocoa-900 text-cream-50 font-body font-bold text-[12px] px-3 py-1 leading-none whitespace-nowrap tabular-nums">
                      {copy.resultApproxPrefix} {activeHeightCm} cm
                    </span>
                  </div>
                </div>
              )}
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
              <a
                href={copy.secondaryCta.href}
                className="min-h-[44px] px-6 rounded-full border-[1.5px] border-cocoa-900 text-cocoa-900 font-body font-bold text-[11px] tracking-[0.12em] uppercase inline-flex items-center justify-center hover:bg-cocoa-900 hover:text-cream-50 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700"
              >
                {copy.secondaryCta.label}
              </a>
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
                copy.footnote
              )}
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
