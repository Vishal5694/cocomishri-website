"use client";

import * as React from "react";
import Image from "next/image";
import {
  cleanSampleTextV2,
  cropStyleV2,
  sharpSizesV2,
} from "@/lib/catalog/image-crop-v2";
import type { WearItForItem } from "@/lib/catalog/product-detail";
import { cn } from "@/lib/utils";

export function WearItForV2({ items }: { items?: readonly WearItForItem[] }) {
  const slides = React.useMemo(() => (items ? items.slice(0, 3) : []), [items]);
  const [active, setActive] = React.useState(0);
  const tabRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const baseId = React.useId();

  if (slides.length === 0) {
    return null;
  }

  const safeActive = active < slides.length ? active : 0;

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIndex: number | null = null;
    if (e.key === "ArrowRight") {
      nextIndex = (index + 1) % slides.length;
    } else if (e.key === "ArrowLeft") {
      nextIndex = (index - 1 + slides.length) % slides.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = slides.length - 1;
    }
    if (nextIndex !== null) {
      e.preventDefault();
      setActive(nextIndex);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <section
      aria-label="Wear it for"
      className="w-full mt-[56px] lg:mt-[96px]"
    >
      <div className="max-w-[1320px] mx-auto px-6 lg:px-10">
        <div className="bg-sand-100 rounded-[4px] overflow-hidden grid grid-cols-1 lg:grid-cols-2">
          {/* Left: stacked 4:5 photos, max 640px tall on desktop */}
          <div className="relative w-full aspect-[4/5] lg:max-h-[640px] overflow-hidden bg-sand-100">
            {slides.map((item, idx) => {
              const isActive = idx === safeActive;
              return (
                <div
                  key={`${item.occasion}-${idx}`}
                  aria-hidden={!isActive}
                  className={cn(
                    "absolute inset-0 transition-opacity duration-500 ease-out motion-reduce:transition-none",
                    isActive ? "opacity-100 z-10" : "opacity-0 z-0"
                  )}
                >
                  <Image
                    src={item.image.src}
                    alt={item.image.alt}
                    fill
                    sizes={sharpSizesV2(640, item.image.zoom)}
                    loading={idx === 0 ? "eager" : "lazy"}
                    className="object-cover"
                    style={cropStyleV2(item.image.focus, item.image.zoom, {
                      x: 50,
                      y: 30,
                    })}
                  />
                </div>
              );
            })}
          </div>

          {/* Right: top-aligned tabs + occasion copy */}
          <div className="py-[32px] pb-[48px] px-[24px] lg:py-[56px] lg:px-[56px] flex flex-col justify-start">
            <div
              role="tablist"
              aria-label="Occasions"
              className="flex items-center justify-between lg:justify-start gap-[8px] lg:gap-[36px] overflow-x-auto whitespace-nowrap mb-[36px] lg:mb-[64px]"
            >
              {slides.map((item, idx) => {
                const isActive = idx === safeActive;
                const tabId = `${baseId}-tab-${idx}`;
                const panelId = `${baseId}-panel-${idx}`;
                return (
                  <button
                    key={tabId}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    id={tabId}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={panelId}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => setActive(idx)}
                    onKeyDown={(e) => handleKeyDown(e, idx)}
                    className={cn(
                      "min-h-[44px] inline-flex items-end pb-[10px] shrink-0 font-body font-semibold text-[10.5px] lg:text-[11px] tracking-[0.1em] lg:tracking-[0.18em] uppercase border-b-[1.5px] transition-colors duration-200 motion-reduce:transition-none cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2",
                      isActive
                        ? "text-cocoa-900 border-cocoa-900"
                        : "text-cocoa-700 border-sand-300 hover:text-cocoa-900"
                    )}
                  >
                    {cleanSampleTextV2(item.occasion)}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 grid-rows-1">
              {slides.map((item, idx) => {
                const isActive = idx === safeActive;
                const tabId = `${baseId}-tab-${idx}`;
                const panelId = `${baseId}-panel-${idx}`;
                return (
                  <div
                    key={panelId}
                    id={panelId}
                    role="tabpanel"
                    aria-labelledby={tabId}
                    aria-hidden={!isActive}
                    className={cn(
                      "[grid-area:1/1] transition-opacity duration-[250ms] ease-out motion-reduce:transition-none",
                      isActive
                        ? "opacity-100 z-10"
                        : "opacity-0 z-0 pointer-events-none"
                    )}
                  >
                    <p className="font-body font-semibold text-[11px] tracking-[0.18em] uppercase text-blush-700 mb-[14px]">
                      Wear it for
                    </p>
                    <h2 className="font-heading font-normal text-[30px] lg:text-[40px] leading-[1.1] text-cocoa-900 mb-[16px]">
                      {cleanSampleTextV2(item.occasion)}
                    </h2>
                    <p className="font-body font-normal text-[16px] lg:text-[17px] leading-[1.65] text-cocoa-700 max-w-[440px]">
                      {cleanSampleTextV2(item.line)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
