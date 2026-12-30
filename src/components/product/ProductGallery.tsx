"use client";

import * as React from "react";
import Image from "next/image";
import { cropStyle } from "@/lib/catalog/image-crop";
import type { ProductImage } from "@/lib/catalog/product-detail";
import { cn } from "@/lib/utils";

interface ProductGalleryProps {
  images: readonly ProductImage[];
  productName: string;
  onOpenViewer: (index: number, target: HTMLElement | null) => void;
}

export function ProductGallery({
  images,
  productName,
  onOpenViewer,
}: ProductGalleryProps) {
  const carouselRef = React.useRef<HTMLDivElement>(null);
  const scrollLeftAtDownRef = React.useRef<number | null>(null);
  const [activeIdx, setActiveIdx] = React.useState(0);

  const mainImage = images[0];
  const extraImages = images.slice(1);

  const handleScroll = () => {
    const el = carouselRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx >= 0 && idx < images.length && idx !== activeIdx) {
      setActiveIdx(idx);
    }
  };

  const scrollToSlide = (idx: number) => {
    const el = carouselRef.current;
    if (!el) return;
    const reduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    el.scrollTo({
      left: idx * el.clientWidth,
      behavior: reduced ? "auto" : "smooth",
    });
    setActiveIdx(idx);
  };

  return (
    <>
      {/* Phone (< lg): full-width swipe carousel + counter + dots */}
      <div className="lg:hidden">
        <div className="relative">
          <div
            ref={carouselRef}
            onScroll={handleScroll}
            onPointerDown={() => {
              scrollLeftAtDownRef.current = carouselRef.current?.scrollLeft ?? 0;
            }}
            role="region"
            aria-label={`${productName} photos`}
            className="flex overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden rounded-[14px] bg-cream-50 touch-pan-x touch-pan-y overscroll-x-contain"
          >
            {images.map((img, i) => (
              <button
                key={`${img.src}-${i}`}
                type="button"
                aria-label={`View ${productName} photo ${i + 1} of ${images.length}`}
                onClick={(e) => {
                  const downScroll = scrollLeftAtDownRef.current;
                  scrollLeftAtDownRef.current = null;
                  if (
                    downScroll !== null &&
                    Math.abs((carouselRef.current?.scrollLeft ?? 0) - downScroll) > 8
                  ) {
                    return;
                  }
                  onOpenViewer(i, e.currentTarget);
                }}
                className="relative w-full shrink-0 snap-start aspect-[4/5] overflow-hidden bg-cream-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700"
              >
                <Image
                  src={img.src}
                  alt={img.alt || productName}
                  fill
                  priority={i === 0}
                  loading={i === 0 ? "eager" : "lazy"}
                  sizes="94vw"
                  className="object-cover"
                  style={cropStyle(img.focus, img.zoom)}
                />
              </button>
            ))}
          </div>

          {images.length > 1 ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-3 right-3 z-10 rounded-full bg-cream-50/90 px-2.5 py-1 font-body font-bold text-[11px] text-cocoa-900 tabular-nums shadow-sm"
            >
              {activeIdx + 1} / {images.length}
            </span>
          ) : null}
        </div>

        {images.length > 1 ? (
          <div className="mt-1 flex items-center justify-center gap-0">
            {images.map((_, idx) => {
              const active = idx === activeIdx;
              return (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Photo ${idx + 1} of ${images.length}`}
                  aria-pressed={active}
                  onClick={() => scrollToSlide(idx)}
                  className="w-6 h-6 inline-flex items-center justify-center cursor-pointer"
                >
                  <span
                    className={cn(
                      "w-[6px] h-[6px] rounded-full transition-colors",
                      active ? "bg-cocoa-900" : "bg-sand-300",
                    )}
                  />
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

      {/* Desktop Column 1: sticky main photo */}
      <div className="hidden lg:block lg:self-stretch">
        {mainImage ? (
          <button
            type="button"
            aria-label={`Zoom ${productName} main photo`}
            onClick={(e) => onOpenViewer(0, e.currentTarget)}
            className="sticky top-[84px] block w-full h-[calc(100vh-96px)] rounded-[14px] overflow-hidden bg-cream-50 cursor-zoom-in focus-visible:outline-2 focus-visible:outline-blush-700"
          >
            <Image
              src={mainImage.src}
              alt={mainImage.alt || productName}
              fill
              priority
              sizes="(min-width: 1280px) 34vw, 32vw"
              className="object-cover"
              style={cropStyle(mainImage.focus, mainImage.zoom)}
            />
          </button>
        ) : null}
      </div>

      {/* Desktop Column 2: scrolling column of extra photos */}
      <div className="hidden lg:flex flex-col gap-[8px]">
        {extraImages.map((img, i) => (
          <button
            key={`${img.src}-${i + 1}`}
            type="button"
            aria-label={`Zoom ${productName} photo ${i + 2}`}
            onClick={(e) => onOpenViewer(i + 1, e.currentTarget)}
            className="relative block w-full aspect-[4/5] rounded-[14px] overflow-hidden bg-cream-50 cursor-zoom-in focus-visible:outline-2 focus-visible:outline-blush-700"
          >
            <Image
              src={img.src}
              alt={img.alt || productName}
              fill
              loading="lazy"
              sizes="(min-width: 1280px) 34vw, 32vw"
              className="object-cover"
              style={cropStyle(img.focus, img.zoom)}
            />
          </button>
        ))}
      </div>
    </>
  );
}
