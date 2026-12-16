"use client";

import * as React from "react";
import Image from "next/image";
import { X } from "lucide-react";
import { cropStyle } from "@/lib/catalog/image-crop";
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
  const dialogRef = React.useRef<HTMLDivElement>(null);
  const closeBtnRef = React.useRef<HTMLButtonElement>(null);
  const desktopScrollRef = React.useRef<HTMLDivElement>(null);
  const desktopPhotoRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const mobileScrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (open) {
      setActiveIdx(initialIndex);
    }
  }, [open, initialIndex]);

  const scrollToDesktopPhoto = React.useCallback(
    (idx: number, smooth = true) => {
      const target = desktopPhotoRefs.current[idx];
      if (!target) return;
      target.scrollIntoView({
        behavior:
          !smooth ||
          window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth",
        block: "start",
      });
    },
    []
  );

  React.useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const prevFocus = document.activeElement as HTMLElement | null;

    const raf = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
      scrollToDesktopPhoto(initialIndex, false);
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

      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        setActiveIdx((prev) => {
          const next = Math.min(images.length - 1, prev + 1);
          scrollToDesktopPhoto(next);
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

      if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        setActiveIdx((prev) => {
          const next = Math.max(0, prev - 1);
          scrollToDesktopPhoto(next);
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
  }, [open, initialIndex, images.length, onClose, returnTarget, scrollToDesktopPhoto]);

  // Update active thumbnail on desktop scroll
  React.useEffect(() => {
    if (!open || typeof IntersectionObserver === "undefined") return;
    const root = desktopScrollRef.current;
    if (!root) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idxAttr = entry.target.getAttribute("data-photo-idx");
            if (idxAttr !== null) {
              setActiveIdx(Number(idxAttr));
            }
          }
        }
      },
      { root, rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );

    for (const el of desktopPhotoRefs.current) {
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [open, images.length]);

  if (!open || images.length === 0) return null;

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
        className="fixed top-3 right-3 z-20 w-[44px] h-[44px] rounded-full bg-cream-50/90 border border-sand-300 text-cocoa-900 inline-flex items-center justify-center hover:bg-sand-100 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700"
      >
        <X size={20} aria-hidden="true" />
      </button>

      {/* Mobile top counter */}
      <div className="lg:hidden fixed top-4 left-4 z-20 px-3 py-1 rounded-pill bg-cream-50/90 border border-sand-300 text-[12px] font-medium text-cocoa-900 tabular-nums">
        {activeIdx + 1} / {images.length}
      </div>

      {/* Desktop: stacked full-width 4:5 photos + right thumbnail rail */}
      <div
        ref={desktopScrollRef}
        className="hidden lg:block flex-1 h-full overflow-y-auto space-y-2"
      >
        {images.map((img, idx) => (
          <div
            key={`${img.src}-full-${idx}`}
            ref={(el) => {
              desktopPhotoRefs.current[idx] = el;
            }}
            data-photo-idx={idx}
            onClick={onClose}
            className="relative w-full aspect-[4/5] overflow-hidden bg-sand-100 cursor-zoom-out"
          >
            <Image
              src={img.src}
              alt={img.alt}
              fill
              sizes="100vw"
              className="object-cover"
              style={cropStyle(img.focus, img.zoom)}
            />
          </div>
        ))}
      </div>

      {/* Desktop right thumbnail rail */}
      <div className="hidden lg:flex w-[88px] shrink-0 h-full overflow-y-auto border-l border-sand-300 py-16 px-1.5 flex-col items-center gap-2 bg-cream-50">
        {images.map((img, idx) => {
          const isCurrent = idx === activeIdx;
          return (
            <button
              key={`${img.src}-thumb-${idx}`}
              type="button"
              aria-label={`Jump to photo ${idx + 1} of ${images.length}`}
              aria-current={isCurrent ? "true" : undefined}
              onClick={() => {
                setActiveIdx(idx);
                scrollToDesktopPhoto(idx);
              }}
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
                style={cropStyle(img.focus, img.zoom)}
              />
            </button>
          );
        })}
      </div>

      {/* Phone/tablet: horizontal swipe with pinch-zoom */}
      <div
        ref={mobileScrollRef}
        onScroll={() => {
          const el = mobileScrollRef.current;
          if (!el || el.clientWidth === 0) return;
          const idx = Math.round(el.scrollLeft / el.clientWidth);
          if (idx >= 0 && idx < images.length && idx !== activeIdx) {
            setActiveIdx(idx);
          }
        }}
        className="lg:hidden flex-1 w-full h-full flex overflow-x-auto snap-x snap-mandatory"
      >
        {images.map((img, idx) => (
          <div
            key={`${img.src}-mfull-${idx}`}
            className="shrink-0 w-full h-full snap-start flex items-center justify-center"
            style={{ touchAction: "pinch-zoom" }}
          >
            <div className="relative w-full aspect-[4/5] overflow-hidden bg-sand-100">
              <Image
                src={img.src}
                alt={img.alt}
                fill
                sizes="100vw"
                className="object-cover"
                style={cropStyle(img.focus, img.zoom)}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
