"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { shopPageContent } from "@/content/pages/shop";
import { slugifyType, type CategorySlug } from "@/lib/catalog/taxonomy";
import { cn } from "@/lib/utils";

interface ShopCategoriesProps {
  counts: Record<CategorySlug, number>;
}

const MINOR_TICKS_CM = [
  10, 20, 30, 40, 60, 70, 80, 90, 100, 120, 130, 140,
] as const;

export function ShopCategories({ counts }: ShopCategoriesProps) {
  const {
    eyebrow,
    headingPrefix,
    headingItalic,
    phoneCaption,
    piecesSingular,
    piecesPlural,
    rulerMarks,
    panels,
  } = shopPageContent.categories;

  const [activeSlug, setActiveSlug] = React.useState<CategorySlug>("baby");
  const activeSlugRef = React.useRef<CategorySlug>(activeSlug);
  activeSlugRef.current = activeSlug;
  const openedThisGestureRef = React.useRef<CategorySlug | null>(null);
  const clearGestureTimerRef = React.useRef<number | null>(null);

  const openPanelFromTouch = (clientX: number, clientY: number) => {
    const el = document
      .elementFromPoint(clientX, clientY)
      ?.closest<HTMLElement>("[data-panel-slug]");
    const slug = el?.dataset.panelSlug as CategorySlug | undefined;
    if (slug && slug !== activeSlugRef.current) {
      openedThisGestureRef.current = slug;
      activeSlugRef.current = slug;
      setActiveSlug(slug);
      try {
        navigator.vibrate?.(8);
      } catch {
        // Ignore if vibrate is unavailable
      }
    }
  };

  const scheduleClearGesture = () => {
    if (clearGestureTimerRef.current !== null) {
      window.clearTimeout(clearGestureTimerRef.current);
    }
    clearGestureTimerRef.current = window.setTimeout(() => {
      openedThisGestureRef.current = null;
      clearGestureTimerRef.current = null;
    }, 50);
  };

  return (
    <section
      aria-labelledby="shop-categories-heading"
      className="bg-cream-50 py-[32px] px-[16px] lg:py-[56px] lg:px-[48px]"
    >
      <div className="max-w-[1440px] mx-auto">
        <p className="font-body font-bold text-[11px] tracking-[0.18em] uppercase text-blush-700">
          {eyebrow}
        </p>
        <h2
          id="shop-categories-heading"
          className="mt-2 font-heading font-medium text-[30px] lg:text-[44px] leading-[1.08] text-cocoa-900"
          style={{ fontVariationSettings: '"SOFT" 75' }}
        >
          {headingPrefix}
          <em className="italic text-blush-700">{headingItalic}</em>
        </h2>

        {/* Height ruler + expanding panels chart */}
        <div
          className="mt-[28px] lg:mt-[56px] grid grid-cols-[44px_1fr] gap-[10px] lg:grid-cols-[86px_1fr] lg:gap-[18px] h-[var(--cm-chart-h)] [--cm-chart-h:500px] lg:[--cm-chart-h:560px]"
        >
          {/* RULER COLUMN */}
          <div
            aria-hidden="true"
            className="relative h-full border-r-2 border-sand-300 select-none"
          >
            {/* Minor ticks every 10 cm */}
            {MINOR_TICKS_CM.map((cm) => (
              <span
                key={cm}
                className="absolute right-0 w-[8px] lg:w-[14px] h-[1px] bg-[#D9C3AE]"
                style={{ bottom: `${(cm / 150) * 100}%` }}
              />
            ))}

            {/* Major ticks (Birth, 12M, 5Y, 12Y) */}
            {rulerMarks.map((mark) => {
              const isTop = mark.cm === 150;
              return (
                <div
                  key={mark.label}
                  className="absolute left-0 right-0"
                  style={{ bottom: `${(mark.cm / 150) * 100}%` }}
                >
                  <div className="w-full h-[2px] bg-blush-700" />
                  <span
                    className={cn(
                      "absolute right-1.5 lg:right-2 font-body font-bold text-[10px] lg:text-[12px] tracking-[0.08em] uppercase text-blush-700 whitespace-nowrap",
                      isTop ? "top-1.5" : "bottom-1.5",
                    )}
                  >
                    {mark.label}
                  </span>
                  <span
                    className={cn(
                      "hidden lg:block absolute right-2 font-body text-[10.5px] text-cocoa-500 whitespace-nowrap",
                      isTop ? "top-6" : "top-1.5",
                    )}
                  >
                    {mark.note}
                  </span>
                </div>
              );
            })}
          </div>

          {/* PANELS + DASHED GUIDE LINES */}
          <div
            className="relative h-full flex items-end gap-[6px] lg:gap-[10px] touch-pan-y"
            onPointerDown={(e) => {
              if (e.pointerType !== "touch") return;
              if (clearGestureTimerRef.current !== null) {
                window.clearTimeout(clearGestureTimerRef.current);
                clearGestureTimerRef.current = null;
              }
              openedThisGestureRef.current = null;
              openPanelFromTouch(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (e.pointerType !== "touch") return;
              openPanelFromTouch(e.clientX, e.clientY);
            }}
            onPointerUp={(e) => {
              if (e.pointerType !== "touch") return;
              scheduleClearGesture();
            }}
            onPointerCancel={(e) => {
              if (e.pointerType !== "touch") return;
              scheduleClearGesture();
            }}
          >
            {/* Dashed guide lines across the panel area (except Birth) */}
            {rulerMarks
              .filter((m) => m.cm > 50)
              .map((mark) => (
                <div
                  key={mark.label}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 right-0 z-0 border-t-[1.5px] border-dashed border-sand-300"
                  style={{ bottom: `${(mark.cm / 150) * 100}%` }}
                />
              ))}

            {panels.map((panel) => {
              const isOpen = activeSlug === panel.slug;
              const count = counts[panel.slug] ?? 0;
              const countText = `${count} ${count === 1 ? piecesSingular : piecesPlural}`;

              return (
                <div
                  key={panel.slug}
                  data-panel-slug={panel.slug}
                  onMouseEnter={() => setActiveSlug(panel.slug)}
                  onFocus={() => setActiveSlug(panel.slug)}
                  className={cn(
                    "relative z-10 min-w-0 rounded-[16px] lg:rounded-[22px] overflow-hidden bg-sand-100 transition-[flex] duration-500 ease-out motion-reduce:transition-none",
                    isOpen ? "flex-[3.2]" : "flex-1",
                  )}
                  style={{
                    height: `calc(${panel.cm / 150} * var(--cm-chart-h))`,
                  }}
                >
                  {/* Photo */}
                  <Image
                    src={panel.photo}
                    alt={panel.alt}
                    fill
                    sizes="(min-width: 1024px) 40vw, 60vw"
                    className={cn(
                      "object-cover transition-transform duration-500 ease-out motion-reduce:transition-none",
                      isOpen ? "scale-[1.04] motion-reduce:scale-100" : "scale-100",
                    )}
                  />

                  {/* Bottom gradient */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(to top, rgba(46,22,3,0.82) 0%, rgba(46,22,3,0.28) 55%, rgba(46,22,3,0.12) 100%)",
                    }}
                  />

                  {/* Full-card link (on touch, opening a closed panel does not navigate) */}
                  <Link
                    href={`/collections/${panel.slug}`}
                    onClick={(e) => {
                      if (openedThisGestureRef.current === panel.slug) {
                        e.preventDefault();
                        openedThisGestureRef.current = null;
                      }
                    }}
                    aria-label={`${panel.name}, ${panel.ageLine}`}
                    className="absolute inset-0 z-10 focus-visible:outline-2 focus-visible:outline-blush-500 focus-visible:outline-offset-[-2px]"
                  />

                  {/* Top badges */}
                  <div className="pointer-events-none absolute top-3 left-3 right-3 z-20 flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "rounded-full bg-cream-50 px-2.5 py-1 font-body font-bold text-[10px] lg:text-[11px] tracking-[0.06em] uppercase text-cocoa-900 whitespace-nowrap",
                        !isOpen && "hidden sm:inline-flex",
                      )}
                    >
                      {panel.badge}
                    </span>

                    {isOpen ? (
                      <span className="hidden lg:inline-flex ml-auto rounded-full bg-[rgba(252,248,242,0.18)] border border-[rgba(252,248,242,0.5)] backdrop-blur-[6px] px-2.5 py-1 font-body font-bold text-[10px] lg:text-[11px] tracking-[0.06em] uppercase text-cream-50 whitespace-nowrap tabular-nums">
                        {countText}
                      </span>
                    ) : null}
                  </div>

                  {/* CLOSED STATE: vertical name + ↑ */}
                  {!isOpen ? (
                    <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex flex-col items-center gap-1.5 text-cream-50">
                      <span
                        aria-hidden="true"
                        className="text-[14px] text-blush-500 leading-none"
                      >
                        ↑
                      </span>
                      <span
                        className="font-heading font-normal text-[22px] lg:text-[28px] leading-none tracking-[0.02em] whitespace-nowrap"
                        style={{
                          writingMode: "vertical-rl",
                          transform: "rotate(180deg)",
                        }}
                      >
                        {panel.name}
                      </span>
                    </div>
                  ) : (
                    /* OPEN STATE: age line, name + →, frosted type chips */
                    <div className="pointer-events-none absolute inset-x-3 bottom-3 lg:inset-x-5 lg:bottom-5 z-20">
                      <p className="font-body font-bold text-[10.5px] lg:text-[11px] tracking-[0.12em] uppercase text-cream-50/85">
                        {panel.ageLine}
                      </p>
                      <p className="mt-0.5 font-heading font-normal text-[22px] lg:text-[30px] leading-tight text-cream-50 flex items-center gap-2">
                        <span>{panel.name}</span>
                        <span aria-hidden="true" className="text-blush-500">
                          →
                        </span>
                      </p>
                      <div className="pointer-events-auto mt-2.5 flex flex-wrap gap-1.5">
                        {panel.chips.map((chip, idx) => (
                          <Link
                            key={chip}
                            href={`/collections/${panel.slug}?type=${slugifyType(chip)}`}
                            className={cn(
                              "min-h-[32px] lg:min-h-[34px] px-2.5 lg:px-3 rounded-full bg-[rgba(252,248,242,0.18)] border border-[rgba(252,248,242,0.5)] backdrop-blur-[6px] font-body font-bold text-[10.5px] lg:text-[11.5px] text-cream-50 inline-flex items-center hover:bg-cream-50 hover:text-cocoa-900 transition-colors",
                              idx >= 2 && "hidden lg:inline-flex",
                            )}
                          >
                            {chip}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Phone height note under the chart */}
        <p className="lg:hidden mt-3 font-body text-[12px] text-cocoa-500">
          {phoneCaption}
        </p>
      </div>
    </section>
  );
}
