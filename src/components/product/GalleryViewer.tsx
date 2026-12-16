"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { ProductImage } from "@/lib/catalog/product-detail";
import { cn } from "@/lib/utils";

interface GalleryViewerProps {
  open: boolean;
  images: readonly ProductImage[];
  initialIndex: number;
  onClose: () => void;
  returnTarget?: HTMLElement | null;
}

export function GalleryViewer({
  open,
  images,
  initialIndex,
  onClose,
  returnTarget,
}: GalleryViewerProps) {
  const [activeIdx, setActiveIdx] = React.useState(initialIndex);
  const [zoomed, setZoomed] = React.useState(false);
  const [origin, setOrigin] = React.useState<{ x: number; y: number }>({
    x: 50,
    y: 50,
  });

  const dialogRef = React.useRef<HTMLDivElement>(null);
  const closeBtnRef = React.useRef<HTMLButtonElement>(null);
  const mobileScrollRef = React.useRef<HTMLDivElement>(null);

  // Mobile double-tap + drag-pan refs
  const lastTapTimeRef = React.useRef<number>(0);
  const touchStartRef = React.useRef<{ x: number; y: number } | null>(null);
  const touchMovedRef = React.useRef(false);
  const dragOriginStartRef = React.useRef<{ x: number; y: number }>({
    x: 50,
    y: 50,
  });

  React.useEffect(() => {
    if (open) {
      setActiveIdx(initialIndex);
      setZoomed(false);
      setOrigin({ x: 50, y: 50 });
    }
  }, [open, initialIndex]);

  const selectPhoto = React.useCallback(
    (nextIdx: number) => {
      if (images.length === 0) return;
      const wrapped = (nextIdx + images.length) % images.length;
      setActiveIdx(wrapped);
      setZoomed(false);
      setOrigin({ x: 50, y: 50 });
      if (mobileScrollRef.current) {
        mobileScrollRef.current.scrollTo({
          left: wrapped * mobileScrollRef.current.clientWidth,
          behavior: "smooth",
        });
      }
    },
    [images.length]
  );

  React.useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const prevFocus = document.activeElement as HTMLElement | null;

    const raf = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
      if (mobileScrollRef.current) {
        mobileScrollRef.current.scrollTo({
          left: initialIndex * mobileScrollRef.current.clientWidth,
          behavior: "auto",
        });
      }
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIdx((prev) => {
          const next = (prev + 1) % images.length;
          setZoomed(false);
          setOrigin({ x: 50, y: 50 });
          if (mobileScrollRef.current) {
            mobileScrollRef.current.scrollTo({
              left: next * mobileScrollRef.current.clientWidth,
              behavior: "smooth",
            });
          }
          return next;
        });
        return;
      }

      if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIdx((prev) => {
          const next = (prev - 1 + images.length) % images.length;
          setZoomed(false);
          setOrigin({ x: 50, y: 50 });
          if (mobileScrollRef.current) {
            mobileScrollRef.current.scrollTo({
              left: next * mobileScrollRef.current.clientWidth,
              behavior: "smooth",
            });
          }
          return next;
        });
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      window.cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
      (returnTarget ?? prevFocus)?.focus?.({ preventScroll: true });
    };
  }, [open, initialIndex, images.length, onClose, returnTarget]);

  if (!open || images.length === 0) return null;

  const safeIdx = activeIdx < images.length ? activeIdx : 0;
  const activeImg = images[safeIdx];

  const computePercent = (
    clientX: number,
    clientY: number,
    rect: DOMRect
  ) => ({
    x: Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100)),
    y: Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100)),
  });

  const handleDesktopPhotoClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (zoomed) {
      setZoomed(false);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    setOrigin(computePercent(e.clientX, e.clientY, rect));
    setZoomed(true);
  };

  const handleDesktopMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!zoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setOrigin(computePercent(e.clientX, e.clientY, rect));
  };

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Product photo gallery"
      className="fixed inset-0 z-50 bg-cream-50 flex flex-col lg:flex-row"
    >
      {/* Top close button (shared desktop & mobile) */}
      <button
        ref={closeBtnRef}
        type="button"
        aria-label="Close photo gallery"
        onClick={onClose}
        className="fixed top-3 right-3 z-30 w-[44px] h-[44px] rounded-full bg-cream-50/90 border border-sand-300 text-cocoa-900 inline-flex items-center justify-center hover:bg-sand-100 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700"
      >
        <X size={20} aria-hidden="true" />
      </button>

      {/* Mobile top counter */}
      <div className="lg:hidden fixed top-4 left-4 z-30 px-3 py-1 rounded-pill bg-cream-50/90 border border-sand-300 text-[12px] font-medium text-cocoa-900 tabular-nums">
        {safeIdx + 1} / {images.length}
      </div>

      {/* Desktop: fit-first, click-to-zoom single photo */}
      <div className="hidden lg:flex relative flex-1 h-full items-center justify-center p-6 overflow-hidden">
        <div
          onClick={handleDesktopPhotoClick}
          onMouseMove={handleDesktopMouseMove}
          className={cn(
            "relative w-full h-[calc(100vh-48px)] max-w-[calc(100vw-160px)] overflow-hidden flex items-center justify-center select-none",
            zoomed ? "cursor-zoom-out" : "cursor-zoom-in"
          )}
        >
          <Image
            key={`${activeImg.src}-${safeIdx}`}
            src={activeImg.src}
            alt={activeImg.alt}
            fill
            priority
            sizes="100vw"
            className="object-contain motion-reduce:transition-none"
            style={{
              transform: zoomed ? "scale(2.5)" : "scale(1)",
              transformOrigin: `${origin.x}% ${origin.y}%`,
              transition:
                "transform 180ms ease-out, transform-origin 120ms ease-out",
            }}
          />
        </div>

        {images.length > 1 ? (
          <>
            <button
              type="button"
              aria-label="Previous photo"
              onClick={() => selectPhoto(safeIdx - 1)}
              className="absolute left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-paper/90 border border-sand-300 text-cocoa-900 shadow-sm inline-flex items-center justify-center hover:bg-cream-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700"
            >
              <ChevronLeft size={20} aria-hidden="true" />
            </button>

            <button
              type="button"
              aria-label="Next photo"
              onClick={() => selectPhoto(safeIdx + 1)}
              className="absolute right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-paper/90 border border-sand-300 text-cocoa-900 shadow-sm inline-flex items-center justify-center hover:bg-cream-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700"
            >
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          </>
        ) : null}

        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 text-[12px] text-cocoa-700 tabular-nums pointer-events-none">
          {safeIdx + 1} / {images.length}
        </div>
      </div>

      {/* Desktop right thumbnail rail */}
      <div className="hidden lg:flex w-[88px] shrink-0 h-full overflow-y-auto border-l border-sand-300 py-16 px-1.5 flex-col items-center gap-2 bg-cream-50">
        {images.map((img, idx) => {
          const isCurrent = idx === safeIdx;
          return (
            <button
              key={`${img.src}-thumb-${idx}`}
              type="button"
              aria-label={`View photo ${idx + 1} of ${images.length}`}
              aria-current={isCurrent ? "true" : undefined}
              onClick={() => selectPhoto(idx)}
              className={cn(
                "relative w-[76px] aspect-[4/5] shrink-0 overflow-hidden bg-sand-100 cursor-pointer transition-opacity",
                isCurrent
                  ? "border-[1.5px] border-cocoa-900 opacity-100"
                  : "border border-sand-300 opacity-70 hover:opacity-100"
              )}
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                sizes="76px"
                className="object-cover"
              />
            </button>
          );
        })}
      </div>

      {/* Phone/tablet: horizontal swipe in fit mode; double-tap 2.5x zoom + drag pan */}
      <div
        ref={mobileScrollRef}
        onScroll={() => {
          if (zoomed) return;
          const el = mobileScrollRef.current;
          if (!el || el.clientWidth === 0) return;
          const idx = Math.round(el.scrollLeft / el.clientWidth);
          if (idx >= 0 && idx < images.length && idx !== safeIdx) {
            setActiveIdx(idx);
          }
        }}
        className={cn(
          "lg:hidden flex-1 w-full h-full flex snap-x snap-mandatory",
          zoomed ? "overflow-hidden" : "overflow-x-auto"
        )}
      >
        {images.map((img, idx) => {
          const isCurrent = idx === safeIdx;
          return (
            <div
              key={`${img.src}-mfull-${idx}`}
              className="relative shrink-0 w-full h-full snap-start flex items-center justify-center p-4 overflow-hidden"
              style={{ touchAction: zoomed ? "none" : "pan-x pinch-zoom" }}
              onTouchStart={(e) => {
                if (e.touches.length !== 1) return;
                const t = e.touches[0];
                touchStartRef.current = { x: t.clientX, y: t.clientY };
                touchMovedRef.current = false;
                dragOriginStartRef.current = origin;
              }}
              onTouchMove={(e) => {
                if (e.touches.length !== 1 || !touchStartRef.current) return;
                const t = e.touches[0];
                const dx = t.clientX - touchStartRef.current.x;
                const dy = t.clientY - touchStartRef.current.y;
                if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
                  touchMovedRef.current = true;
                }
                if (zoomed && isCurrent) {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const deltaXPercent = (dx / rect.width) * 100;
                  const deltaYPercent = (dy / rect.height) * 100;
                  setOrigin({
                    x: Math.max(
                      0,
                      Math.min(100, dragOriginStartRef.current.x - deltaXPercent)
                    ),
                    y: Math.max(
                      0,
                      Math.min(100, dragOriginStartRef.current.y - deltaYPercent)
                    ),
                  });
                }
              }}
              onTouchEnd={(e) => {
                if (touchMovedRef.current || e.changedTouches.length !== 1) {
                  return;
                }
                const now = Date.now();
                if (now - lastTapTimeRef.current < 300) {
                  lastTapTimeRef.current = 0;
                  if (zoomed) {
                    setZoomed(false);
                    setOrigin({ x: 50, y: 50 });
                  } else {
                    const t = e.changedTouches[0];
                    const rect = e.currentTarget.getBoundingClientRect();
                    setOrigin(computePercent(t.clientX, t.clientY, rect));
                    setZoomed(true);
                  }
                } else {
                  lastTapTimeRef.current = now;
                }
              }}
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                sizes="100vw"
                className="object-contain motion-reduce:transition-none"
                style={{
                  transform: isCurrent && zoomed ? "scale(2.5)" : "scale(1)",
                  transformOrigin: `${origin.x}% ${origin.y}%`,
                  transition: "transform 180ms ease-out",
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
