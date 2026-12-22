"use client";

import * as React from "react";
import Image from "next/image";
import { asset } from "@/lib/asset";
import { getBrandHex } from "@/lib/brand-colors";
import { HEADER_CONFIG } from "@/lib/header-config";
import { siteConfig } from "@/lib/site-config";
import {
  FAMILY_STORY_COPY,
  type FamilyMember,
} from "@/lib/story/family";
import { cn } from "@/lib/utils";

interface FounderStoryProps {
  members: readonly FamilyMember[];
  signatureFontClass: string;
}

const TOP_BAR_H = HEADER_CONFIG.topBarOn ? HEADER_CONFIG.topBarHeight : 0;
const HDR_M = HEADER_CONFIG.headerHeightMobile;
const HDR_D = HEADER_CONFIG.headerHeightDesktop;

// Scannable QR matrix for https://instagram.com/cocomishri
const INSTAGRAM_QR_PATH =
  "M0 0.5h7m6 0h3m2 0h3m1 0h7M0 1.5h1m5 0h1m2 0h1m1 0h1m1 0h6m1 0h1m1 0h1m5 0h1M0 2.5h1m1 0h3m1 0h1m1 0h1m2 0h1m1 0h1m1 0h1m3 0h2m1 0h1m1 0h3m1 0h1M0 3.5h1m1 0h3m1 0h1m1 0h1m1 0h3m1 0h2m1 0h1m1 0h1m2 0h1m1 0h3m1 0h1M0 4.5h1m1 0h3m1 0h1m1 0h1m1 0h1m1 0h1m2 0h5m2 0h1m1 0h3m1 0h1M0 5.5h1m5 0h1m1 0h2m1 0h2m4 0h1m2 0h1m1 0h1m5 0h1M0 6.5h7m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h7M8 7.5h1m1 0h1m3 0h1m1 0h1m3 0h1M0 8.5h1m1 0h5m4 0h2m3 0h2m1 0h1m2 0h5M1 9.5h2m1 0h2m1 0h1m5 0h3m2 0h7m3 0h1M0 10.5h3m3 0h3m4 0h6m1 0h2m2 0h1M1 11.5h4m3 0h3m1 0h2m1 0h1m3 0h2m2 0h3m1 0h1M0 12.5h3m2 0h2m4 0h1m2 0h2m1 0h1m1 0h1m3 0h1m1 0h2M0 13.5h4m4 0h1m1 0h3m2 0h10m3 0h1M1 14.5h2m3 0h2m2 0h1m1 0h1m4 0h1m2 0h1m2 0h1m1 0h2M0 15.5h1m2 0h2m3 0h3m3 0h1m1 0h1m2 0h1m2 0h1m1 0h1m2 0h1M0 16.5h3m2 0h2m1 0h4m5 0h1m5 0h1m1 0h2M0 17.5h1m1 0h4m1 0h9m1 0h4m1 0h3m1 0h1m1 0h1M0 18.5h1m5 0h2m3 0h6m4 0h1m4 0h1M0 19.5h1m7 0h1m1 0h1m2 0h1m1 0h1m3 0h5m3 0h1M0 20.5h1m2 0h2m1 0h2m1 0h2m3 0h1m2 0h1m1 0h6m1 0h3M8 21.5h2m2 0h1m3 0h3m1 0h1m3 0h5M0 22.5h7m2 0h1m2 0h1m2 0h1m2 0h3m1 0h1m1 0h3M0 23.5h1m5 0h1m1 0h1m2 0h2m1 0h1m5 0h1m3 0h1m2 0h1M0 24.5h1m1 0h3m1 0h1m1 0h4m3 0h3m2 0h5m1 0h2M0 25.5h1m1 0h3m1 0h1m1 0h1m2 0h2m1 0h1m1 0h1m2 0h1m5 0h4M0 26.5h1m1 0h3m1 0h1m1 0h5m2 0h1m1 0h11M0 27.5h1m5 0h1m3 0h1m4 0h1m4 0h2m1 0h3m1 0h1M0 28.5h7m1 0h3m2 0h1m3 0h1m1 0h1m6 0h1";

const COLOUR_SPOTS = [
  { color: getBrandHex("caramel-700"), top: "6%", left: "8%", size: 320 },
  { color: getBrandHex("cocoa-700"), top: "48%", left: "2%", size: 360 },
  { color: getBrandHex("blush-700"), top: "14%", left: "62%", size: 300 },
  { color: getBrandHex("caramel-500"), top: "66%", left: "58%", size: 340 },
  { color: getBrandHex("sage-700"), top: "36%", left: "40%", size: 280 },
] as const;

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function InstagramQr({ size }: { size: number }) {
  return (
    <a
      href={siteConfig.instagram.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Cocomishri on Instagram"
      className="inline-block text-cream-50 rounded-[4px] focus-visible:outline-2 focus-visible:outline-cream-50 focus-visible:outline-offset-4"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 29 29"
        width={size}
        height={size}
        shapeRendering="crispEdges"
        aria-hidden="true"
        className="block"
      >
        <path stroke="currentColor" d={INSTAGRAM_QR_PATH} />
      </svg>
    </a>
  );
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
  const [desktopSigSize, setDesktopSigSize] = React.useState(84);
  const [photoSigTop, setPhotoSigTop] = React.useState(94);
  const [phoneSigSize, setPhoneSigSize] = React.useState(48);
  const [sigRevealed, setSigRevealed] = React.useState(false);
  const [portraitBox, setPortraitBox] = React.useState<{
    left: number;
    width: number;
  } | null>(null);

  const touchStartX = React.useRef<number | null>(null);
  const frameRef = React.useRef<HTMLDivElement>(null);
  const logoRef = React.useRef<HTMLImageElement>(null);
  const desktopCardRef = React.useRef<HTMLDivElement>(null);
  const topRightRef = React.useRef<HTMLDivElement>(null);
  const bottomRightRef = React.useRef<HTMLDivElement>(null);
  const desktopSigRef = React.useRef<HTMLParagraphElement>(null);
  const phoneSigRef = React.useRef<HTMLParagraphElement>(null);

  const total = founders.length;
  const current = founders[activeIndex] ?? founders[0];
  const hasPhoto = Boolean(current?.photo);

  React.useEffect(() => {
    setSigRevealed(false);
  }, [activeIndex]);

  React.useLayoutEffect(() => {
    if (!current) return;

    const fitSignaturesAndPortrait = () => {
      const frame = frameRef.current;
      if (!frame) return;
      const frameRect = frame.getBoundingClientRect();

      // Desktop/tablet layout measurements
      const dSig = desktopSigRef.current;
      const dCard = desktopCardRef.current;
      if (dCard && window.innerWidth >= 768) {
        const cardRect = dCard.getBoundingClientRect();

        if (hasPhoto) {
          // Photo mode signature: top = logo bottom + 28px, >= 16px gap from logo & card
          if (dSig) {
            const logoRect = logoRef.current?.getBoundingClientRect();
            const baseTop = logoRect
              ? logoRect.bottom - frameRect.top + 28
              : 94;
            const dSigWrap = dSig.parentElement;
            if (dSigWrap) {
              dSigWrap.style.top = `${Math.round(baseTop)}px`;
            }

            const avail = Math.max(140, frameRect.width * 0.44 - 36);
            let chosen = 48;
            for (let size = 70; size >= 48; size -= 2) {
              dSig.style.fontSize = `${size}px`;
              if (dSig.scrollWidth * 1.06 > avail) continue;

              const sigRect = dSig.getBoundingClientRect();
              const overlapsCard =
                sigRect.right > cardRect.left - 16 &&
                sigRect.bottom > cardRect.top - 16;
              if (!overlapsCard) {
                chosen = size;
                break;
              }
            }
            dSig.style.fontSize = `${chosen}px`;

            // Ensure rotated bounding box keeps >= 16px gap below the logo
            let finalTop = baseTop;
            if (logoRect) {
              const sigRect = dSig.getBoundingClientRect();
              const gapFromLogo = sigRect.top - logoRect.bottom;
              if (gapFromLogo < 16) {
                finalTop += 16 - gapFromLogo;
              }
            }
            setPhotoSigTop(Math.round(finalTop));
            setDesktopSigSize(chosen);
          }

          // Sharp portrait bounds: between cardRight + 24 and rightColLeft - 24
          const trRect = topRightRef.current?.getBoundingClientRect();
          const brRect = bottomRightRef.current?.getBoundingClientRect();
          const rightColLeft = Math.min(
            trRect ? trRect.left - frameRect.left : frameRect.width - 252,
            brRect ? brRect.left - frameRect.left : frameRect.width - 252,
          );
          const minLeft = Math.max(
            frameRect.width * 0.52,
            cardRect.right - frameRect.left + 24,
          );
          const maxRight = rightColLeft - 24;
          const naturalWidth = frameRect.height * 0.75;
          const availPortrait = Math.max(120, maxRight - minLeft);
          setPortraitBox({
            left: Math.round(minLeft),
            width: Math.round(Math.min(naturalWidth, availPortrait)),
          });
        } else if (dSig) {
          // Non-photo mode signature: 92px down to 56px left of card
          const avail = Math.max(
            120,
            cardRect.left - frameRect.left - 36 - 32,
          );
          let chosen = 56;
          for (let size = 92; size >= 56; size -= 2) {
            dSig.style.fontSize = `${size}px`;
            if (dSig.scrollWidth * 1.06 <= avail) {
              chosen = size;
              break;
            }
          }
          dSig.style.fontSize = `${chosen}px`;
          setDesktopSigSize(chosen);
        }
      }

      // Phone signature: 56px down to 40px, one line
      const pSig = phoneSigRef.current;
      if (pSig && window.innerWidth < 768) {
        const avail = Math.max(180, frameRect.width - 40);
        let chosen = 40;
        for (let size = 56; size >= 40; size -= 1) {
          pSig.style.fontSize = `${size}px`;
          if (pSig.scrollWidth * 1.06 <= avail) {
            chosen = size;
            break;
          }
        }
        pSig.style.fontSize = `${chosen}px`;
        setPhoneSigSize(chosen);
      }
    };

    fitSignaturesAndPortrait();
    window.addEventListener("resize", fitSignaturesAndPortrait);
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(fitSignaturesAndPortrait);
    }
    return () => window.removeEventListener("resize", fitSignaturesAndPortrait);
  }, [activeIndex, current, hasPhoto]);

  if (total === 0) return null;

  const nameWithDot = `${current.name.toUpperCase()}.`;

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

  const slideLabel = `${activeIndex + 1} of ${total}: ${current.name}, ${current.role}`;
  const counterLine = `CO-FOUNDER / ${pad2(activeIndex + 1)} OF ${pad2(total)}`;

  return (
    <section
      role="region"
      aria-roledescription="carousel"
      aria-label={FAMILY_STORY_COPY.carouselAria}
      data-transparent-header="dark"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      style={
        {
          "--fs-sec-h": `calc(100svh - ${TOP_BAR_H}px)`,
        } as React.CSSProperties
      }
      className="relative -mt-16 lg:-mt-[72px] w-full overflow-hidden md:h-[clamp(640px,var(--fs-sec-h),1000px)] focus-visible:outline-2 focus-visible:outline-cream-50 focus-visible:outline-offset-[-4px]"
    >
      <style>{`
        @keyframes cm-sig-reveal {
          from { clip-path: inset(-40% 100% -40% -20%); }
          to   { clip-path: inset(-40% -20% -40% -20%); }
        }
        @keyframes cm-card-fade {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .cm-sig-reveal {
          animation: cm-sig-reveal 700ms cubic-bezier(0.22, 0.61, 0.36, 1) both;
        }
        .cm-card-fade {
          animation: cm-card-fade 500ms ease-out both;
        }
        @media (prefers-reduced-motion: reduce) {
          .cm-sig-reveal,
          .cm-card-fade {
            animation: none !important;
            clip-path: none !important;
            opacity: 1 !important;
          }
        }
      `}</style>

      {/* Polite live region */}
      <p aria-live="polite" className="sr-only">
        {slideLabel}
      </p>

      {/* OUTER FULL-BLEED BACKGROUND */}
      <div
        key={`outer-bg-${activeIndex}`}
        aria-hidden="true"
        className="cm-card-fade pointer-events-none absolute inset-0 z-0 bg-[#2E1603] overflow-hidden"
      >
        {hasPhoto && current.photo ? (
          <Image
            src={current.photo}
            alt=""
            fill
            sizes="100vw"
            className="object-cover scale-110 blur-[28px] brightness-[0.55]"
          />
        ) : (
          <>
            {COLOUR_SPOTS.map((spot, i) => (
              <div
                key={i}
                className="absolute rounded-full"
                style={{
                  top: spot.top,
                  left: spot.left,
                  width: spot.size,
                  height: spot.size,
                  backgroundColor: spot.color,
                  filter: "blur(40px)",
                  opacity: 0.55,
                }}
              />
            ))}
            <div
              className="absolute inset-0"
              style={{
                backgroundImage:
                  "radial-gradient(transparent, rgba(0,0,0,0.55))",
              }}
            />
          </>
        )}
      </div>

      {/* FRAME CONTAINER */}
      <style>{`
        @media (min-width: 768px) {
          .cm-visio-frame-wrap {
            padding-top: ${HDR_M + 24}px !important;
          }
        }
        @media (min-width: 1024px) {
          .cm-visio-frame-wrap {
            padding-top: ${HDR_D + 24}px !important;
          }
        }
      `}</style>

      <div
        className="cm-visio-frame-wrap relative md:absolute md:inset-0 z-10 w-full md:h-full px-[12px] pb-[12px] md:px-[56px] md:pb-[56px]"
        style={{ paddingTop: `${HDR_M + 12}px` }}
      >
        <div
          ref={frameRef}
          aria-label={slideLabel}
          className="relative w-full h-full rounded-[16px] border-[1.5px] border-[rgba(252,248,242,0.75)] overflow-hidden text-cream-50"
        >
          {/* INNER FRAME BACKGROUND */}
          <div
            key={`inner-bg-${activeIndex}`}
            aria-hidden="true"
            className="cm-card-fade pointer-events-none absolute inset-0 z-0 bg-[#3A1D06]"
          >
            {hasPhoto && current.photo ? (
              <>
                {/* a) Blurred soft background filling the whole frame */}
                <Image
                  src={current.photo}
                  alt=""
                  fill
                  sizes="100vw"
                  className="object-cover blur-[24px] brightness-[0.6] scale-110"
                />
                {/* b) Sharp portrait at natural 3:4 shape on the right of centre (desktop/tablet) */}
                <div
                  className="hidden md:block absolute top-0 bottom-0"
                  style={{
                    left: portraitBox ? `${portraitBox.left}px` : "52%",
                    width: portraitBox ? `${portraitBox.width}px` : "auto",
                    aspectRatio: portraitBox ? undefined : "3 / 4",
                    maskImage:
                      "linear-gradient(90deg, transparent, #000 18%, #000 82%, transparent)",
                    WebkitMaskImage:
                      "linear-gradient(90deg, transparent, #000 18%, #000 82%, transparent)",
                  }}
                >
                  <Image
                    src={current.photo}
                    alt={`Portrait of ${current.name}, ${current.role} at Cocomishri`}
                    fill
                    sizes="(min-width: 1024px) 520px, 360px"
                    className="object-cover object-top"
                  />
                  <div
                    className="absolute inset-0"
                    style={{ backgroundColor: "rgba(30, 15, 4, 0.15)" }}
                  />
                </div>
              </>
            ) : (
              <>
                {COLOUR_SPOTS.map((spot, i) => (
                  <div
                    key={i}
                    className="absolute rounded-full"
                    style={{
                      top: spot.top,
                      left: spot.left,
                      width: spot.size,
                      height: spot.size,
                      backgroundColor: spot.color,
                      filter: "blur(40px)",
                      opacity: 0.55,
                    }}
                  />
                ))}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset("/brand/mascot.svg")}
                  alt=""
                  className="hidden md:block select-none absolute -right-10 -bottom-10 w-[520px] lg:w-[600px] h-auto opacity-[0.13]"
                />
              </>
            )}
          </div>

          {/* ================= DESKTOP & TABLET (md+) ================= */}
          <div className="hidden md:block relative z-10 w-full h-full">
            {/* Top-left: wordmark-cream 30px tall */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={logoRef}
              src={asset("/brand/wordmark-cream.svg")}
              alt="Cocomishri"
              width={573}
              height={137}
              className="absolute top-[36px] left-[36px] h-[30px] w-auto object-contain"
            />

            {/* Top-right: 216x250 photo box + caption row */}
            <div
              ref={topRightRef}
              className="absolute top-[36px] right-[36px] w-[180px] lg:w-[216px] z-20"
            >
              <div
                className="relative w-full h-[208px] lg:h-[250px] rounded-[6px] border-[1.5px] border-[rgba(252,248,242,0.85)] overflow-hidden flex items-center justify-center"
                style={{ backgroundColor: hasPhoto ? undefined : "#4A2A12" }}
              >
                {hasPhoto && current.photo ? (
                  <Image
                    src={current.photo}
                    alt={`Portrait of ${current.name}, ${current.role} at Cocomishri`}
                    fill
                    sizes="216px"
                    className="object-cover object-[center_20%]"
                  />
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={asset("/brand/mascot.svg")}
                    alt=""
                    className="w-[52%] h-auto object-contain opacity-90"
                  />
                )}
              </div>
              <div className="mt-[14px] flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 text-cream-50">
                <span className="font-body font-bold text-[11px] tracking-[0.06em] uppercase whitespace-nowrap">
                  {nameWithDot}
                </span>
                <span className="font-heading italic text-[15px] whitespace-nowrap shrink-0">
                  {current.role}
                </span>
              </div>
            </div>

            {/* Signature: under logo in photo mode, left-middle in no-photo mode */}
            <div
              aria-hidden="true"
              style={hasPhoto ? { top: `${photoSigTop}px` } : undefined}
              className={cn(
                "absolute left-[36px] pointer-events-none select-none z-10",
                !hasPhoto && "top-[40%] -translate-y-1/2",
              )}
            >
              <p
                ref={desktopSigRef}
                key={`sig-d-${activeIndex}`}
                onAnimationEnd={() => setSigRevealed(true)}
                style={{
                  fontSize: `${desktopSigSize}px`,
                  padding: "0.2em 0.3em",
                  margin: "-0.2em -0.3em",
                  clipPath: sigRevealed ? "none" : undefined,
                }}
                className={cn(
                  !sigRevealed && "cm-sig-reveal",
                  "whitespace-nowrap leading-[1.05] -rotate-[14deg] origin-left text-cream-50",
                  signatureFontClass,
                )}
              >
                {current.name}
              </p>
            </div>

            {/* Centre card */}
            <div
              ref={desktopCardRef}
              key={`card-d-${activeIndex}`}
              className={cn(
                "cm-card-fade absolute top-1/2 -translate-x-1/2 -translate-y-[44%] rounded-[8px] p-7 lg:p-9 flex flex-col justify-between items-center text-center text-cocoa-900 z-20",
                hasPhoto
                  ? "left-[30%] h-[min(440px,calc(100%-150px))] aspect-[77/100]"
                  : "left-1/2 h-[min(500px,calc(100%-160px))] aspect-[4/5]",
              )}
              style={{ backgroundColor: "rgba(196, 186, 160, 0.93)" }}
            >
              <p className="font-heading italic text-[24px] text-cocoa-900 pt-1">
                {current.role}
              </p>
              <h2 className="font-body font-bold text-[24px] lg:text-[26px] tracking-[0.08em] uppercase text-cocoa-900 leading-tight px-2">
                {nameWithDot}
              </h2>
              {current.note.trim() ? (
                <p className="font-body font-bold text-[10.5px] leading-[1.5] uppercase tracking-[0.06em] text-cocoa-900 max-w-[300px]">
                  {current.note}
                </p>
              ) : (
                <div aria-hidden="true" className="h-6" />
              )}
            </div>

            {/* Bottom-left stacked metadata */}
            <div className="absolute bottom-[36px] left-[36px] text-cream-50 uppercase z-20">
              <p className="font-body font-bold text-[15px] leading-tight">
                {nameWithDot}
              </p>
              <p className="font-body font-bold text-[10.5px] tracking-[0.08em] mt-0.5 opacity-90">
                {counterLine}
              </p>
              <p className="font-heading italic text-[15px] lowercase mt-[14px] mb-[4px] opacity-85">
                cocomishri
              </p>
              <div className="font-body text-[11.5px] leading-[1.55] tracking-[0.04em] opacity-90">
                <p>TEL. {siteConfig.phone}</p>
                <p>E-MAIL {siteConfig.emails.care.toUpperCase()}</p>
                <p>{FAMILY_STORY_COPY.footerLocation.toUpperCase()}</p>
              </div>
            </div>

            {/* Bottom-right: INSTAGRAM + QR + Prev/NEXT */}
            <div
              ref={bottomRightRef}
              className="absolute bottom-[36px] right-[36px] flex flex-col items-end gap-4 z-20"
            >
              <div className="flex flex-col items-end gap-2">
                <p className="font-body font-bold text-[12px] tracking-[0.08em] uppercase text-cream-50">
                  INSTAGRAM.
                </p>
                <InstagramQr size={120} />
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label={FAMILY_STORY_COPY.prevAria}
                  className="rounded-[50%] border-[1.5px] border-cream-50 px-4 py-2 font-body font-bold text-[16px] leading-none text-cream-50 hover:bg-cream-50/15 transition-colors focus-visible:outline-2 focus-visible:outline-cream-50 focus-visible:outline-offset-2"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label={FAMILY_STORY_COPY.nextAria}
                  className="rounded-[50%] border-[1.5px] border-cream-50 px-[22px] py-[8px] font-body font-bold text-[20px] leading-none uppercase tracking-[0.06em] text-cream-50 hover:bg-cream-50/15 transition-colors focus-visible:outline-2 focus-visible:outline-cream-50 focus-visible:outline-offset-2"
                >
                  {FAMILY_STORY_COPY.nextLabel}
                </button>
              </div>
            </div>
          </div>

          {/* ================= PHONE (< 768px) ================= */}
          <div className="md:hidden relative z-10 p-4 flex flex-col gap-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={asset("/brand/wordmark-cream.svg")}
              alt="Cocomishri"
              width={573}
              height={137}
              className="h-[24px] w-auto object-contain self-start"
            />

            {/* Phone top visual: sharp 3:4 portrait in photo mode; 160x190 mascot box otherwise */}
            {hasPhoto && current.photo ? (
              <div className="relative w-full aspect-[3/4] rounded-[6px] overflow-hidden">
                <Image
                  src={current.photo}
                  alt={`Portrait of ${current.name}, ${current.role} at Cocomishri`}
                  fill
                  sizes="(max-width: 767px) 100vw, 390px"
                  className="object-cover object-top"
                />
              </div>
            ) : (
              <div className="mx-auto w-[160px]">
                <div
                  className="relative w-full h-[190px] rounded-[6px] border-[1.5px] border-[rgba(252,248,242,0.85)] overflow-hidden flex items-center justify-center"
                  style={{ backgroundColor: "#4A2A12" }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={asset("/brand/mascot.svg")}
                    alt=""
                    className="w-[52%] h-auto object-contain opacity-90"
                  />
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-2 text-cream-50">
                  <span className="font-body font-bold text-[11px] tracking-[0.05em] uppercase">
                    {nameWithDot}
                  </span>
                  <span className="font-heading italic text-[13px] shrink-0">
                    {current.role}
                  </span>
                </div>
              </div>
            )}

            {/* Signature */}
            <p
              ref={phoneSigRef}
              key={`sig-m-${activeIndex}`}
              onAnimationEnd={() => setSigRevealed(true)}
              aria-hidden="true"
              style={{
                fontSize: `${phoneSigSize}px`,
                padding: "0.2em 0.3em",
                margin: "-0.2em auto",
                clipPath: sigRevealed ? "none" : undefined,
              }}
              className={cn(
                !sigRevealed && "cm-sig-reveal",
                "whitespace-nowrap text-center leading-[1.05] -rotate-[14deg] text-cream-50 select-none",
                signatureFontClass,
              )}
            >
              {current.name}
            </p>

            {/* Card */}
            <div
              key={`card-m-${activeIndex}`}
              className="cm-card-fade w-full h-[300px] rounded-[8px] p-6 flex flex-col justify-between items-center text-center text-cocoa-900"
              style={{ backgroundColor: "rgba(196, 186, 160, 0.93)" }}
            >
              <p className="font-heading italic text-[22px] text-cocoa-900">
                {current.role}
              </p>
              <h2 className="font-body font-bold text-[22px] tracking-[0.08em] uppercase text-cocoa-900">
                {nameWithDot}
              </h2>
              {current.note.trim() ? (
                <p className="font-body font-bold text-[10.5px] leading-[1.5] uppercase tracking-[0.05em] text-cocoa-900">
                  {current.note}
                </p>
              ) : (
                <div aria-hidden="true" className="h-4" />
              )}
            </div>

            {/* Bottom-left block */}
            <div className="text-cream-50 uppercase">
              <p className="font-body font-bold text-[14px] leading-tight">
                {nameWithDot}
              </p>
              <p className="font-body font-bold text-[10.5px] tracking-[0.08em] mt-0.5 opacity-90">
                {counterLine}
              </p>
              <p className="font-heading italic text-[14px] lowercase mt-3 mb-1 opacity-85">
                cocomishri
              </p>
              <div className="font-body text-[11px] leading-[1.55] tracking-[0.04em] opacity-90">
                <p>TEL. {siteConfig.phone}</p>
                <p>E-MAIL {siteConfig.emails.care.toUpperCase()}</p>
                <p>{FAMILY_STORY_COPY.footerLocation.toUpperCase()}</p>
              </div>
            </div>

            {/* INSTAGRAM QR (96px) + NEXT side by side */}
            <div className="flex items-end justify-between gap-4 pt-1">
              <div className="flex flex-col items-start gap-2">
                <p className="font-body font-bold text-[11.5px] tracking-[0.08em] uppercase text-cream-50">
                  INSTAGRAM.
                </p>
                <InstagramQr size={96} />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label={FAMILY_STORY_COPY.prevAria}
                  className="rounded-[50%] border-[1.5px] border-cream-50 px-3.5 py-2 font-body font-bold text-[14px] leading-none text-cream-50"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label={FAMILY_STORY_COPY.nextAria}
                  className="rounded-[50%] border-[1.5px] border-cream-50 px-5 py-2 font-body font-bold text-[18px] leading-none uppercase tracking-[0.06em] text-cream-50"
                >
                  {FAMILY_STORY_COPY.nextLabel}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
