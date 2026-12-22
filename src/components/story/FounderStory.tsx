"use client";

import * as React from "react";
import Image from "next/image";
import { asset } from "@/lib/asset";
import { getBrandHex } from "@/lib/brand-colors";
import {
  FAMILY_STORY_COPY,
  type FamilyMember,
  type FounderTint,
} from "@/lib/story/family";
import { cn } from "@/lib/utils";

interface FounderStoryProps {
  members: readonly FamilyMember[];
  signatureFontClass: string;
}

const TINT_HEX: Record<FounderTint, string> = {
  "blush-100": getBrandHex("blush-100"),
  "sage-100": getBrandHex("sage-100"),
  "sand-100": getBrandHex("sand-100"),
  "caramel-100": getBrandHex("caramel-100"),
};

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function FounderStory({
  members,
  signatureFontClass,
}: FounderStoryProps) {
  const founders = React.useMemo(
    () => members.filter((m) => m.group === "founders"),
    [members],
  );
  const [activeIndex, setActiveIndex] = React.useState(0);
  const touchStartX = React.useRef<number | null>(null);

  const total = founders.length;
  if (total === 0) return null;

  const current = founders[activeIndex] ?? founders[0];
  const hasPhoto = Boolean(current.photo);
  const tintHex = TINT_HEX[current.tint ?? "blush-100"];

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const dx = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < 40) return;
    if (dx < 0) goNext();
    else goPrev();
  };

  const counterText = `${FAMILY_STORY_COPY.eyebrow} · ${pad2(activeIndex + 1)} / ${pad2(total)}`;
  const slideLabel = `${activeIndex + 1} of ${total}: ${current.name}, ${current.role}`;

  return (
    <section
      role="region"
      aria-roledescription="carousel"
      aria-label={FAMILY_STORY_COPY.carouselAria}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full overflow-hidden lg:min-h-[720px] lg:max-h-[860px] flex items-stretch focus-visible:outline-2 focus-visible:outline-cocoa-900 focus-visible:outline-offset-[-4px]"
    >
      <style>{`
        @keyframes cm-sig-reveal {
          from { clip-path: inset(0 100% 0 0); }
          to { clip-path: inset(0 0 0 0); }
        }
        @keyframes cm-polaroid-drop {
          from { opacity: 0; transform: translateY(-8px) rotate(3deg); }
          to { opacity: 1; transform: translateY(0) rotate(3deg); }
        }
        @keyframes cm-card-fade {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .cm-sig-reveal {
          animation: cm-sig-reveal 700ms cubic-bezier(0.22, 0.61, 0.36, 1) both;
        }
        .cm-polaroid-drop {
          animation: cm-polaroid-drop 500ms cubic-bezier(0.22, 0.61, 0.36, 1) both;
        }
        .cm-card-fade {
          animation: cm-card-fade 500ms ease-out both;
        }
        @media (prefers-reduced-motion: reduce) {
          .cm-sig-reveal,
          .cm-polaroid-drop,
          .cm-card-fade {
            animation: none !important;
            clip-path: none !important;
            opacity: 1 !important;
          }
        }
      `}</style>

      {/* Live region for screen readers */}
      <p aria-live="polite" className="sr-only">
        {slideLabel}
      </p>

      {/* Background layer */}
      <div
        key={`bg-${activeIndex}`}
        aria-hidden="true"
        className="cm-card-fade pointer-events-none absolute inset-0 z-0"
      >
        {hasPhoto && current.photo ? (
          <>
            <Image
              src={current.photo}
              alt={`Portrait of ${current.name}, ${current.role} at Cocomishri`}
              fill
              sizes="100vw"
              className="object-cover"
            />
            <div
              className="absolute inset-0"
              style={{
                backgroundImage:
                  "linear-gradient(180deg, rgba(46,22,3,0.35), rgba(46,22,3,0.55))",
              }}
            />
          </>
        ) : (
          <>
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: `linear-gradient(160deg, ${tintHex}, ${getBrandHex("sand-100")} 60%, ${getBrandHex("sage-100")})`,
              }}
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={asset("/brand/mascot.svg")}
              alt=""
              className="hidden md:block absolute -right-12 -bottom-12 w-[620px] h-auto opacity-10 select-none"
            />
          </>
        )}
      </div>

      {/* Outer inset frame */}
      <div className="relative z-10 w-full p-[16px] md:p-[32px] lg:p-[40px] flex items-stretch justify-center">
        <div
          aria-label={slideLabel}
          className={cn(
            "relative w-full max-w-[1200px] mx-auto rounded-[6px] border p-5 md:p-8 lg:p-10 flex flex-col justify-between gap-6 md:gap-4",
            hasPhoto
              ? "border-cream-50/35 text-cream-50"
              : "border-[rgba(69,33,4,0.25)] text-cocoa-900",
          )}
        >
          {/* Top row: Counter + Desktop/Tablet Polaroid */}
          <div className="flex items-start justify-between gap-4">
            <p
              className={cn(
                "font-body font-bold text-[12px] tracking-[0.22em] uppercase",
                hasPhoto ? "text-cream-50" : "text-caramel-700",
              )}
            >
              {counterText}
            </p>

            {/* Polaroid top-right (tablet/desktop) */}
            <div
              key={`polaroid-d-${activeIndex}`}
              className="hidden md:block cm-polaroid-drop w-[180px] lg:w-[210px] shrink-0 bg-[#FFFFFF] p-[10px_10px_14px] rounded-[2px] shadow-[0_24px_48px_-24px_rgba(69,33,4,0.45)]"
            >
              <div
                className="relative aspect-[4/5] w-full overflow-hidden flex items-center justify-center"
                style={{ backgroundColor: tintHex }}
              >
                {hasPhoto && current.photo ? (
                  <Image
                    src={current.photo}
                    alt={`Portrait of ${current.name}, ${current.role} at Cocomishri`}
                    fill
                    sizes="210px"
                    className="object-cover"
                  />
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={asset("/brand/mascot.svg")}
                    alt=""
                    className="w-[38%] h-auto object-contain opacity-90"
                  />
                )}
              </div>
              <div className="mt-2.5 flex items-baseline justify-between gap-2 text-cocoa-900">
                <span className="font-body font-bold text-[11px] tracking-[0.1em] uppercase truncate">
                  {current.name}
                </span>
                <span className="font-heading italic text-[12px] text-blush-700 shrink-0">
                  {current.role}
                </span>
              </div>
            </div>
          </div>

          {/* Phone Polaroid (centred, tilted) */}
          <div
            key={`polaroid-m-${activeIndex}`}
            className="md:hidden cm-polaroid-drop mx-auto w-[180px] bg-[#FFFFFF] p-[10px_10px_14px] rounded-[2px] shadow-[0_24px_48px_-24px_rgba(69,33,4,0.45)]"
          >
            <div
              className="relative aspect-[4/5] w-full overflow-hidden flex items-center justify-center"
              style={{ backgroundColor: tintHex }}
            >
              {hasPhoto && current.photo ? (
                <Image
                  src={current.photo}
                  alt={`Portrait of ${current.name}, ${current.role} at Cocomishri`}
                  fill
                  sizes="180px"
                  className="object-cover"
                />
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={asset("/brand/mascot.svg")}
                  alt=""
                  className="w-[38%] h-auto object-contain opacity-90"
                />
              )}
            </div>
            <div className="mt-2.5 flex items-baseline justify-between gap-2 text-cocoa-900">
              <span className="font-body font-bold text-[11px] tracking-[0.1em] uppercase truncate">
                {current.name}
              </span>
              <span className="font-heading italic text-[12px] text-blush-700 shrink-0">
                {current.role}
              </span>
            </div>
          </div>

          {/* Phone Signature */}
          <p
            key={`sig-m-${activeIndex}`}
            aria-hidden="true"
            className={cn(
              "md:hidden cm-sig-reveal text-center text-[44px] leading-[1.05] -rotate-[8deg] py-1 select-none",
              signatureFontClass,
              hasPhoto ? "text-cream-50" : "text-cocoa-900",
            )}
          >
            {current.name}
          </p>

          {/* Middle Stage: Desktop/Tablet Signature on left + Centre Card */}
          <div className="relative flex items-center justify-center md:min-h-[420px] lg:min-h-[520px] md:-mt-16 lg:-mt-24">
            {/* Desktop/Tablet signature on the left, strictly clear of the centre card */}
            <div
              aria-hidden="true"
              className="hidden md:flex items-center justify-start absolute left-0 top-[40%] -translate-y-1/2 md:w-[calc(50%-180px)] lg:w-[calc(50%-214px)] pr-4 pointer-events-none select-none"
            >
              <p
                key={`sig-d-${activeIndex}`}
                className={cn(
                  "cm-sig-reveal md:text-[48px] lg:text-[70px] leading-[1.05] -rotate-[8deg] origin-left",
                  signatureFontClass,
                  hasPhoto ? "text-cream-50" : "text-cocoa-900",
                )}
              >
                {current.name}
              </p>
            </div>

            {/* Centre Card */}
            <div
              key={`card-${activeIndex}`}
              className="cm-card-fade w-full md:w-[320px] lg:w-[380px] min-h-[200px] md:min-h-[440px] lg:h-[520px] rounded-[4px] p-7 md:p-9 flex flex-col items-center justify-center text-center shadow-[0_40px_80px_-50px_rgba(69,33,4,0.5)]"
              style={{ backgroundColor: "rgba(252, 248, 242, 0.92)" }}
            >
              <p className="font-heading italic text-[18px] text-blush-700">
                {current.role}
              </p>
              <h2 className="mt-3 font-body font-bold text-[20px] tracking-[0.16em] uppercase text-cocoa-900">
                {current.name}
              </h2>
              {current.note.trim() ? (
                <p className="mt-5 font-body text-[13px] leading-[1.7] text-cocoa-700 max-w-[290px]">
                  {current.note}
                </p>
              ) : null}
            </div>
          </div>

          {/* Bottom row: Location left + Dots & Prev/Next right */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-2">
            <div>
              <p className="font-body font-bold text-[14px]">
                {FAMILY_STORY_COPY.footerTitle}
              </p>
              <p className="font-body text-[13px] opacity-85">
                {FAMILY_STORY_COPY.footerLocation}
              </p>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3">
              {/* Dots */}
              <div className="flex items-center gap-1.5">
                {founders.map((f, idx) => {
                  const isCurrent = idx === activeIndex;
                  return (
                    <button
                      key={f.name}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Show ${f.name} (${idx + 1} of ${total})`}
                      aria-current={isCurrent ? "true" : undefined}
                      className={cn(
                        "h-[8px] rounded-full transition-all duration-300 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2",
                        isCurrent ? "w-[22px]" : "w-[8px] opacity-40 hover:opacity-70",
                        hasPhoto
                          ? "bg-cream-50 focus-visible:outline-cream-50"
                          : "bg-cocoa-900 focus-visible:outline-cocoa-900",
                      )}
                    />
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label={FAMILY_STORY_COPY.prevAria}
                  className={cn(
                    "h-[40px] w-[40px] rounded-full border-[1.5px] inline-flex items-center justify-center font-body font-bold text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
                    hasPhoto
                      ? "border-cream-50 text-cream-50 hover:bg-cream-50/15 focus-visible:outline-cream-50"
                      : "border-cocoa-900 text-cocoa-900 hover:bg-cocoa-900/5 focus-visible:outline-cocoa-900",
                  )}
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label={FAMILY_STORY_COPY.nextAria}
                  className={cn(
                    "h-[40px] px-5 rounded-full border-[1.5px] inline-flex items-center justify-center gap-1.5 font-body font-bold text-[13px] tracking-[0.14em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
                    hasPhoto
                      ? "border-cream-50 text-cream-50 hover:bg-cream-50/15 focus-visible:outline-cream-50"
                      : "border-cocoa-900 text-cocoa-900 hover:bg-cocoa-900/5 focus-visible:outline-cocoa-900",
                  )}
                >
                  <span>{FAMILY_STORY_COPY.nextLabel} →</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
