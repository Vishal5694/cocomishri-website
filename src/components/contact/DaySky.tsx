"use client";

import * as React from "react";
import {
  Cloud,
  placeClouds,
  type CloudSpec,
  type SkyBoxBounds,
} from "@/components/contact/Cloud";
import type { ISTDateTime, SkyBlend } from "@/lib/hours";
import type { WeatherKind } from "@/lib/weather";

export type { SkyBoxBounds };

interface DaySkyProps {
  nowIST: ISTDateTime | null;
  blend: SkyBlend;
  bounds?: SkyBoxBounds | null;
  weather?: WeatherKind;
}

// Deterministic 40 star positions in the upper 65% of the sky
const STARS = Array.from({ length: 40 }, (_, i) => {
  const x = ((i * 37 + 13) % 96) + 2;
  const y = ((i * 29 + 7) % 62) + 3;
  const size = i % 5 === 0 ? 3 : i % 2 === 0 ? 2 : 1.5;
  const duration = 3 + (i % 3);
  const delay = -((i * 0.7) % 4);
  return { x, y, size, duration, delay };
});

const CLOUDS: CloudSpec[] = [
  {
    id: "clear-1",
    topPx: 14,
    leftPct: 6,
    width: 190,
    phoneWidth: 80,
    duration: 72,
    delay: -12,
    phoneHide: false,
  },
  {
    id: "clear-2",
    topPx: 18,
    leftPct: 54,
    width: 170,
    phoneWidth: 74,
    duration: 88,
    delay: -38,
    phoneHide: false,
  },
  {
    id: "clear-3",
    topPx: 8,
    leftPct: 32,
    width: 160,
    phoneWidth: 76,
    duration: 80,
    delay: -24,
    phoneHide: true,
  },
];

function buildGradient(stops: readonly string[]): string {
  return `linear-gradient(180deg, ${stops.join(", ")})`;
}

interface BoxRect {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

interface MeasuredBoxes {
  sectionWidth: number;
  sectionHeight: number;
  headerBottom: number;
  greetingTop: number;
  leftBox: BoxRect | null;
  cardBox: BoxRect | null;
}

function touchesBox(cx: number, cy: number, margin: number, box: BoxRect | null): boolean {
  if (!box) return false;
  return (
    cx + margin > box.left &&
    cx - margin < box.right &&
    cy + margin > box.top &&
    cy - margin < box.bottom
  );
}

export function DaySky({
  nowIST,
  blend,
  bounds,
  weather = "clear",
}: DaySkyProps) {
  const skyRef = React.useRef<HTMLDivElement>(null);
  const [measured, setMeasured] = React.useState<MeasuredBoxes | null>(null);

  React.useEffect(() => {
    const sky = skyRef.current;
    const sec = sky?.parentElement;
    if (!sec) return;

    const measure = () => {
      const secRect = sec.getBoundingClientRect();
      const grid = sec.querySelector(":scope > div");
      const leftCol = grid?.children?.[0] as HTMLElement | undefined;
      const rightCol = grid?.children?.[1] as HTMLElement | undefined;
      const greetingEl = leftCol?.firstElementChild as HTMLElement | undefined;

      const toLocal = (el: HTMLElement | undefined): BoxRect | null => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return {
          left: r.left - secRect.left,
          right: r.right - secRect.left,
          top: r.top - secRect.top,
          bottom: r.bottom - secRect.top,
        };
      };

      const leftBox = toLocal(leftCol);
      const cardBox = toLocal(rightCol);
      const greetingRect = greetingEl?.getBoundingClientRect();
      const headerEl = document.querySelector("header");
      const headerRect = headerEl?.getBoundingClientRect();
      const fallbackHeaderH = secRect.width >= 1024 ? 72 : 64;
      const headerBottom = headerRect
        ? Math.max(fallbackHeaderH, headerRect.bottom - secRect.top)
        : fallbackHeaderH;

      setMeasured({
        sectionWidth: secRect.width,
        sectionHeight: secRect.height,
        headerBottom,
        greetingTop: greetingRect
          ? greetingRect.top - secRect.top
          : leftBox?.top ?? 220,
        leftBox,
        cardBox,
      });
    };

    measure();
    const ro =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro?.observe(sec);
    window.addEventListener("resize", measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [nowIST?.totalMinutes, nowIST?.dayOfWeek]);

  const { from, to, t, skyTone } = blend;

  const isFog = weather === "fog";
  const isRainOrStorm = weather === "rain" || weather === "storm";
  const isCloudy = weather === "cloudy";

  const starsOpacity =
    isFog || isRainOrStorm ? 0 : from.starsOpacity * (1 - t) + to.starsOpacity * t;
  const visibleStars = Math.max(from.starCount, to.starCount);

  const fromHasClouds = from.cloudCount > 0 ? 1 : 0;
  const toHasClouds = to.cloudCount > 0 ? 1 : 0;
  const cloudsOpacity =
    weather === "clear" ? fromHasClouds * (1 - t) + toHasClouds * t : 0;
  const visibleClouds = Math.max(from.cloudCount, to.cloudCount);

  const hazeOpacity =
    isFog || isRainOrStorm
      ? 0
      : (from.warmHaze ? 1 : 0) * (1 - t) + (to.warmHaze ? 1 : 0) * t;

  const isNight = skyTone === "dark";

  let blendOpacity = t;
  if (t > 0 && from.isNight !== to.isNight) {
    if (!from.isNight && to.isNight) {
      blendOpacity =
        t < 0.5 ? (t / 0.5) * 0.12 : 0.8 + ((t - 0.5) / 0.5) * 0.2;
    } else {
      blendOpacity =
        t < 0.5 ? (t / 0.5) * 0.2 : 0.9 + ((t - 0.5) / 0.5) * 0.1;
    }
  }

  const weatherStops = isFog
    ? isNight
      ? ["#381C06", "#522907"]
      : ["#ECE6E1", "#F4EFEA", "#F4EADD"]
    : isRainOrStorm
      ? isNight
        ? ["#24140A", "#3A1F0B"]
        : ["#D9D2CE", "#E8E1DC", "#EFE7E0"]
      : null;

  const celestialOpacity = isFog
    ? isNight
      ? 0.55
      : 0.55
    : isRainOrStorm
      ? isNight
        ? 0.45
        : 0
      : isCloudy
        ? 0.6
        : 1;

  // Celestial arc inside the safe top strip below the header (desktop 72px):
  // Sun: 06:00 -> 18:59 (setting low on right 18:00..18:59)
  // Moon: 19:00 -> 05:59 (moving left -> right)
  let leftStyle = "50%";
  let topStyle = "120px";

  const headerBottom = measured?.headerBottom ?? 72;

  if (nowIST) {
    const h = nowIST.fractionalHour;
    let progress = 0.5;
    if (h >= 6 && h < 19) {
      progress = h >= 18 ? 0.96 : (h - 6) / 12.5;
    } else {
      const nightH = h >= 19 ? h - 19 : h + 5;
      progress = nightH / 11;
    }
    const baseXPct = 8 + progress * 84;
    const sinVal = Math.sin(Math.PI * progress);

    const activeWidth = measured?.sectionWidth ?? bounds?.sectionWidth ?? 0;
    const activeGreetingTop =
      measured?.greetingTop ?? bounds?.greetingTop ?? 220;
    const leftBox = measured?.leftBox ?? null;
    const cardBox =
      measured?.cardBox ??
      (bounds
        ? {
            left: bounds.cardLeft,
            right: bounds.cardRight,
            top: bounds.cardTop,
            bottom: bounds.sectionHeight,
          }
        : null);

    if (activeWidth > 0) {
      const r = 36; // 72px / 2
      const margin = 24;
      const halfSpan = r + margin; // 60px
      const minY = headerBottom + r + 12;
      const stripMaxY = Math.max(minY, activeGreetingTop - margin - r);

      let xPx = (baseXPct / 100) * activeWidth;
      let yPx = stripMaxY - (stripMaxY - minY) * sinVal;

      if (
        touchesBox(xPx, yPx, halfSpan, leftBox) ||
        touchesBox(xPx, yPx, halfSpan, cardBox)
      ) {
        let candidateY = yPx;
        if (touchesBox(xPx, candidateY, halfSpan, leftBox) && leftBox) {
          candidateY = Math.min(candidateY, leftBox.top - halfSpan);
        }
        if (touchesBox(xPx, candidateY, halfSpan, cardBox) && cardBox) {
          candidateY = Math.min(candidateY, cardBox.top - halfSpan);
        }

        if (
          candidateY >= minY &&
          !touchesBox(xPx, candidateY, halfSpan, leftBox) &&
          !touchesBox(xPx, candidateY, halfSpan, cardBox)
        ) {
          yPx = candidateY;
        } else if (leftBox && cardBox) {
          const candidates: number[] = [];
          const gapLeft = leftBox.right + halfSpan;
          const gapRight = cardBox.left - halfSpan;
          if (gapRight >= gapLeft) {
            candidates.push(Math.min(gapRight, Math.max(gapLeft, xPx)));
          }
          const rightOfCard = cardBox.right + halfSpan;
          if (rightOfCard <= activeWidth - r - 12) {
            candidates.push(rightOfCard);
          }
          const leftOfText = leftBox.left - halfSpan;
          if (leftOfText >= r + 12) {
            candidates.push(leftOfText);
          }

          if (candidates.length > 0) {
            candidates.sort((a, b) => Math.abs(a - xPx) - Math.abs(b - xPx));
            xPx = candidates[0];
          }
        }
      }

      leftStyle = `${Math.round(xPx)}px`;
      topStyle = `${Math.round(yPx)}px`;
    } else {
      leftStyle = `${baseXPct.toFixed(1)}%`;
      topStyle = `${Math.round(headerBottom + 64 - 24 * sinVal)}px`;
    }
  }

  return (
    <div
      ref={skyRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Base phase gradient */}
      <div
        className="absolute inset-0"
        style={{ backgroundImage: buildGradient(from.bgStops) }}
      />

      {/* Next phase cross-fade layer (last 30 min of phase) */}
      {t > 0 ? (
        <div
          className="absolute inset-0 transition-opacity duration-[600ms] motion-reduce:transition-none"
          style={{
            backgroundImage: buildGradient(to.bgStops),
            opacity: blendOpacity,
          }}
        />
      ) : null}

      {/* Weather sky gradient override (cross-fades in 1s) */}
      <div
        className="absolute inset-0 transition-opacity duration-1000"
        style={{
          backgroundImage: weatherStops ? buildGradient(weatherStops) : undefined,
          opacity: weatherStops ? 1 : 0,
        }}
      />

      {/* Evening warm bottom haze */}
      {hazeOpacity > 0 ? (
        <div
          className="absolute inset-x-0 bottom-0 h-[45%]"
          style={{
            opacity: hazeOpacity * 0.6,
            background:
              "linear-gradient(to top, rgba(224,133,90,0.32), transparent)",
          }}
        />
      ) : null}

      {/* Stars */}
      {starsOpacity > 0 && visibleStars > 0 ? (
        <div className="absolute inset-0" style={{ opacity: starsOpacity }}>
          {STARS.slice(0, visibleStars).map((star, idx) => (
            <span
              key={idx}
              className="cm-sky-star absolute rounded-full bg-cream-50"
              style={
                {
                  left: `${star.x}%`,
                  top: `${star.y}%`,
                  width: `${star.size}px`,
                  height: `${star.size}px`,
                  "--twinkle-dur": `${star.duration}s`,
                  "--twinkle-delay": `${star.delay}s`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      ) : null}

      {/* Sun / Moon — desktop arc; phone pinned top-right 40px */}
      {nowIST ? (
        <>
          <div
            className="hidden md:block absolute -translate-x-1/2 -translate-y-1/2 transition-[left,top,opacity,filter] duration-1000 ease-out motion-reduce:transition-none"
            style={{
              left: leftStyle,
              top: topStyle,
              opacity: celestialOpacity,
              filter: isFog && !isNight ? "blur(6px)" : undefined,
            }}
          >
            {isNight ? (
              <svg
                viewBox="0 0 90 90"
                className="w-[72px] h-[72px] drop-shadow-[0_0_24px_rgba(252,248,242,0.3)]"
              >
                <defs>
                  <mask id="cm-sky-moon-desktop">
                    <rect width="90" height="90" fill="white" />
                    <circle cx="56" cy="36" r="30" fill="black" />
                  </mask>
                </defs>
                <circle
                  cx="45"
                  cy="45"
                  r="34"
                  fill="#FCF8F2"
                  mask="url(#cm-sky-moon-desktop)"
                />
              </svg>
            ) : (
              <div
                className="w-[72px] h-[72px] rounded-full"
                style={{
                  backgroundColor: from.sunColor,
                  boxShadow: `0 0 42px 12px ${from.sunColor}40`,
                }}
              />
            )}
          </div>

          {/* Phone: 40px in top-right corner below header, never covering time or text */}
          <div
            className="md:hidden absolute right-4 transition-[opacity,filter] duration-1000"
            style={{
              top: `${headerBottom + 12}px`,
              opacity: celestialOpacity,
              filter: isFog && !isNight ? "blur(4px)" : undefined,
            }}
          >
            {isNight ? (
              <svg viewBox="0 0 40 40" className="w-[40px] h-[40px]">
                <defs>
                  <mask id="cm-sky-moon-phone">
                    <rect width="40" height="40" fill="white" />
                    <circle cx="25" cy="16" r="13" fill="black" />
                  </mask>
                </defs>
                <circle
                  cx="20"
                  cy="20"
                  r="15"
                  fill="#FCF8F2"
                  mask="url(#cm-sky-moon-phone)"
                />
              </svg>
            ) : (
              <div
                className="w-[40px] h-[40px] rounded-full"
                style={{
                  backgroundColor: from.sunColor,
                  boxShadow: `0 0 20px 6px ${from.sunColor}40`,
                }}
              />
            )}
          </div>
        </>
      ) : null}

      {/* Clear-sky clouds — sit below header, in front of sun/moon, behind text & card */}
      {cloudsOpacity > 0 && visibleClouds > 0 ? (
        <div
          className="absolute inset-x-0 bottom-0"
          style={{ top: `${headerBottom}px`, opacity: cloudsOpacity }}
        >
          {placeClouds(
            CLOUDS.slice(0, visibleClouds),
            bounds
              ? {
                  ...bounds,
                  greetingTop: Math.max(0, bounds.greetingTop - headerBottom),
                  cardTop: Math.max(0, bounds.cardTop - headerBottom),
                }
              : null,
          ).map((cloud) => (
            <div
              key={cloud.id}
              className="cm-sky-cloud absolute"
              style={
                {
                  top: `${cloud.topPx}px`,
                  left: `${cloud.leftPct}%`,
                  "--drift-dur": `${cloud.duration}s`,
                  "--drift-delay": `${cloud.delay}s`,
                } as React.CSSProperties
              }
            >
              <Cloud
                width={cloud.width}
                color="#FFFFFF"
                opacity={0.9}
                shadow={!isNight}
              />
            </div>
          ))}
        </div>
      ) : null}

      <style>{`
        @keyframes cm-star-twinkle {
          0%, 100% { opacity: 0.35; }
          50% { opacity: 1; }
        }
        @keyframes cm-cloud-drift {
          0% { transform: translateX(-18px); }
          50% { transform: translateX(18px); }
          100% { transform: translateX(-18px); }
        }
        .cm-sky-star {
          animation: cm-star-twinkle var(--twinkle-dur, 4s) ease-in-out var(--twinkle-delay, 0s) infinite;
        }
        .cm-sky-cloud {
          animation: cm-cloud-drift var(--drift-dur, 75s) ease-in-out var(--drift-delay, 0s) infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .cm-sky-star,
          .cm-sky-cloud {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
