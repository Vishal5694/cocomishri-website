"use client";

import * as React from "react";
import Image from "next/image";
import { asset } from "@/lib/asset";
import { getBrandHex } from "@/lib/brand-colors";
import { HEADER_CONFIG } from "@/lib/header-config";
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

const DESKTOP_HEADER_OFFSET =
  HEADER_CONFIG.headerHeightDesktop +
  (HEADER_CONFIG.topBarOn ? HEADER_CONFIG.topBarHeight : 0);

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
  const [desktopSigSize, setDesktopSigSize] = React.useState(64);
  const [phoneSigSize, setPhoneSigSize] = React.useState(38);
  const [sigRevealed, setSigRevealed] = React.useState(false);

  const touchStartX = React.useRef<number | null>(null);
  const frameRef = React.useRef<HTMLDivElement>(null);
  const desktopCardRef = React.useRef<HTMLDivElement>(null);
  const desktopSigRef = React.useRef<HTMLParagraphElement>(null);
  const phoneSigRef = React.useRef<HTMLParagraphElement>(null);

  const total = founders.length;
  const current = founders[activeIndex] ?? founders[0];

  React.useEffect(() => {
    setSigRevealed(false);
  }, [activeIndex]);

  React.useLayoutEffect(() => {
    if (!current) return;

    const fitSignatures = () => {
      const frame = frameRef.current;
      if (!frame) return;
      const frameRect = frame.getBoundingClientRect();

      // Fit desktop/tablet signature (68px down to 36px)
      const dSig = desktopSigRef.current;
      const dCard = desktopCardRef.current;
      if (dSig && dCard && window.innerWidth >= 768) {
        const cardRect = dCard.getBoundingClientRect();
        const avail = Math.max(100, cardRect.left - frameRect.left - 64 - 48);
        let chosen = 36;
        for (let size = 68; size >= 36; size -= 2) {
          dSig.style.fontSize = `${size}px`;
          if (dSig.scrollWidth * 1.08 <= avail) {
            chosen = size;
            break;
          }
        }
        dSig.style.fontSize = `${chosen}px`;
        setDesktopSigSize(chosen);
      }

      // Fit phone signature (40px down to 28px), >= 24px from both edges
      const pSig = phoneSigRef.current;
      if (pSig && window.innerWidth < 768) {
        const avail = Math.max(160, frameRect.width - 48);
        let chosen = 28;
        for (let size = 40; size >= 28; size -= 1) {
          pSig.style.fontSize = `${size}px`;
          if (pSig.scrollWidth * 1.08 <= avail) {
            chosen = size;
            break;
          }
        }
        pSig.style.fontSize = `${chosen}px`;
        setPhoneSigSize(chosen);
      }
    };

    fitSignatures();
    window.addEventListener("resize", fitSignatures);
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(fitSignatures);
    }
    return () => window.removeEventListener("resize", fitSignatures);
  }, [activeIndex, current]);

  if (total === 0) return null;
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
      style={
        {
          "--fs-desktop-h": `calc(100svh - ${DESKTOP_HEADER_OFFSET}px)`,
        } as React.CSSProperties
      }
      className="relative w-full overflow-hidden md:h-[clamp(640px,var(--fs-desktop-h),860px)] focus-visible:outline-2 focus-visible:outline-cocoa-900 focus-visible:outline-offset-[-4px]"
    >
      <style>{`
        @keyframes cm-sig-reveal {
          from { clip-path: inset(-40% 100% -40% -20%); }
          to   { clip-path: inset(-40% -20% -40% -20%); }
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
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `linear-gradient(160deg, ${tintHex}, ${getBrandHex("sand-100")} 60%, ${getBrandHex("sage-100")})`,
            }}
          />
        )}
      </div>

      {/* Inset 32px desktop / 16px phone */}
      <div className="relative z-10 w-full h-full p-[16px] md:p-[32px]">
        <div
          ref={frameRef}
          aria-label={slideLabel}
          className={cn(
            "relative w-full h-full rounded-[6px] border",
            hasPhoto
              ? "border-cream-50/35 text-cream-50"
              : "border-[rgba(69,33,4,0.25)] text-cocoa-900",
          )}
        >
          {/* Faint teddy in its own clipped wrapper inside the frame */}
          {!hasPhoto ? (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-[6px] z-0"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={asset("/brand/mascot.svg")}
                alt=""
                className="hidden md:block select-none absolute -right-10 -bottom-10 w-[520px] lg:w-[620px] h-auto opacity-10"
              />
            </div>
          ) : null}

          {/* ================= DESKTOP & TABLET (md+) ================= */}
          <div className="hidden md:block relative z-10 w-full h-full">
            {/* Top-left counter */}
            <p
              className={cn(
                "absolute top-[28px] left-[36px] font-body font-bold text-[12px] tracking-[0.22em] uppercase",
                hasPhoto ? "text-cream-50" : "text-caramel-700",
              )}
            >
              {counterText}
            </p>

            {/* Top-right Polaroid */}
            <div
              key={`polaroid-d-${activeIndex}`}
              className="cm-polaroid-drop absolute top-[28px] right-[36px] w-[170px] lg:w-[200px] bg-[#FFFFFF] p-[10px_10px_14px] rounded-[2px] shadow-[0_24px_48px_-24px_rgba(69,33,4,0.45)] z-20"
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
                    sizes="200px"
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
              <div className="mt-2.5 text-cocoa-900">
                <p className="font-body font-bold text-[11px] tracking-[0.1em] uppercase leading-snug">
                  {current.name}
                </p>
                <p className="font-heading italic text-[12px] text-blush-700 mt-0.5">
                  {current.role}
                </p>
              </div>
            </div>

            {/* Left signature (64px from frame border, vertically centred on card) */}
            <div
              aria-hidden="true"
              className="absolute left-[64px] top-1/2 -translate-y-1/2 pointer-events-none select-none z-10"
            >
              <p
                ref={desktopSigRef}
                key={`sig-d-${activeIndex}`}
                onAnimationEnd={() => setSigRevealed(true)}
                style={{
                  fontSize: `${desktopSigSize}px`,
                  padding: "0.3em 0.4em",
                  margin: "-0.3em -0.4em",
                  clipPath: sigRevealed ? "none" : undefined,
                }}
                className={cn(
                  !sigRevealed && "cm-sig-reveal",
                  "whitespace-nowrap leading-[1.05] -rotate-[8deg] origin-left",
                  signatureFontClass,
                  hasPhoto ? "text-cream-50" : "text-cocoa-900",
                )}
              >
                {current.name}
              </p>
            </div>

            {/* Centre card */}
            <div
              ref={desktopCardRef}
              key={`card-d-${activeIndex}`}
              className="cm-card-fade absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[min(520px,calc(100%-120px))] aspect-[73/100] max-w-[320px] lg:max-w-[380px] rounded-[4px] p-7 lg:p-9 flex flex-col justify-between items-center text-center shadow-[0_40px_80px_-50px_rgba(69,33,4,0.5)] z-20"
              style={{ backgroundColor: "rgba(252, 248, 242, 0.92)" }}
            >
              <p className="font-heading italic text-[18px] text-blush-700 pt-2">
                {current.role}
              </p>
              <h2 className="font-body font-bold text-[19px] lg:text-[20px] tracking-[0.16em] uppercase text-cocoa-900 px-2">
                {current.name}
              </h2>
              {current.note.trim() ? (
                <p className="font-body text-[13px] leading-[1.7] text-cocoa-700 max-w-[290px] pb-2">
                  {current.note}
                </p>
              ) : (
                <div aria-hidden="true" className="h-6" />
              )}
            </div>

            {/* Bottom-left location */}
            <div className="absolute bottom-[28px] left-[36px] z-20">
              <p className="font-body font-bold text-[14px]">
                {FAMILY_STORY_COPY.footerTitle}
              </p>
              <p className="font-body text-[13px] opacity-85">
                {FAMILY_STORY_COPY.footerLocation}
              </p>
            </div>

            {/* Bottom-right dots + prev + NEXT */}
            <div className="absolute bottom-[28px] right-[36px] flex items-center gap-3 z-20">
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
                        isCurrent
                          ? "w-[22px]"
                          : "w-[8px] opacity-40 hover:opacity-70",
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

          {/* ================= PHONE (< 768px) ================= */}
          <div className="md:hidden relative z-10 p-4 flex flex-col gap-3">
            <p
              className={cn(
                "font-body font-bold text-[11px] tracking-[0.2em] uppercase",
                hasPhoto ? "text-cream-50" : "text-caramel-700",
              )}
            >
              {counterText}
            </p>

            {/* Polaroid (170px, centred, tilted, full name on its own line) */}
            <div
              key={`polaroid-m-${activeIndex}`}
              className="cm-polaroid-drop mx-auto w-[170px] bg-[#FFFFFF] p-[8px_8px_12px] rounded-[2px] shadow-[0_20px_40px_-20px_rgba(69,33,4,0.45)]"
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
                    sizes="170px"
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
              <div className="mt-2 text-cocoa-900">
                <p className="font-body font-bold text-[11px] tracking-[0.08em] uppercase leading-snug">
                  {current.name}
                </p>
                <p className="font-heading italic text-[12px] text-blush-700 mt-0.5">
                  {current.role}
                </p>
              </div>
            </div>

            {/* Signature */}
            <p
              ref={phoneSigRef}
              key={`sig-m-${activeIndex}`}
              onAnimationEnd={() => setSigRevealed(true)}
              aria-hidden="true"
              style={{
                fontSize: `${phoneSigSize}px`,
                padding: "0.3em 0.4em",
                margin: "-0.3em auto",
                clipPath: sigRevealed ? "none" : undefined,
              }}
              className={cn(
                !sigRevealed && "cm-sig-reveal",
                "whitespace-nowrap text-center leading-[1.02] -rotate-[8deg] select-none",
                signatureFontClass,
                hasPhoto ? "text-cream-50" : "text-cocoa-900",
              )}
            >
              {current.name}
            </p>

            {/* Card */}
            <div
              key={`card-m-${activeIndex}`}
              className="cm-card-fade w-full min-h-[170px] rounded-[4px] p-5 flex flex-col justify-between items-center text-center shadow-[0_30px_60px_-40px_rgba(69,33,4,0.45)]"
              style={{ backgroundColor: "rgba(252, 248, 242, 0.92)" }}
            >
              <p className="font-heading italic text-[17px] text-blush-700">
                {current.role}
              </p>
              <h2 className="font-body font-bold text-[18px] tracking-[0.14em] uppercase text-cocoa-900">
                {current.name}
              </h2>
              {current.note.trim() ? (
                <p className="font-body text-[13px] leading-[1.65] text-cocoa-700 mt-2">
                  {current.note}
                </p>
              ) : (
                <div aria-hidden="true" className="h-3" />
              )}
            </div>

            {/* Footer + Controls */}
            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="min-w-0">
                <p className="font-body font-bold text-[12.5px] leading-tight">
                  {FAMILY_STORY_COPY.footerTitle}
                </p>
                <p className="font-body text-[11.5px] opacity-85">
                  {FAMILY_STORY_COPY.footerLocation}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="flex items-center gap-1">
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
                          "h-[7px] rounded-full transition-all duration-300 motion-reduce:transition-none",
                          isCurrent ? "w-[18px]" : "w-[7px] opacity-40",
                          hasPhoto ? "bg-cream-50" : "bg-cocoa-900",
                        )}
                      />
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label={FAMILY_STORY_COPY.prevAria}
                  className={cn(
                    "h-[36px] w-[36px] rounded-full border-[1.5px] inline-flex items-center justify-center font-body font-bold text-[12px]",
                    hasPhoto
                      ? "border-cream-50 text-cream-50"
                      : "border-cocoa-900 text-cocoa-900",
                  )}
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label={FAMILY_STORY_COPY.nextAria}
                  className={cn(
                    "h-[36px] px-3.5 rounded-full border-[1.5px] inline-flex items-center justify-center font-body font-bold text-[11.5px] tracking-[0.12em] uppercase",
                    hasPhoto
                      ? "border-cream-50 text-cream-50"
                      : "border-cocoa-900 text-cocoa-900",
                  )}
                >
                  {FAMILY_STORY_COPY.nextLabel} →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
