"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { asset } from "@/lib/asset";
import { categories } from "@/lib/catalog/pdp-extras";

export function ShopByCategory() {
  const trackRef = React.useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = React.useState(false);
  const [canNext, setCanNext] = React.useState(false);

  const updateButtons = React.useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  React.useEffect(() => {
    updateButtons();
    window.addEventListener("resize", updateButtons);
    return () => window.removeEventListener("resize", updateButtons);
  }, [updateButtons]);

  const scrollByPage = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const reduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    el.scrollBy({
      left: direction * el.clientWidth,
      behavior: reduced ? "auto" : "smooth",
    });
  };

  return (
    <section
      aria-labelledby="shop-by-little-ones-heading"
      className="w-full bg-cream-50 pt-[48px] pb-[56px] lg:pt-[72px] lg:pb-[80px]"
    >
      <div className="max-w-[1400px] mx-auto px-6 lg:px-14">
        <div className="flex items-end lg:items-center justify-between gap-[12px] lg:gap-[20px] mb-[28px]">
          <h2
            id="shop-by-little-ones-heading"
            className="font-heading font-normal text-[26px] lg:text-[32px] leading-[1.15] text-cocoa-900 lg:whitespace-nowrap"
          >
            Shop by little ones
          </h2>
          <span
            aria-hidden="true"
            className="hidden lg:block flex-1 h-px bg-sand-300"
          />
          <Link
            href="/shop"
            className="shrink-0 font-body font-semibold text-[11px] tracking-[0.14em] uppercase text-cocoa-900 underline underline-offset-4 hover:text-blush-700"
          >
            VIEW ALL
          </Link>
        </div>

        <div className="relative">
          {canPrev ? (
            <button
              type="button"
              aria-label="Scroll categories left"
              onClick={() => scrollByPage(-1)}
              className="hidden lg:inline-flex items-center justify-center absolute -left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-paper border border-sand-300 text-cocoa-900 shadow-sm hover:bg-cream-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700"
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
          ) : null}

          <div
            ref={trackRef}
            onScroll={updateButtons}
            className="flex gap-[8px] overflow-x-auto snap-x snap-mandatory pb-2"
          >
            {categories.map((cat) => (
              <Link
                key={cat.href}
                href={cat.href}
                className="group relative shrink-0 w-[39vw] sm:w-[28vw] lg:w-[calc((100%-40px)/6)] aspect-[3/4] snap-start overflow-hidden bg-sand-100 focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
              >
                {cat.image ? (
                  <Image
                    src={cat.image}
                    alt={cat.label}
                    fill
                    sizes="(max-width: 639px) 40vw, (max-width: 1023px) 28vw, 220px"
                    loading="lazy"
                    style={{ objectPosition: "50% 30%" }}
                    className="object-cover transition-transform duration-400 ease-out lg:group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:lg:group-hover:scale-100"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-sand-100">
                    <Image
                      src={asset("/brand/mascot.svg")}
                      alt={cat.label}
                      width={72}
                      height={72}
                      className="w-16 h-16 object-contain opacity-80"
                    />
                  </div>
                )}

                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%] bg-gradient-to-t from-cocoa-900/55 to-transparent"
                />

                <span className="absolute inset-x-3 bottom-[18px] text-center font-body font-semibold text-[12px] tracking-[0.14em] uppercase text-cream-50 underline underline-offset-4">
                  {cat.label}
                </span>
              </Link>
            ))}
          </div>

          {canNext ? (
            <button
              type="button"
              aria-label="Scroll categories right"
              onClick={() => scrollByPage(1)}
              className="hidden lg:inline-flex items-center justify-center absolute -right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-paper border border-sand-300 text-cocoa-900 shadow-sm hover:bg-cream-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700"
            >
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
