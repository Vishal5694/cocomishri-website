"use client";

import type * as React from "react";
import { Cloud } from "@/components/contact/Cloud";
import type { ISTDateTime, SkyBlend } from "@/lib/hours";
import type { WeatherKind } from "@/lib/weather";

export interface SkyBoxBounds {
  sectionWidth: number;
  sectionHeight: number;
  cardLeft: number;
  cardRight: number;
  cardTop: number;
}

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

const CLOUDS = [
  {
    top: "8%",
    left: "8%",
    width: 195,
    phoneWidth: 100,
    duration: 72,
    delay: -12,
    phoneHide: false,
  },
  {
    top: "14%",
    left: "58%",
    width: 175,
    phoneWidth: 92,
    duration: 88,
    delay: -38,
    phoneHide: false,
  },
  {
    top: "4%",
    left: "36%",
    width: 160,
    phoneWidth: 85,
    duration: 80,
    delay: -24,
    phoneHide: true,
  },
] as const;

function buildGradient(stops: readonly string[]): string {
  return `linear-gradient(180deg, ${stops.join(", ")})`;
}

export function DaySky({
  nowIST,
  blend,
  bounds,
  weather = "clear",
}: DaySkyProps) {
  const { from, to, t } = blend;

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

  const isNight = from.isNight;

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

  // Celestial arc across the whole section (desktop):
  // Day: 06:00 -> 18:00 ; Night: 18:00 -> 06:00
  let xPct = 50;
  let yStyle: string = "70px";

  if (nowIST) {
    const h = nowIST.fractionalHour;
    let progress = 0.5;
    if (h >= 6 && h < 18) {
      progress = (h - 6) / 12;
    } else {
      const nightH = h >= 18 ? h - 18 : h + 6;
      progress = nightH / 12;
    }
    xPct = 8 + progress * 84;
    const sinVal = Math.sin(Math.PI * progress);

    if (bounds && bounds.sectionHeight > 0 && bounds.sectionWidth > 0) {
      const horizonY = bounds.sectionHeight * 0.45;
      const peakY = 70;
      let yPx = horizonY - (horizonY - peakY) * sinVal;
      const xPx = (xPct / 100) * bounds.sectionWidth;

      // Keep sun/moon above the card's top edge if horizontally near the card
      if (
        xPx >= bounds.cardLeft - 55 &&
        xPx <= bounds.cardRight + 55 &&
        yPx > bounds.cardTop - 60
      ) {
        yPx = Math.max(48, bounds.cardTop - 60);
      }
      yStyle = `${Math.round(yPx)}px`;
    } else {
      const horizonPct = 45;
      const peakPct = 10;
      yStyle = `${(horizonPct - (horizonPct - peakPct) * sinVal).toFixed(1)}%`;
    }
  }

  return (
    <div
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
          className="absolute inset-0"
          style={{
            backgroundImage: buildGradient(to.bgStops),
            opacity: t,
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
              left: `${xPct}%`,
              top: yStyle,
              opacity: celestialOpacity,
              filter: isFog && !isNight ? "blur(6px)" : undefined,
            }}
          >
            {isNight ? (
              <svg
                viewBox="0 0 90 90"
                className="w-[90px] h-[90px] drop-shadow-[0_0_24px_rgba(252,248,242,0.3)]"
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
                className="w-[90px] h-[90px] rounded-full"
                style={{
                  backgroundColor: from.sunColor,
                  boxShadow: `0 0 48px 14px ${from.sunColor}40`,
                }}
              />
            )}
          </div>

          {/* Phone: 40px in top-right corner, never covering time or text */}
          <div
            className="md:hidden absolute top-4 right-4 transition-[opacity,filter] duration-1000"
            style={{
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

      {/* Clear-sky clouds — sit in front of sun/moon, behind text & card */}
      {cloudsOpacity > 0 && visibleClouds > 0 ? (
        <div className="absolute inset-0" style={{ opacity: cloudsOpacity }}>
          {CLOUDS.slice(0, visibleClouds).map((cloud, idx) => (
            <div
              key={idx}
              className={`cm-sky-cloud absolute ${cloud.phoneHide ? "hidden md:block" : ""}`}
              style={
                {
                  top: cloud.top,
                  left: cloud.left,
                  "--drift-dur": `${cloud.duration}s`,
                  "--drift-delay": `${cloud.delay}s`,
                } as React.CSSProperties
              }
            >
              <div className="hidden md:block">
                <Cloud
                  width={cloud.width}
                  color="#FFFFFF"
                  opacity={0.9}
                  shadow={!isNight}
                />
              </div>
              {!cloud.phoneHide ? (
                <div className="md:hidden">
                  <Cloud
                    width={cloud.phoneWidth}
                    color="#FFFFFF"
                    opacity={0.9}
                    shadow={!isNight}
                  />
                </div>
              ) : null}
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
          50% { transform: translateX(28px); }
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
